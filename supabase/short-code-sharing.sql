-- Run once in the project's SQL Editor. No changes to existing accounts/books.
-- Setup: open Supabase > SQL Editor > New query, paste this file and Run.
-- Then open the site: settings > account/share > publish current catalog.
-- Account login is still required to publish, refresh or revoke a snapshot.
-- The four-digit code is a PUBLIC read-only locator, NOT authentication.
-- Only the owner can open private notes. Install manor-access.sql for linked owners.
begin;
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create table if not exists public.shared_catalogs (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 code text unique not null check(code ~ '^[0-9]{4}$'),
 public_data jsonb not null,
 private_data jsonb not null,
 expires_at timestamptz not null,
 updated_at timestamptz not null default now()
);
alter table public.shared_catalogs enable row level security;
revoke all on public.shared_catalogs from public,anon,authenticated;
alter table public.shared_catalogs add column if not exists revision bigint not null default 1;
create table if not exists public.shared_edit_sessions (
 token_hash text primary key, owner_id uuid not null references public.shared_catalogs(owner_id) on delete cascade,
 expires_at timestamptz not null
);
alter table public.shared_edit_sessions enable row level security;
revoke all on public.shared_edit_sessions from public,anon,authenticated;

-- Retire the old unlock endpoints and their outstanding short-lived grants.
drop function if exists public.unlock_shared_notes(text,text);
drop function if exists public.publish_shared_catalog(jsonb,jsonb,text);
drop function if exists public.revoke_shared_catalog();
alter table public.shared_catalogs drop column if exists pin_hash,
 drop column if exists failed_attempts, drop column if exists locked_until;
delete from public.shared_edit_sessions;

create or replace function public.shared_owner(p_ticket text)
returns uuid language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if p_ticket is null then return auth.uid(); end if;
 if p_ticket !~ '^[a-f0-9]{64}$' or to_regclass('library_access.sessions') is null then return null; end if;
 return (select l.legacy from library_access.sessions s
  join library_access.devices d on d.id=s.device join library_access.libraries l on l.id=d.library
  where s.ticket=encode(extensions.digest(p_ticket,'sha256'),'hex') and s.expires>now());
end; $$;
revoke all on function public.shared_owner(text) from public,anon,authenticated;

create function public.publish_shared_catalog(p_public jsonb,p_private jsonb,p_ticket text)
returns text language plpgsql security definer set search_path=public,extensions,pg_temp as $$
declare v_code text; v_books jsonb; v_films jsonb; attempts integer:=0; caller uuid:=public.shared_owner(p_ticket);
begin
 if caller is null then raise exception 'Login required'; end if;
 if p_public is null or p_private is null or octet_length(p_public::text)+octet_length(p_private::text)>1048576 then raise exception 'Invalid catalog'; end if;
 -- Server allowlist: notes can never leak through the public RPC, even if a
 -- client accidentally sends full book/movie records in p_public.
 select coalesce(jsonb_agg(jsonb_build_object('id',b->>'id','title',b->>'title','author',b->>'author','url',b->>'url')),'[]'::jsonb) into v_books from jsonb_array_elements(coalesce(p_public->'books','[]'::jsonb)) b;
 select coalesce(jsonb_agg(jsonb_build_object('id',f->>'id','title',f->>'title','director',f->>'director','date',f->>'date','status',f->>'status','rating',f->'rating')),'[]'::jsonb) into v_films from jsonb_array_elements(coalesce(p_public->'films','[]'::jsonb)) f;
 perform pg_advisory_xact_lock(hashtext(caller::text));
 select code into v_code from public.shared_catalogs where owner_id=caller;
 if v_code is null then
  loop
   v_code:=lpad(((get_byte(extensions.gen_random_bytes(2),0)*256+get_byte(extensions.gen_random_bytes(2),1))%10000)::text,4,'0');
   begin
    insert into public.shared_catalogs(owner_id,code,public_data,private_data,expires_at)
    values(caller,v_code,jsonb_build_object('books',v_books,'films',v_films),p_private,'infinity'::timestamptz);
    return v_code;
   exception when unique_violation then
    attempts:=attempts+1;if attempts>=100 then raise exception 'No share code available; try again later';end if;
   end;
  end loop;
 end if;
 -- Preserve owner's previous edits on re-opening a published snapshot.
 update public.shared_catalogs set expires_at='infinity'::timestamptz where owner_id=caller;
 return v_code;
end; $$;

create or replace function public.read_shared_catalog(p_code text)
returns jsonb language sql security definer stable set search_path=public,pg_temp as $$
 select public_data from public.shared_catalogs where code=p_code and p_code ~ '^[0-9]{4}$' and expires_at>now();
$$;

create or replace function public.open_owner_notes(p_code text,p_ticket text)
returns jsonb language plpgsql security definer set search_path=public,extensions,pg_temp as $$
declare entry public.shared_catalogs%rowtype; token text;
begin
 select * into entry from public.shared_catalogs
  where code=p_code and owner_id=public.shared_owner(p_ticket) and expires_at>now() for update;
 if not found then return jsonb_build_object('ok',false); end if;
 token:=encode(extensions.gen_random_bytes(32),'hex');
 delete from public.shared_edit_sessions where expires_at<=now();
 insert into public.shared_edit_sessions values(encode(extensions.digest(token,'sha256'),'hex'),entry.owner_id,now()+interval '10 minutes');
 return jsonb_build_object('ok',true,'notes',entry.private_data,'catalog',entry.public_data,'revision',entry.revision,'token',token);
end; $$;

create or replace function public.revoke_shared_catalog(p_ticket text)
returns void language plpgsql security definer set search_path=public,pg_temp as $$
declare caller uuid:=public.shared_owner(p_ticket);
begin
 if caller is null then raise exception 'Login required';end if;
 delete from public.shared_catalogs where owner_id=caller;
end; $$;
revoke all on function public.publish_shared_catalog(jsonb,jsonb,text),public.read_shared_catalog(text),public.open_owner_notes(text,text),public.revoke_shared_catalog(text) from public;
grant execute on function public.read_shared_catalog(text),public.publish_shared_catalog(jsonb,jsonb,text),public.open_owner_notes(text,text),public.revoke_shared_catalog(text) to anon,authenticated;
create or replace function public.save_shared_records(p_code text,p_token text,p_revision bigint,p_public jsonb,p_private jsonb)
returns jsonb language plpgsql security definer set search_path=public,extensions,pg_temp as $$
declare entry public.shared_catalogs%rowtype; v_books jsonb; v_films jsonb;
begin
 select * into entry from public.shared_catalogs where code=p_code for update;
 if not found or p_token is null or not exists(select 1 from public.shared_edit_sessions where owner_id=entry.owner_id and token_hash=encode(extensions.digest(p_token,'sha256'),'hex') and expires_at>now()) then return jsonb_build_object('ok',false,'reason','expired');end if;
 if p_revision is distinct from entry.revision then return jsonb_build_object('ok',false,'reason','conflict','catalog',entry.public_data,'notes',entry.private_data,'revision',entry.revision);end if;
 if p_public is null or p_private is null or octet_length(p_public::text)+octet_length(p_private::text)>1048576 or jsonb_typeof(p_public->'books') is distinct from 'array' or jsonb_typeof(p_public->'films') is distinct from 'array' or jsonb_typeof(p_private->'books') is distinct from 'array' or jsonb_typeof(p_private->'films') is distinct from 'array' then raise exception 'Invalid records';end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',b->>'id','title',b->>'title','author',b->>'author','url',b->>'url')),'[]'::jsonb) into v_books from jsonb_array_elements(p_public->'books') b;
 select coalesce(jsonb_agg(jsonb_build_object('id',f->>'id','title',f->>'title','director',f->>'director','date',f->>'date','status',f->>'status','rating',f->'rating')),'[]'::jsonb) into v_films from jsonb_array_elements(p_public->'films') f;
 update public.shared_catalogs set public_data=jsonb_build_object('books',v_books,'films',v_films),private_data=p_private,revision=revision+1,updated_at=now() where owner_id=entry.owner_id;
 return jsonb_build_object('ok',true,'revision',entry.revision+1);
end; $$;
revoke all on function public.save_shared_records(text,text,bigint,jsonb,jsonb) from public;
grant execute on function public.save_shared_records(text,text,bigint,jsonb,jsonb) to anon,authenticated;
commit;
