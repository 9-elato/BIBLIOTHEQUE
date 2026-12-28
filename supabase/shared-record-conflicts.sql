-- Update only the conflict response. No records or PINs are changed.
begin;
do $$ begin
 if to_regprocedure('public.reader_share(text,jsonb)') is not null then
  raise exception 'This legacy migration is superseded by short-code-sharing.sql. The new owner-only revision checks are already installed.';
 end if;
end $$;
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
