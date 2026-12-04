import test from 'node:test'
import assert from 'node:assert/strict'
import {SCENT_ROOM,SCENT_FIXTURES,SCENT_SOLIDS} from '../src/scentRoomLayout.js'
import {walkHeight} from '../src/navigation.js'
import {zoneAt} from '../src/layout.js'
import {interactionAt} from '../src/interactions.js'
import {findClickPath,clearClickSegment} from '../src/clickNavigation.js'
import {groundRoomFloors} from '../src/floorSurfaces.js'
const world={end:45,gateReady:true,entranceOpen:true,studyDoor:{open:true,amount:1}}
const point=(x,z)=>({x,z,level:0})
test('study annex has a level doorway and reachable perfume and tea approaches',()=>{
 const start=point(-3.1,-21)
 assert.equal(walkHeight(-3.1,-19,0,world),0)
 assert.equal(walkHeight(-3.1,-18.9,0,world),0)
 for(const f of SCENT_FIXTURES){
  const end={...f.approach,level:0};assert.equal(walkHeight(end.x,end.z,0,world),0,f.id)
  assert.equal(zoneAt(end.x,end.z,45),'향과 차의 방')
  assert.equal(interactionAt(end,{world}).kind,f.kind)
  const path=findClickPath(start,end,world);assert.ok(path,f.id)
  let prev=start;for(const next of path){assert.ok(clearClickSegment(prev,next,world));prev=next}
 }
})
test('annex walls, cabinets and closed secret access block walking',()=>{
 for(const [x,z] of [[-7.2,-17],[-1.7,-17],[-4,-15.3],[-5,-19],[-2,-19]])assert.equal(walkHeight(x,z,0,world),null,`${x},${z}`)
 for(const {rect:[l,r,b,f]} of SCENT_SOLIDS)assert.equal(walkHeight((l+r)/2,(b+f)/2,0,world),null)
 assert.equal(walkHeight(-3.1,-17.6,0,{...world,gateReady:false}),null)
})
test('annex and existing floors meet without duplicate horizontal surfaces',()=>{
 const floors=groundRoomFloors(45),room=floors.filter(f=>f.region==='scent-room')
 const area=rect=>(rect[1]-rect[0])*(rect[3]-rect[2])
 assert.ok(Math.abs(room.reduce((n,f)=>n+area(f.rect),0)-area(SCENT_ROOM.rect))<1e-8)
 for(const a of room)for(const b of floors){if(a===b)continue;const overlap=Math.max(0,Math.min(a.rect[1],b.rect[1])-Math.max(a.rect[0],b.rect[0]))*Math.max(0,Math.min(a.rect[3],b.rect[3])-Math.max(a.rect[2],b.rect[2]));assert.equal(overlap,0)}
})
