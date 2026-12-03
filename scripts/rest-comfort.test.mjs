import test from 'node:test'
import assert from 'node:assert/strict'
import {SOFAS} from '../src/layout.js'
import {loungeTraySolids} from '../src/loungeRestLayout.js'
import {SPRING_BATH,SPRING_DRY_BENCH} from '../src/basementLayout.js'
import {SEATS,nearbySeat} from '../src/seating.js'
import {movePlayer,walkHeight} from '../src/navigation.js'
import {environmentMix} from '../src/environmentAudioMix.js'
import {verandaRestView} from '../src/verandaView.js'
const world={end:45,entranceOpen:true,gateReady:true},overlap=(a,b)=>a[0]<b[1]&&a[1]>b[0]&&a[2]<b[3]&&a[3]>b[2]
test('each fireplace seat has a separate tray clear of sofas, other trays and the central table',()=>{
 const tables=loungeTraySolids(SOFAS)
 assert.equal(tables.length,SEATS.filter(s=>s.id.startsWith('lounge-')).length)
 const furniture=SOFAS.map(s=>{const wide=s.seats*.72+.35,along=Math.abs(Math.sin(s.turn))>.9,w=along?1.1:wide,d=along?wide:1.1;return [s.x-w/2,s.x+w/2,s.z-d/2,s.z+d/2]})
 furniture.push([-14.275,-12.525,-.275,.575])
 for(const [i,table] of tables.entries()){
  for(const rect of furniture)assert.equal(overlap(table.rect,rect),false,table.id)
  for(const other of tables.slice(i+1))assert.equal(overlap(table.rect,other.rect),false,table.id)
 }
})
test('dry bench is immediately reachable from the bath exit and has a real sitting approach',()=>{
 const bench=SEATS.find(s=>s.id===SPRING_DRY_BENCH.id)
 const p={...SPRING_BATH.entry,level:SPRING_BATH.level,yaw:0}
 assert.ok(Math.hypot(p.x-bench.entry.x,p.z-bench.entry.z)<1)
 const next=movePlayer(p,bench.entry.x-p.x,bench.entry.z-p.z,world)
 assert.ok(Math.hypot(next.x-bench.entry.x,next.z-bench.entry.z)<.001)
 assert.equal(nearbySeat(next,world)?.id,bench.id)
 assert.equal(walkHeight(next.x,next.z,next.level,world),SPRING_BATH.level)
})
test('sea and room sound targets remain continuous when crossing the veranda doorway',()=>{
 let previous
 for(let z=-1;z>=-13;z-=.05){
  const mix=environmentMix({x:-10.2,z},z> -6.7?'벽난로 라운지':'바다 마루')
  if(previous){assert.ok(Math.abs(mix.surf-previous.surf)<.001);assert.ok(Math.abs(mix.room-previous.room)<.0001)}
  previous=mix
 }
 assert.equal(previous.room,0);assert.ok(previous.surf>0)
})
test('veranda seating lowers the view smoothly and keeps the horizon near eye level',()=>{
 for(const character of ['fox','ghost','labrador']){
  const standing=verandaRestView(character,0),seated=verandaRestView(character,1)
  assert.equal(standing.eye,1.65);assert.ok(seated.eye>=.95&&seated.eye<=1.06)
  assert.ok(Math.atan(seated.elevation)<Math.PI/30)
  assert.ok(verandaRestView(character,.5).eye>seated.eye)
 }
})
