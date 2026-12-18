-- Apply after manor-access.sql. The service role alone may reserve/settle usage.
-- No policy row is installed: the operator chooses limits and model prices.
begin;
create table if not exists library_access.analysis_policy(
 singleton boolean primary key default true check(singleton),
 model text not null,
 max_calls integer not null check(max_calls>0),
 max_input bigint not null check(max_input>0),
 max_output bigint not null check(max_output>0),
 max_usd numeric not null check(max_usd>0),
 input_per_million numeric not null check(input_per_million>0),
 output_per_million numeric not null check(output_per_million>0),
 search_usd numeric not null check(search_usd>=0),
 reserve_input integer not null check(reserve_input>0)
);
create table if not exists library_access.analysis_log(
 id uuid primary key,
 principal text not null,
 feature text not null check(feature in ('analysis','regenerate')),
 created_at timestamptz not null default now(),
 input_tokens bigint not null,
 output_tokens bigint not null,
 cost numeric not null,
 input_rate numeric not null,output_rate numeric not null,search_rate numeric not null,
 settled boolean not null default false
);
create index if not exists analysis_month on library_access.analysis_log(created_at,principal);
revoke all on library_access.analysis_policy,library_access.analysis_log from public,anon,authenticated;

create or replace function public.meter_library_analysis(p_id uuid,p_feature text,p_user_id uuid,p_ticket text,p_model text,p_usage jsonb default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog,library_access,extensions,pg_temp as $$
declare
 who text; cfg library_access.analysis_policy%rowtype;
 first_day timestamptz:=date_trunc('month',now() at time zone 'UTC') at time zone 'UTC';
 calls bigint; regen bigint; ins bigint; outs bigint; spending numeric; estimate numeric;
 share numeric; fail text;
begin
 if p_feature not in ('analysis','regenerate','usage') or p_id is null then
  return jsonb_build_object('ok',false,'reason','invalid');
 end if;
 if p_ticket is not null then
  select 'library:'||d.library::text into who from library_access.sessions s
  join library_access.devices d on s.device=d.id
  where s.ticket=encode(extensions.digest(p_ticket,'sha256'),'hex') and s.expires>now();
 else
  select 'account:'||u.id::text into who from auth.users u where u.id=p_user_id;
 end if;
 if who is null then return jsonb_build_object('ok',false,'reason','unauthorized');end if;
 -- Serialize allocation globally, including uncompleted requests and timeouts.
 perform pg_advisory_xact_lock(773148202);
 select * into cfg from library_access.analysis_policy where singleton and model=p_model;
 if not found then return jsonb_build_object('ok',false,'reason','disabled');end if;
 if p_usage is not null then
  update library_access.analysis_log set settled=true,
   input_tokens=(p_usage->>'input')::bigint,output_tokens=(p_usage->>'output')::bigint,
   cost=(input_rate*(p_usage->>'input')::bigint+output_rate*(p_usage->>'output')::bigint)/1000000+search_rate*(p_usage->>'searches')::int
   where id=p_id and principal=who and not settled;
  if not found then return jsonb_build_object('ok',false,'reason','invalid');end if;
 end if;
 select count(*),count(*) filter(where feature='regenerate'),coalesce(sum(input_tokens),0),coalesce(sum(output_tokens),0),coalesce(sum(cost),0)
 into calls,regen,ins,outs,spending from library_access.analysis_log where created_at>=first_day;
 if p_usage is null and p_feature<>'usage' then
  estimate:=(cfg.input_per_million*cfg.reserve_input+cfg.output_per_million*3500)/1000000+2*cfg.search_usd;
  if calls+1>cfg.max_calls or ins+cfg.reserve_input>cfg.max_input or outs+3500>cfg.max_output or spending+estimate>cfg.max_usd then
   fail:='monthly_limit';
  elsif exists(select 1 from library_access.analysis_log where principal=who and created_at>now()-interval '1 minute') then
   fail:='cooldown';
  else
   insert into library_access.analysis_log(id,principal,feature,input_tokens,output_tokens,cost,input_rate,output_rate,search_rate)
    values(p_id,who,p_feature,cfg.reserve_input,3500,estimate,cfg.input_per_million,cfg.output_per_million,cfg.search_usd);
   return jsonb_build_object('ok',true);
  end if;
 end if;
 share:=greatest(calls::numeric/cfg.max_calls,ins::numeric/cfg.max_input,outs::numeric/cfg.max_output,spending/cfg.max_usd);
 return jsonb_build_object('ok',fail is null,'reason',fail,'usage',jsonb_build_object(
  'month',to_char(first_day at time zone 'UTC','YYYY-MM'),'input',ins,'output',outs,'analysis',calls-regen,'regenerate',regen,
  'usd',round(spending,5),'limit',cfg.max_usd,'percent',round(share*100,1)));
end; $$;
revoke all on function public.meter_library_analysis(uuid,text,uuid,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.meter_library_analysis(uuid,text,uuid,text,text,jsonb) to service_role;
commit;
