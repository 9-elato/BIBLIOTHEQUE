-- Additive. Existing auth identities, policies, public books and account_records remain in place.
begin;
create schema if not exists library_access;
revoke all on schema library_access from public, anon, authenticated;
create table if not exists library_access.salt (
 singleton boolean primary key default true check(singleton),
 pepper text not null default encode(extensions.gen_random_bytes(32),'hex')
);
insert into library_access.salt default values on conflict do nothing;
create table if not exists library_access.libraries(
 id uuid primary key default gen_random_uuid(),
 legacy uuid unique references auth.users(id) on delete restrict,
 name text not null check(length(name) between 1 and 60),
 verifier text not null, recovery_hash text unique not null,
 failures integer not null default 0, locked_until timestamptz,
 revision bigint not null default 0, payload jsonb not null default '{}',
 vault_key text not null default encode(extensions.gen_random_bytes(32),'hex'),
 check (legacy is null or (legacy=id and payload='{}'::jsonb))
);
create table if not exists library_access.devices(
 id uuid primary key default gen_random_uuid(), library uuid not null references library_access.libraries(id),
 label text not null, credential text unique not null, seen timestamptz not null default now()
);
create table if not exists library_access.sessions(
 ticket text primary key, device uuid not null references library_access.devices(id) on delete cascade,
 expires timestamptz not null default now()+interval '8 hours'
);
create index if not exists manor_session_device on library_access.sessions(device);
create table if not exists library_access.buckets(
 client text primary key, since timestamptz not null, attempts int not null
);
revoke all on all tables in schema library_access from public,anon,authenticated;

-- Use a high entropy device credential to locate a library. A PIN never identifies a user.
create or replace function public.manor_access(op text, args jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 lib library_access.libraries%rowtype;
 dev library_access.devices%rowtype;
 uid uuid:=auth.uid();
 proof text:=args->>'proof';
 recovery text:=encode(extensions.digest(coalesce(args->>'recovery',''),'sha256'),'hex');
 device_hash text:=encode(extensions.digest(coalesce(args->>'device',''),'sha256'),'hex');
 session_hash text:=encode(extensions.digest(coalesce(args->>'ticket',''),'sha256'),'hex');
 issued_token text;
 secret text;
 rev bigint;
 body jsonb;
 newkey text;
 cluster text;
 attempts_count int;
 invalid constant jsonb:='{"error":"invalid"}';
begin
 if jsonb_typeof(args) is distinct from 'object' or op is null then return invalid; end if;
 if op='status' then return '{"version":1}'::jsonb; end if;
 if op in ('create','link','reset','pair','login','relink') then
  if coalesce(proof,'') !~ '^[a-f0-9]{64}$' or coalesce(args->>'device','') !~ '^[a-f0-9]{64}$' then return invalid; end if;
  select pepper into strict secret from library_access.salt;
  proof:=encode(extensions.hmac(proof,secret,'sha256'),'hex');
  if op in ('create','link','reset','relink') then
   if coalesce(args->>'newRecovery','') !~ '^[a-f0-9]{64}$' then return invalid; end if;
   newkey:=encode(extensions.digest(args->>'newRecovery','sha256'),'hex');
  end if;
  if op in ('link','relink') then
   if uid is null or not exists (select 1 from jsonb_array_elements(auth.jwt()->'amr') a
      where a->>'method'='password' and (a->>'timestamp')::bigint>extract(epoch from now())-300)
   then return invalid; end if;
  end if;
  if op in ('create','link') then
   if length(trim(coalesce(args->>'name',''))) not between 1 and 60 then return invalid; end if;
   if op='link' and exists(select 1 from library_access.libraries where legacy=uid) then return jsonb_build_object('error','linked'); end if;
   cluster:=encode(extensions.hmac(coalesce(nullif(current_setting('request.headers',true),'')::jsonb->>'cf-connecting-ip',
     split_part(nullif(current_setting('request.headers',true),'')::jsonb->>'x-forwarded-for',',',1),'unknown'),secret,'sha256'),'hex');
   insert into library_access.buckets as b values(cluster,now(),1)
    on conflict(client) do update set since=case when b.since<now()-interval '1 hour' then now() else b.since end,
    attempts=case when b.since<now()-interval '1 hour' then 1 else b.attempts+1 end returning attempts into attempts_count;
   if attempts_count>10 then return jsonb_build_object('error','limit'); end if;
   delete from library_access.buckets where since<now()-interval '1 day';
   insert into library_access.libraries(id,legacy,name,verifier,recovery_hash)
    values(case when op='link' then uid else gen_random_uuid() end,case when op='link' then uid end,
    trim(args->>'name'),extensions.crypt(proof,extensions.gen_salt('bf',10)),newkey) returning * into lib;
  else
   select * into lib from library_access.libraries l where
    (op='login' and l.id=(select library from library_access.devices where credential=device_hash))
    or (op in ('pair','reset') and l.recovery_hash=recovery)
    or (op='relink' and l.legacy=uid) for update;
   if not found then return invalid; end if;
   if op in ('reset','relink') then
    if args ? 'ticket' and not exists (
     select 1 from library_access.sessions s join library_access.devices d on d.id=s.device
     where s.ticket=session_hash and s.expires>now() and d.library=lib.id
    ) then return invalid; end if;
    -- New recovery secret and device. Invalidate every earlier device/session atomically.
    update library_access.libraries set verifier=extensions.crypt(proof,extensions.gen_salt('bf',10)),
     recovery_hash=newkey,failures=0,locked_until=null where id=lib.id;
    delete from library_access.devices where library=lib.id;
   else
    if lib.locked_until>now() then return jsonb_build_object('error','locked'); end if;
    if extensions.crypt(proof,lib.verifier)<>lib.verifier then
     update library_access.libraries set failures=mod(failures+1,5),
      locked_until=case when failures>=4 then now()+interval '15 minutes' end where id=lib.id;
     return case when lib.failures>=4 then jsonb_build_object('error','locked') else invalid end;
    end if;
    update library_access.libraries set failures=0,locked_until=null where id=lib.id;
   end if;
  end if;
  if op='login' then
   update library_access.devices set seen=now() where library=lib.id and credential=device_hash returning * into dev;
   if not found then return invalid; end if;
  else
   insert into library_access.devices(library,label,credential) values(lib.id,left(coalesce(args->>'label','기기'),50),device_hash) returning * into dev;
  end if;
  delete from library_access.sessions where expires<=now();
  issued_token:=encode(extensions.gen_random_bytes(32),'hex');
  insert into library_access.sessions(ticket,device) values(encode(extensions.digest(issued_token,'sha256'),'hex'),dev.id);
  return jsonb_build_object('id',lib.id,'name',lib.name,'linked',lib.legacy is not null,
   'catalog',lib.legacy is not null,
   'deviceId',dev.id,'ticket',issued_token,'vaultKey',lib.vault_key);
 end if;

 select * into dev from library_access.devices where id=(select device from library_access.sessions where ticket=session_hash and expires>now());
 if not found then return jsonb_build_object('error','expired'); end if;
 select * into strict lib from library_access.libraries where id=dev.library for update;
 if not exists(select 1 from library_access.sessions where ticket=session_hash and expires>now()) then return jsonb_build_object('error','expired'); end if;
 if op='logout' then
  delete from library_access.sessions where ticket=session_hash;
  return '{"ok":true}';
 elsif op='devices' then
  return jsonb_build_object('devices',(select jsonb_agg(jsonb_build_object('id',id,'label',label,'seen',seen) order by seen desc) from library_access.devices where library=lib.id));
 elsif op='revoke' then
  if lib.recovery_hash<>recovery then return invalid; end if;
  delete from library_access.devices where library=lib.id and id<>dev.id and id::text=args->>'id';
  return jsonb_build_object('ok',found);
 elsif op not in ('read','save','restore') then return invalid;
 end if;
 if op='restore' and lib.recovery_hash<>recovery then return invalid; end if;
 if lib.legacy is not null then
  select revision,payload into rev,body from public.account_records where user_id=lib.legacy for update;
  if not found then rev:=0;body:='{}';end if;
 else rev:=lib.revision;body:=lib.payload;
 end if;
 if op='read' then
  return jsonb_build_object('revision',rev,'payload',case when rev is distinct from (args->>'revision')::bigint then body end);
 end if;
 if (args->>'revision')::bigint is distinct from rev then return '{"error":"conflict"}'; end if;
 body:=args->'payload';
 if jsonb_typeof(body) is distinct from 'object' or octet_length(body::text)>24000000 or
  exists(select 1 from jsonb_each(body) p where jsonb_typeof(p.value)<>'string') then return '{"error":"payload"}'; end if;
 if lib.legacy is not null then
  insert into public.account_records(user_id,revision,payload) values(lib.legacy,rev+1,body)
   on conflict(user_id) do update set payload=excluded.payload,revision=excluded.revision,updated_at=now()
   where public.account_records.revision=rev;
  if not found then return '{"error":"conflict"}'; end if;
 else
  update library_access.libraries set revision=rev+1,payload=body where id=lib.id;
 end if;
 return jsonb_build_object('revision',rev+1);
end; $$;
revoke all on function public.manor_access(text,jsonb) from public;
grant execute on function public.manor_access(text,jsonb) to anon,authenticated;
notify pgrst, 'reload schema';
commit;
