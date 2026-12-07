-- Run AFTER short-code-sharing.sql. No book/film/private records are changed.
begin;
create table if not exists public.book_analysis_usage (
 request_id uuid primary key,
 owner_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
create index if not exists book_analysis_usage_day on public.book_analysis_usage(created_at,owner_id);
alter table public.book_analysis_usage enable row level security;
revoke all on public.book_analysis_usage from public,anon,authenticated;

-- Only the Edge Function's service role may call this. Never expose the service
-- key to the browser. p_user_id MUST come from auth.getUser, not request JSON.
create or replace function public.reserve_book_analysis(p_request_id uuid,p_user_id uuid default null,p_code text default null,p_token text default null)
returns jsonb language plpgsql security definer set search_path=public,extensions,pg_temp as $$
declare v_owner uuid; v_day timestamptz:=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC';
begin
 if p_request_id is null then return jsonb_build_object('ok',false,'reason','invalid'); end if;
 if p_code is not null then
  select c.owner_id into v_owner from public.shared_catalogs c
   join public.shared_edit_sessions s on s.owner_id=c.owner_id
   where c.code=p_code and c.expires_at>now() and s.expires_at>now()
    and s.token_hash=encode(extensions.digest(p_token,'sha256'),'hex');
 else
  select id into v_owner from auth.users where id=p_user_id;
 end if;
 if v_owner is null then return jsonb_build_object('ok',false,'reason','unauthorized');end if;
 -- Serialize quota checks across all workers, so parallel requests cannot pass
 -- the daily limit together. Failed model calls also consume a reserved slot.
 perform pg_advisory_xact_lock(773148201);
 if exists(select 1 from public.book_analysis_usage where request_id=p_request_id) then
  return jsonb_build_object('ok',false,'reason','duplicate');end if;
 if (select count(*) from public.book_analysis_usage where created_at>=v_day)>=20
  or (select count(*) from public.book_analysis_usage where owner_id=v_owner and created_at>=v_day)>=5 then
  return jsonb_build_object('ok',false,'reason','daily_limit');end if;
 if exists(select 1 from public.book_analysis_usage where owner_id=v_owner and created_at>now()-interval '1 minute') then
  return jsonb_build_object('ok',false,'reason','cooldown');end if;
 insert into public.book_analysis_usage(request_id,owner_id) values(p_request_id,v_owner);
 delete from public.book_analysis_usage where created_at<now()-interval '32 days';
 return jsonb_build_object('ok',true);
end; $$;
revoke all on function public.reserve_book_analysis(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.reserve_book_analysis(uuid,uuid,text,text) to service_role;
commit;
