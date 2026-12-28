-- Run after manor-access.sql. Preserve published codes, revisions and all notes.
begin;
create table if not exists public.shared_catalogs (
 owner_id uuid primary key,
 code text unique not null check (code ~ '^[0-9]{4}$'),
 public_data jsonb not null, private_data jsonb not null,
 expires_at timestamptz not null, updated_at timestamptz not null default now()
);
alter table public.shared_catalogs add column if not exists revision bigint not null default 1,
 add column if not exists pin_hash text, add column if not exists pin_version smallint not null default 0,
 add column if not exists failed_attempts integer not null default 0,
 add column if not exists locked_until timestamptz,
 add column if not exists legacy_owner uuid references auth.users(id) on delete cascade,
 add column if not exists library_owner uuid references library_access.libraries(id) on delete cascade;
-- Preserve the legacy auth.users cascade and allow ID-only libraries without fake auth users.
update public.shared_catalogs set legacy_owner=owner_id where legacy_owner is null and library_owner is null;
do $$ begin
 if not exists(select 1 from pg_constraint where conrelid='public.shared_catalogs'::regclass and conname='catalog_owner_identity') then
  alter table public.shared_catalogs add constraint catalog_owner_identity
   check (num_nonnulls(legacy_owner,library_owner)=1 and owner_id=coalesce(legacy_owner,library_owner));
 end if;
end $$;
alter table public.shared_catalogs drop constraint if exists shared_catalogs_owner_id_fkey;
create table if not exists public.shared_edit_sessions (
 token_hash text primary key, owner_id uuid not null references public.shared_catalogs(owner_id) on delete cascade,
 expires_at timestamptz not null
);
alter table public.shared_edit_sessions add column if not exists login_ticket text
 references library_access.sessions(ticket) on delete cascade;
alter table public.shared_catalogs enable row level security;
alter table public.shared_edit_sessions enable row level security;
revoke all on public.shared_catalogs,public.shared_edit_sessions from public,anon,authenticated;

-- Retire the old grants, including the variant where a PIN issued an edit token.
do $$ declare f regprocedure; begin
 for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on p.pronamespace=n.oid
  where n.nspname='public' and p.proname in ('unlock_shared_notes','open_owner_notes','publish_shared_catalog',
    'save_shared_records','revoke_shared_catalog','shared_owner')
 loop execute format('revoke all on function %s from public,anon,authenticated',f); end loop;
end $$;

-- The public preview is an allowlist even for pre-migration snapshots.
create or replace function library_access.preview(catalog jsonb)
returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object(
  'books',coalesce((select jsonb_agg(jsonb_build_object('id',b->>'id','title',b->>'title','author',b->>'author','url',b->>'url'))
   from jsonb_array_elements(catalog->'books') b),'[]'),
  'films',coalesce((select jsonb_agg(jsonb_build_object('id',f->>'id','title',f->>'title','director',f->>'director'))
   from jsonb_array_elements(catalog->'films') f),'[]'));
$$;
revoke all on function library_access.preview(jsonb) from public,anon,authenticated;
create or replace function public.read_shared_catalog(p_code text)
returns jsonb language sql security definer stable set search_path='' as $$
 select library_access.preview(public_data) from public.shared_catalogs
  where code=p_code and p_code ~ '^[0-9]{4}$' and expires_at>now();
$$;

create or replace function public.reader_share(op text,args jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 caller uuid;
 ticket_hash text:=encode(extensions.digest(args->>'ticket','sha256'),'hex');
 entry public.shared_catalogs%rowtype;
 share_code text:=args->>'code';
 secret text;
 pin text:=args->>'pin';
 token text;
 catalog jsonb:=args->'catalog';
 notes jsonb:=args->'notes';
 result jsonb;
 denied constant jsonb:='{"error":"denied"}';
begin
 if op is null or jsonb_typeof(args) is distinct from 'object' then return denied; end if;
 select d.library into caller from library_access.sessions s join library_access.devices d on d.id=s.device
  where s.ticket=ticket_hash and s.expires>now();
 if op<>'open' then
  if caller is null then return denied; end if;
  perform pg_advisory_xact_lock(hashtext('share:'||caller::text));
  select * into entry from public.shared_catalogs where owner_id=caller for update;
 end if;
 if op='mine' then
  return jsonb_build_object('code',entry.code,'configured',entry.pin_version=2,'revision',entry.revision);
 elsif op='revoke' then
  if entry.code is distinct from share_code or share_code is null then return denied; end if;
  delete from public.shared_catalogs where owner_id=caller;
  return '{"ok":true}';
 end if;
 if op in ('publish','save','refresh') then
  if jsonb_typeof(catalog->'books') is distinct from 'array' or jsonb_typeof(catalog->'films') is distinct from 'array'
    or jsonb_typeof(notes->'books') is distinct from 'array' or jsonb_typeof(notes->'films') is distinct from 'array'
    or octet_length(catalog::text)+octet_length(notes::text)>24000000 then return '{"error":"payload"}'; end if;
  if op='publish' and entry.code is not null then return '{"error":"exists"}'; end if;
  if op in ('save','refresh') then
   if entry.code is null or entry.code is distinct from share_code or entry.pin_version<>2 then return denied; end if;
   if op='save' and not exists(select 1 from public.shared_edit_sessions where owner_id=caller and login_ticket=ticket_hash
     and token_hash=encode(extensions.digest(args->>'token','sha256'),'hex') and expires_at>now()) then
    return '{"ok":false,"reason":"expired"}';
   end if;
   if (args->>'revision')::bigint is distinct from entry.revision then
    if op='refresh' then return '{"error":"conflict"}'; end if;
    return jsonb_build_object('ok',false,'reason','conflict','catalog',entry.public_data,'notes',entry.private_data,'revision',entry.revision);
   end if;
   update public.shared_catalogs set public_data=catalog,private_data=notes,revision=revision+1,updated_at=now() where owner_id=caller;
   return jsonb_build_object('ok',true,'revision',entry.revision+1);
  end if;
 end if;
 if op not in ('publish','rotate','open') then return denied; end if;
 if jsonb_typeof(args->'pin') is distinct from 'string' or pin !~ '^[0-9]{4}$' then return '{"error":"pin"}'; end if;
 select pepper into strict secret from library_access.salt;
 secret:=encode(extensions.hmac('share-v2:'||pin,secret,'sha256'),'hex');
 if op='publish' then
  for i in 1..100 loop
   share_code:=lpad(((get_byte(extensions.gen_random_bytes(1),0)*256+get_byte(extensions.gen_random_bytes(1),0))%10000)::text,4,'0');
   if share_code=pin then continue; end if;
   insert into public.shared_catalogs(owner_id,library_owner,code,pin_hash,pin_version,public_data,private_data,expires_at)
    values(caller,caller,share_code,extensions.crypt(secret,extensions.gen_salt('bf',10)),2,catalog,notes,'infinity')
    on conflict(code) do nothing;
   if found then return jsonb_build_object('code',share_code,'configured',true,'revision',1); end if;
  end loop;
  return '{"error":"full"}';
 elsif op='rotate' then
  if entry.code is null or entry.code is distinct from share_code then return denied; end if;
  if entry.code=pin then return '{"error":"same"}'; end if;
  if entry.pin_version=2 and not exists(select 1 from library_access.libraries where id=caller
    and recovery_hash=encode(extensions.digest(args->>'recovery','sha256'),'hex')) then return '{"error":"recovery"}'; end if;
  update public.shared_catalogs set pin_hash=extensions.crypt(secret,extensions.gen_salt('bf',10)),pin_version=2,
    failed_attempts=0,locked_until=null,expires_at='infinity' where owner_id=caller;
  delete from public.shared_edit_sessions where owner_id=caller;
  return jsonb_build_object('code',entry.code,'configured',true,'revision',entry.revision);
 end if;
 select * into entry from public.shared_catalogs where code=share_code and expires_at>now() for update;
 if not found or entry.pin_version<>2 or entry.pin_hash is null then return '{"error":"unconfigured"}'; end if;
 if entry.locked_until>now() then return '{"error":"locked"}'; end if;
 if extensions.crypt(secret,entry.pin_hash) is distinct from entry.pin_hash then
  update public.shared_catalogs set failed_attempts=mod(failed_attempts+1,5),
   locked_until=case when failed_attempts>=4 then now()+interval '15 minutes' end where owner_id=entry.owner_id;
  return case when entry.failed_attempts>=4 then '{"error":"locked"}'::jsonb else '{"error":"pin"}'::jsonb end;
 end if;
 update public.shared_catalogs set failed_attempts=0,locked_until=null where owner_id=entry.owner_id;
 result:=jsonb_build_object('ok',true,'catalog',entry.public_data,'notes',entry.private_data,'revision',entry.revision);
 if caller=entry.owner_id then
  token:=encode(extensions.gen_random_bytes(32),'hex');
  delete from public.shared_edit_sessions where expires_at<=now();
  insert into public.shared_edit_sessions(token_hash,owner_id,expires_at,login_ticket)
   values(encode(extensions.digest(token,'sha256'),'hex'),caller,now()+interval '10 minutes',ticket_hash);
  result:=result||jsonb_build_object('token',token);
 end if;
 return result;
end; $$;
revoke all on function public.reader_share(text,jsonb),public.read_shared_catalog(text) from public;
grant execute on function public.reader_share(text,jsonb),public.read_shared_catalog(text) to anon,authenticated;
notify pgrst,'reload schema';
commit;
