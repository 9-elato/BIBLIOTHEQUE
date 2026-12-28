-- Additive. Existing auth identities, policies, public books and account_records remain in place.
begin;
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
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
-- Only IDs explicitly chosen for the public directory are listed. No email-derived defaults.
alter table library_access.libraries add column if not exists username text,
 add column if not exists manages_catalog boolean not null default false,
 add column if not exists needs_setup boolean not null default false;
create unique index if not exists manor_username on library_access.libraries(username);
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

-- Server administrator only. The one-time key is generated off-server.
-- An existing owner keeps their UUID, record revision and shared snapshot.
create or replace function library_access.bind_reader(owner uuid, handle text, key_hash text, catalog_admin boolean default false)
returns void language plpgsql security definer set search_path='' as $$
begin
 if coalesce(handle,'') collate "C" !~ '^[가-힣a-z0-9_.-]{2,20}$' or coalesce(key_hash,'') !~ '^[0-9a-f]{64}$'
    or not exists(select 1 from auth.users where id=owner) then raise exception 'Invalid enrollment'; end if;
 insert into library_access.libraries(id,legacy,username,name,verifier,recovery_hash,needs_setup,manages_catalog)
 values(owner,owner,handle,handle||'의 도서관','pending',key_hash,true,catalog_admin);
end; $$;
revoke all on function library_access.bind_reader(uuid,text,text,boolean) from public,anon,authenticated;

-- Old email sessions must not become an alternate route to an enrolled user's data.
create or replace function library_access.unmigrated()
returns boolean language sql stable security definer set search_path='' as $$
 select not exists(select 1 from library_access.libraries where legacy=auth.uid() and username is not null);
$$;
revoke all on function library_access.unmigrated() from public,anon;
grant execute on function library_access.unmigrated() to authenticated;
drop policy if exists "reader ticket required" on public.account_records;
create policy "reader ticket required" on public.account_records as restrictive for all to authenticated
 using (library_access.unmigrated()) with check (library_access.unmigrated());

-- Keep the public catalog readable. After migration only the named administrator
-- can write it through a live ticket. Never accept notes, quotes or visitor IDs.
drop policy if exists "reader catalog insert" on public.books;
drop policy if exists "reader catalog update" on public.books;
drop policy if exists "reader catalog delete" on public.books;
create policy "reader catalog insert" on public.books as restrictive for insert to authenticated with check (library_access.unmigrated());
create policy "reader catalog update" on public.books as restrictive for update to authenticated using (library_access.unmigrated());
create policy "reader catalog delete" on public.books as restrictive for delete to authenticated using (library_access.unmigrated());

create or replace function library_access.write_books(args jsonb)
returns jsonb language plpgsql set search_path='' as $$
begin
 if args->>'action'='remove' then
  delete from public.books where id=(args->>'id')::uuid;
  return jsonb_build_object('ok',found);
 end if;
 if coalesce(args->>'action','') not in ('save','import') or jsonb_typeof(args->'rows') is distinct from 'array' then
  return '{"error":"invalid"}';
 end if;
 insert into public.books(id,title,author,translator,publisher,pages,keywords,spine,category,status,rating,year,completed,cover,color)
 select coalesce(b.id,gen_random_uuid()),b.title,coalesce(b.author,''),coalesce(b.translator,''),coalesce(b.publisher,''),
  b.pages,coalesce(b.keywords,''),coalesce(b.spine,''),coalesce(b.category,'기타'),coalesce(b.status,'읽고 싶음'),
  coalesce(b.rating,0),coalesce(b.year,extract(year from now())::int),b.completed,coalesce(b.cover,''),coalesce(b.color,'#71817c')
 from jsonb_populate_recordset(null::public.books,args->'rows') b
 on conflict(id) do update set title=excluded.title,author=excluded.author,translator=excluded.translator,
  publisher=excluded.publisher,pages=excluded.pages,keywords=excluded.keywords,spine=excluded.spine,
  category=excluded.category,status=excluded.status,rating=excluded.rating,year=excluded.year,
  completed=excluded.completed,cover=excluded.cover,color=excluded.color where args->>'action'='save';
 return '{"ok":true}';
end; $$;
revoke all on function library_access.write_books(jsonb) from public,anon,authenticated;

-- v2: the device handle is just a stable offline-cache locator. Only a six-digit
-- password (or verified recovery) issues a fresh, independently revocable ticket.
create or replace function public.manor_access(op text, args jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 lib library_access.libraries%rowtype;
 dev library_access.devices%rowtype;
 handle text:=lower(btrim(args->>'username'));
 proof text;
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
 if op in ('status','directory') then
  return jsonb_build_object('version',2,'ids',coalesce(
    (select jsonb_agg(username order by username) from library_access.libraries where username is not null),'[]'::jsonb));
 end if;
 if op in ('create','reset','login') then
  if handle is null or (handle collate "C") !~ '^[가-힣a-z0-9_.-]{2,20}$' then return '{"error":"username"}'; end if;
  if jsonb_typeof(args->'password') is distinct from 'string' or args->>'password' !~ '^[0-9]{6}$'
   or coalesce(args->>'device','') !~ '^[a-f0-9]{64}$' then return invalid; end if;
  select pepper into strict secret from library_access.salt;
  proof:=encode(extensions.hmac('reader-v2:'||(args->>'password'),secret,'sha256'),'hex');
  device_hash:=encode(extensions.digest(handle||':'||device_hash,'sha256'),'hex');
  if op in ('create','reset') then
   if coalesce(args->>'newRecovery','') !~ '^[a-f0-9]{64}$' then return invalid; end if;
   newkey:=encode(extensions.digest(args->>'newRecovery','sha256'),'hex');
  end if;
  if op='create' then
   if length(trim(coalesce(args->>'name',''))) not between 1 and 60 then return invalid; end if;
   perform pg_advisory_xact_lock(hashtext('reader:'||handle));
   if exists(select 1 from library_access.libraries where username=handle) then return '{"error":"taken"}'; end if;
   cluster:=encode(extensions.hmac(coalesce(nullif(current_setting('request.headers',true),'')::jsonb->>'cf-connecting-ip',
     split_part(nullif(current_setting('request.headers',true),'')::jsonb->>'x-forwarded-for',',',1),'unknown'),secret,'sha256'),'hex');
   insert into library_access.buckets as b values(cluster,now(),1)
    on conflict(client) do update set since=case when b.since<now()-interval '1 hour' then now() else b.since end,
    attempts=case when b.since<now()-interval '1 hour' then 1 else b.attempts+1 end returning attempts into attempts_count;
   if attempts_count>10 then return jsonb_build_object('error','limit'); end if;
   delete from library_access.buckets where since<now()-interval '1 day';
   insert into library_access.libraries(username,name,verifier,recovery_hash)
    values(handle,
    trim(args->>'name'),extensions.crypt(proof,extensions.gen_salt('bf',10)),newkey) returning * into lib;
  else
   select * into lib from library_access.libraries l where
    (op='login' and l.username=handle)
    or (op='reset' and l.recovery_hash=recovery) for update;
   if not found then return invalid; end if;
   if op='reset' then
    if newkey=recovery then return invalid; end if;
    if lib.username is not null and lib.username<>handle then return invalid; end if;
    if lib.username is null then
     perform pg_advisory_xact_lock(hashtext('reader:'||handle));
     if exists(select 1 from library_access.libraries where username=handle) then return '{"error":"taken"}'; end if;
    end if;
    if args ? 'ticket' and not exists (
     select 1 from library_access.sessions s join library_access.devices d on d.id=s.device
     where s.ticket=session_hash and s.expires>now() and d.library=lib.id
    ) then return invalid; end if;
    -- New recovery secret and device. Invalidate every earlier device/session atomically.
    update library_access.libraries set verifier=extensions.crypt(proof,extensions.gen_salt('bf',10)),
     username=handle,recovery_hash=newkey,needs_setup=false,failures=0,locked_until=null where id=lib.id returning * into lib;
    delete from library_access.devices where library=lib.id;
   else
    if lib.needs_setup then return '{"error":"setup"}'; end if;
    if lib.locked_until>now() then return jsonb_build_object('error','locked'); end if;
    if extensions.crypt(proof,lib.verifier)<>lib.verifier then
     update library_access.libraries set failures=mod(failures+1,5),
      locked_until=case when failures>=4 then now()+interval '15 minutes' end where id=lib.id;
     return case when lib.failures>=4 then jsonb_build_object('error','locked') else invalid end;
    end if;
    update library_access.libraries set failures=0,locked_until=null where id=lib.id;
   end if;
  end if;
  insert into library_access.devices as d(library,label,credential)
   values(lib.id,left(coalesce(args->>'label','기기'),50),device_hash)
   on conflict(credential) do update set seen=now(),label=excluded.label where d.library=excluded.library returning * into dev;
  if not found then return invalid; end if;
  delete from library_access.sessions where expires<=now();
  issued_token:=encode(extensions.gen_random_bytes(32),'hex');
  insert into library_access.sessions(ticket,device) values(encode(extensions.digest(issued_token,'sha256'),'hex'),dev.id);
  return jsonb_build_object('id',lib.id,'name',lib.name,'username',lib.username,'linked',lib.legacy is not null,
   'catalog',lib.legacy is not null,'managesCatalog',lib.manages_catalog,
   'deviceId',dev.id,'ticket',issued_token,'vaultKey',lib.vault_key);
 end if;

 select * into dev from library_access.devices where id=(select device from library_access.sessions where ticket=session_hash and expires>now());
 if not found then return jsonb_build_object('error','expired'); end if;
 select * into strict lib from library_access.libraries where id=dev.library for update;
 if not exists(select 1 from library_access.sessions where ticket=session_hash and expires>now()) then return jsonb_build_object('error','expired'); end if;
 if op='catalog' then
  if not lib.manages_catalog then return invalid; end if;
  return library_access.write_books(args);
 elsif op='logout' then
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
