import test from 'node:test'
import assert from 'node:assert/strict'
import {walkHeight} from '../src/navigation.js'
import {findClickPath} from '../src/clickNavigation.js'
import {interactionAt} from '../src/interactions.js'
import {SEATS,startSitting,startStanding,advanceSeating} from '../src/seating.js'
import {CHARACTER_PROFILES} from '../src/avatarCharacters.js'
import {groundRoomFloors} from '../src/floorSurfaces.js'
import {STUDY_EXIT} from '../src/eastMeadowLayout.js'
const world={end:45,gateReady:true,entranceOpen:true,studyDoor:{open:true,amount:1},gardenDoor:{amount:1}}

test('north corridor / study / central hall: wall thickness and panelling stop bodies',()=>{
 for(const [x,z] of [[2.05,-10],[-2.05,-10],[1.2,-17],[-1.2,-17],[2.4,7.4],[3,-6.5],[6.85,-19.7]])
  assert.equal(walkHeight(x,z,0,world),null,`wall ${x},${z}`)
})
test('study music cannot be activated from outside through the east wall',()=>{
 const p={x:8,z:-25.9,level:0}
 assert.equal(walkHeight(p.x,p.z,0,world),0)
 assert.notEqual(interactionAt(p,{world,gateReady:true})?.type,'music')
 assert.equal(interactionAt({x:5.4,z:-25.9,level:0},{world,gateReady:true})?.type,'music')
})
test('study entrance, seats and annex remain reachable for all character families',()=>{
 const start={x:0,z:-10,level:0}
 for(const seat of SEATS.filter(s=>s.id.startsWith('study-'))){
  assert.ok(findClickPath(start,{...seat.entry,level:0},world),seat.id+' path')
  for(const {id:character} of CHARACTER_PROFILES){
   let state=startSitting({...seat.entry,level:0,yaw:0,character},seat,world),result
   assert.ok(state)
   for(let i=0;i<180&&state.phase!=='seated';i++)state=advanceSeating(state,1/60,world).seating
   assert.equal(state.phase,'seated');state=startStanding(state,world)
   assert.equal(state.exitBlocked,false)
   for(let i=0;i<360&&state;i++){result=advanceSeating(state,1/60,world);state=result.seating}
   assert.equal(state,null);assert.equal(walkHeight(result.pose.x,result.pose.z,0,world),0)
  }
 }
 for(const p of [{x:-5.25,z:-17.1,level:0},{x:10,z:STUDY_EXIT.z,level:0}])assert.ok(findClickPath(start,p,world))
 assert.equal(findClickPath(start,{x:0,z:-21,level:0},{...world,gateReady:false}),null)
})
test('study exit paving never duplicates the indoor floor at the same elevation',()=>{
 const sill=[6.68,7.96,STUDY_EXIT.z-1,STUDY_EXIT.z+1]
 for(const {rect:r} of groundRoomFloors(45).filter(f=>f.region==='study')){
  const overlap=Math.max(0,Math.min(sill[1],r[1])-Math.max(sill[0],r[0]))*Math.max(0,Math.min(sill[3],r[3])-Math.max(sill[2],r[2]))
  assert.ok(overlap<1e-8,'duplicated doorway slab')
 }
})
