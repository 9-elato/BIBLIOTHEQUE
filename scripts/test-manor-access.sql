-- Test exclusively inside a rollback-only transaction.
do $$
declare
 a jsonb; b jsonb; c jsonb; res jsonb; token text; d text; r text; x text; p text; y jsonb;
begin
 assert public.manor_access('status','{}')->>'version'='1','server capability';
 d:=encode(extensions.gen_random_bytes(32),'hex');
 r:=encode(extensions.gen_random_bytes(32),'hex');
 x:=encode(extensions.gen_random_bytes(32),'hex');
 p:=encode(extensions.gen_random_bytes(32),'hex');
 a:=public.manor_access('create',jsonb_build_object('name','test','device',d,'newRecovery',r,'proof',p));
 assert a->>'id' is not null,'creation';
 b:=public.manor_access('create',jsonb_build_object('name','test2','device',x,'newRecovery',encode(extensions.gen_random_bytes(32),'hex'),'proof',p));
 assert b->>'id'<>a->>'id','same PIN distinct identity';
 token:=a->>'ticket';
 res:=public.manor_access('save',jsonb_build_object('ticket',token,'revision',0,'payload',jsonb_build_object('mll-world-note','test-only')));
 assert res->>'revision'='1','save';
 assert public.manor_access('save',jsonb_build_object('ticket',token,'revision',0,'payload','{}'::jsonb))->>'error'='conflict','CAS';
 assert public.manor_access('read',b)->'payload'='{}'::jsonb,'isolation';
 assert public.manor_access('restore',a)->>'error'='invalid','restore proof';
 assert public.manor_access('link',jsonb_build_object('name','test','device',d,'newRecovery',r,'proof',p))->>'error'='invalid','legacy requires password';
 assert public.manor_access('login',jsonb_build_object('proof',p))->>'error'='invalid','device required';
 x:=encode(extensions.gen_random_bytes(32),'hex');
 c:=public.manor_access('pair',jsonb_build_object('device',x,'recovery',r,'proof',p));
 assert c->>'id'=a->>'id','pair';
 assert public.manor_access('read',c)->'payload'->>'mll-world-note'='test-only','paired read';
 res:=public.manor_access('restore',a||jsonb_build_object('revision',1,'recovery',r,'payload',jsonb_build_object('mll-world-note','restored')));
 assert res->>'revision'='2','recovery plus current revision restores a backup';
 assert public.manor_access('read',c)->'payload'->>'mll-world-note'='restored','paired device reads restore';
 assert public.manor_access('restore',a||jsonb_build_object('revision',1,'recovery',r,'payload','{}'::jsonb))->>'error'='conflict','stale restore blocked';
 assert public.manor_access('revoke',a||jsonb_build_object('id',c->>'deviceId'))->>'error'='invalid','recovery required';
 assert public.manor_access('revoke',a||jsonb_build_object('id',c->>'deviceId','recovery',r))->>'ok'='true','revoke';
 assert public.manor_access('read',c)->>'error'='expired','revoked';
 for i in 1..5 loop
  res:=public.manor_access('login',jsonb_build_object('device',d,'proof',x));
 end loop;
 assert res->>'error'='locked','lockout';
 assert public.manor_access('login',jsonb_build_object('device',d,'proof',p))->>'error'='locked','even correct locked';
 assert public.manor_access('reset',b||jsonb_build_object('device',x,'recovery',r,'newRecovery',p,'proof',d))->>'error'='invalid','wrong library recovery';
 y:=public.manor_access('reset',jsonb_build_object('device',x,'recovery',r,'newRecovery',p,'proof',d));
 assert y->>'id'=a->>'id','reset';
 assert public.manor_access('read',a)->>'error'='expired','reset revocation';
 assert public.manor_access('login',jsonb_build_object('device',x,'proof',d))->>'id'=a->>'id','new login';
 assert public.manor_access('logout',y)->>'ok'='true','logout';
 assert public.manor_access('read',y)->>'error'='expired','logout invalidates';
end $$;
rollback;
