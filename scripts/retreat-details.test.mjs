import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createWetTrail,leaveWater,advanceTrail,clearWetTrail,FOOT_COUNT,DROP_COUNT,PRINT_LIFE,WET_TIME} from '../src/wetTrail.js'
import {BASEMENT_HEIGHT as level} from '../src/basementLayout.js'
import {SPA_ROOMS} from '../src/forestSpaLayout.js'
import {hasBrowserLock,setBrowserLock,unlockBrowser} from '../src/mobile/browserLock.js'

test('the wet trail starts at the shore, alternates by distance, and dries even at rest',()=>{
 const trail=createWetTrail(),p={level,x:18.5,z:29.37}
 advanceTrail(trail,p,.1)
 assert.equal(trail.prints.length,0)
 leaveWater(trail,p.x,p.z,0)
 for(let i=0;i<8;i++)advanceTrail(trail,p,.1)
 assert.equal(trail.prints.length,2)
 assert.ok(trail.drops.length>0)
 for(let i=0;i<100;i++){
  p.x+=.24
  advanceTrail(trail,p,.1)
  assert.ok(trail.prints.length<=FOOT_COUNT&&trail.drops.length<=DROP_COUNT)
 }
 assert.equal(trail.prints.length,FOOT_COUNT)
 const [a,b]=trail.prints
 assert.equal(a.side,-b.side)
 assert.ok(Math.abs(b.x-a.x-.395)<1e-5)
 assert.ok(Math.abs(a.yaw-Math.PI/2)<1e-6)
 for(let i=0;i<10*(PRINT_LIFE+WET_TIME);i++)advanceTrail(trail,p,.1)
 assert.equal(trail.prints.length+trail.drops.length,0)
 assert.equal(trail.elapsed,Infinity)
})
test('no damp steps in other rooms, on teleport, or after re-entering a bath',()=>{
 for(const data of [{level:0},{x:32},{seated:{seat:{bathing:true}}},null]){
  const trail=createWetTrail()
  leaveWater(trail,19,30,0)
  if(data)advanceTrail(trail,{level,x:19,z:30,...data},.08)
  else clearWetTrail(trail)
  assert.equal(trail.prints.length+trail.drops.length,0)
 }
})
test('thermometers and the sculpted joints are available to the scene',()=>{
 assert.deepEqual(SPA_ROOMS.map(r=>[r.id,r.temperature]),[['dry',78],['steam',45],['clay',55]])
 const glb=readFileSync('public/models/prehistoric.glb')
 assert.equal(glb.toString('ascii',0,4),'glTF')
 const {nodes,meshes,accessors}=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
 for(const creature of ['giant','drink','runners','twin']){
  for(const part of ['body','tail','neck','head','jaw','hind',...(['drink','giant'].includes(creature)?['front']:[])]){
   const node=nodes.find(n=>n.name===creature+'_'+part)
   assert.ok(node,creature+' '+part)
   const {POSITION,COLOR_0}=meshes[node.mesh].primitives[0].attributes
   assert.equal(accessors[POSITION].count,accessors[COLOR_0].count)
   assert.ok(accessors[POSITION].count>100)
  }
 }
})
test('standalone setup preserves leading zeros, rejects guesses, and keeps the PIN out of browser storage',async()=>{
 const rows=new Map()
 globalThis.localStorage={getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,v)}
 try{
  assert.equal(hasBrowserLock(),false)
  await assert.rejects(setBrowserLock('063420'))
  await setBrowserLock('0634')
  assert.equal(hasBrowserLock(),true)
  assert.ok(!JSON.stringify([...rows]).includes('"0634"'))
  await assert.rejects(unlockBrowser('6634'))
  await assert.rejects(setBrowserLock('2218','1234'))
  await unlockBrowser('0634')
  await setBrowserLock('2218','0634')
  await assert.rejects(unlockBrowser('0634'))
  await unlockBrowser('2218')
 }finally{delete globalThis.localStorage}
})
test('shared code only reads the public allowlist, private editing requires the owner',()=>{
 const sql=readFileSync('supabase/short-code-sharing.sql','utf8')
 assert.match(sql,/unlock_shared_notes[\s\S]*revoke all on function %s from public,anon,authenticated/)
 assert.match(sql,/if caller=entry.owner_id then[\s\S]*insert into public.shared_edit_sessions/)
 assert.match(sql,/owner_id=caller and login_ticket=ticket_hash/)
 assert.match(sql,/s\.expires>now\(\)/)
 const read=sql.split('function public.read_shared_catalog(p_code text)')[1].split('$$;')[0]
 assert.match(read,/select library_access.preview\(public_data\) from public.shared_catalogs/)
 assert.doesNotMatch(read,/private_data|token|notes/)
})
