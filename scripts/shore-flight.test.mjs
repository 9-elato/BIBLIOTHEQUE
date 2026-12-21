import test from 'node:test'
import assert from 'node:assert/strict'
import {CHARACTER_PROFILES} from '../src/avatarCharacters.js'
import {BASEMENT_HEIGHT} from '../src/basementLayout.js'
import {WET_FEET,createWetTrail,leaveWater,advanceTrail} from '../src/wetTrail.js'
import {createShoreMotion,ferryPose} from '../src/shoreMotion.js'
import {seaDepth,seaSwell} from '../src/oceanGeometry.js'
import {SEA_SPOTS,SHORE_STOPS,BEACH,sandPoint,CAMP_SCALE,SEA_RECT,JETTY,seasideHeight,firePit} from '../src/seaWalk.js'
import {FLIGHT_REALMS,flightLanding} from '../src/dream/discoveries.js'
import {SKY_LEVEL,dreamFloor} from '../src/dream/atlas.js'

test('the feather connects all six outdoor islands with safe two-way landings',()=>{
 const earned={found:['feather']}
 assert.equal(FLIGHT_REALMS.length,6)
 for(const from of FLIGHT_REALMS){
  for(const to of FLIGHT_REALMS){
   assert.equal(flightLanding(from,to,null,{found:[]}),null)
   const dest=flightLanding(from,to,'lens',earned)
   if(from===to){assert.equal(dest,null);continue}
   assert.equal(dest.realm,to)
   assert.equal(dest.origin,'lens')
   assert.equal(dreamFloor(to,...dest.spot),SKY_LEVEL)
  }
  assert.equal(flightLanding(from,'cosmos',null,earned),null)
 }
})

test('beach activities land beside the object, never in the fire or inside a vehicle',()=>{
 for(const {id,tx,tz} of SHORE_STOPS){
  assert.equal(seasideHeight(...SEA_SPOTS[id]),BEACH.y)
  assert.equal(seasideHeight(tx,tz),null)
 }
 assert.equal(seasideHeight(firePit.x,firePit.z),null)
})
test('the enlarged beach has a shallow shelf and progressively deeper water offshore',()=>{
 assert.ok(CAMP_SCALE>=2)
 for(const a of [0,.6,1.4,2,3,4,5.6]){
  const depths=[.77,1.05,1.64,3.48,6].map(r=>seaDepth(...sandPoint(a,r)))
  assert.equal(depths[0],0)
  assert.ok(depths.every((d,i)=>i===0||d>depths[i-1]))
 }
 for(const stop of SHORE_STOPS.slice(1)){
  assert.equal(seasideHeight(stop.x,stop.z),BEACH.y)
  assert.ok(Math.abs(stop.z-stop.tz)>CAMP_SCALE*1.9)
 }
 const {x,y,z}=ferryPose(createShoreMotion(),.03,2,false,false)
 assert.ok(Math.abs(y+7-seaSwell(x,z,2))<1e-7)
})
test('oars coast to a stop, resume on the same course and reset at the open end of the pier',()=>{
 const m=createShoreMotion()
 const pose=(aboard,rowing)=>ferryPose(m,1/60,5,aboard,rowing)
 const start=pose(false,false)
 let far=false,loop=false
 for(let i=0;i<2600;i++){
  const {x,z}=pose(true,true)
  assert.ok(x>SEA_RECT[0]&&x<SEA_RECT[1]&&z>SEA_RECT[2]&&z<JETTY[2]-1)
  if(z< -80)far=true
  if(far&&Math.hypot(x-start.x,z-start.z)<.1)loop=true
 }
 assert.ok(loop)
 for(let i=0;i<240;i++)pose(true,false)
 const rest=m.phase
 pose(true,false)
 assert.ok(Math.abs(rest-m.phase)<1e-6)
 pose(true,true)
 assert.ok(m.phase>rest)
 assert.equal(pose(false,false).x,start.x)
})

test('each companion leaves its own prints at its own stride and old prints retain their shape',()=>{
 const shapes=new Set()
 for(const {id} of CHARACTER_PROFILES){
  const trail=createWetTrail(),foot=WET_FEET[id]
  leaveWater(trail,0,0,0,id)
  shapes.add(trail.prints[0].foot.shape)
  const position={x:foot.stride*2.1,z:0,level:BASEMENT_HEIGHT}
  advanceTrail(trail,position,.08)
  assert.equal(trail.prints.length,4)
  assert.ok(Math.abs(trail.prints[2].x-foot.stride)<.001)
  const character=id==='noa'?'ghost':'noa'
  advanceTrail(trail,{...position,character,z:.48},.08)
  assert.equal(trail.prints[0].foot,foot)
  assert.equal(trail.prints.at(-1).foot,WET_FEET[character])
 }
 assert.equal(shapes.size,CHARACTER_PROFILES.length)
})
