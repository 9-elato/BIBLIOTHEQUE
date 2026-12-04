import {PGlite} from './node_modules/@electric-sql/pglite/dist/index.js'
import {pgcrypto} from './node_modules/@electric-sql/pglite/dist/contrib/pgcrypto.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite({extensions:{pgcrypto}})
await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$select nullif(current_setting('request.user',true),'')::uuid$$;insert into auth.users values('11111111-2222-3333-4444-555555555555');select set_config('request.user','11111111-2222-3333-4444-555555555555',false);`)
const migration=readFileSync('supabase/short-code-sharing.sql','utf8');await db.exec(migration);await db.exec(migration)
const query=async(sql,params=[]) => (await db.query(sql,params)).rows[0]?.value
const catalog={books:[{id:'a',title:'Book',notes:'MUST NOT LEAK'}],films:[]},notes={books:[{id:'a',notes:'private'}],films:[]}
await db.exec('set role authenticated')
const code=await query('select public.publish_shared_catalog($1,$2,$3) value',[catalog,notes,'028479']);assert.match(code,/^\d{4}$/)
await db.exec('reset role;set role anon')
await assert.rejects(()=>db.query('select * from public.shared_catalogs'))
await assert.rejects(()=>db.query('select * from public.shared_edit_sessions'))
const read=()=>query('select public.read_shared_catalog($1) value',[code]),unlock=pin=>query('select public.unlock_shared_notes($1,$2) value',[code,pin])
assert.ok(!JSON.stringify(await read()).includes('LEAK'))
for(let i=0;i<5;i++)assert.equal((await unlock('918273')).ok,false)
assert.equal((await unlock('028479')).ok,false)
await db.exec("reset role;update public.shared_catalogs set locked_until=now()-interval '1 second';set role anon")
const a=await unlock('028479'),b=await unlock('028479');assert.ok(a.ok&&b.ok);assert.equal(a.notes.books[0].notes,'private')
const next={books:[{id:'a',title:'Edited'}],films:[{id:'f',title:'Film'}]},nextNotes={books:[{id:'a',notes:'Edited private'}],films:[{id:'f',notes:'Film notes'}]}
const save=(token,revision)=>query('select public.save_shared_records($1,$2,$3,$4,$5) value',[code,token,revision,next,nextNotes])
assert.equal((await save('bad',a.revision)).reason,'expired')
assert.equal((await save(a.token,a.revision)).ok,true)
assert.equal((await save(b.token,b.revision)).reason,'conflict')
const c=await unlock('028479');assert.equal(c.catalog.books[0].title,'Edited');assert.equal(c.notes.films[0].notes,'Film notes')
await db.exec('reset role;set role authenticated')
assert.equal(await query('select public.publish_shared_catalog($1,$2,$3) value',[catalog,notes,'294807']),code)
await db.exec('reset role;set role anon')
assert.equal((await save(c.token,c.revision)).reason,'expired')
const d=await unlock('294807');assert.equal(d.catalog.books[0].title,'Edited','PIN reset preserves edits')
await db.exec("reset role;update public.shared_edit_sessions set expires_at=now()-interval '1 second';set role anon")
assert.equal((await save(d.token,d.revision)).reason,'expired')
await db.exec('reset role;set role authenticated');await db.query('select public.revoke_shared_catalog()');await db.exec('reset role;set role anon');assert.equal(await read(),null)
console.log('PASS: SQL idempotency, grants, PIN lockout, two-device edits, conflicts, expiry, PIN reset preservation and revocation')
await db.close()
