import test,{afterEach} from 'node:test'
import assert from 'node:assert/strict'
import {ALLEY_ORIGINAL_DISTANCE,alleyZ} from '../src/alleyPlacement.js'
import {ALLEY_SHOPS,ALLEY_INTERIORS,ALLEY_APPROACH,onAlleyStreet} from '../src/villageLayout.js'
import {interiorShell} from '../src/alleyInteriorLayout.js'
import {STATION,VEHICLES} from '../src/transportLayout.js'
import {boardTransport,advanceTransport,rideSupport} from '../src/transportMotion.js'
import {resetTransportParking,publishTransport,transportHud} from '../src/transportState.js'
import {transportAudioProfile} from '../src/transportAudioProfile.js'
const world={end:43.1,entranceOpen:true,gateReady:true}
afterEach(resetTransportParking)
test('station to tavern entrance is exactly three times the former distance; raised ceilings seal walls',()=>{
 const inn=ALLEY_SHOPS.find(s=>s.kind==='pub'),distance=Math.hypot(inn.x-STATION.x,inn.z-inn.d/2-STATION.z)
 assert.ok(Math.abs(distance/ALLEY_ORIGINAL_DISTANCE-3)<1e-10)
 assert.ok(ALLEY_APPROACH[1]-ALLEY_APPROACH[0]>=5)
 for(const s of ALLEY_INTERIORS){assert.ok(s.height>({pub:3.8,candy:18})[s.kind]);const shell=interiorShell(s),ceiling=shell.find(p=>p.role==='ceiling');assert.ok(Math.abs(ceiling.p[1]-ceiling.s[1]/2-s.height)<1e-9);for(const wall of shell.filter(p=>p.role==='wall'))assert.ok(wall.p[1]+wall.s[1]/2<=s.height+.001)}
})
test('all three vehicles can leave their bay, brake and turn back at the inn',()=>{
 for(const character of ['fox','rabbit','labrador']){
  resetTransportParking();const p={...STATION.boarding,bodyYaw:0,character};assert.ok(boardTransport(p,world))
  for(let i=0;i<700&&p.ride.phase!=='stopped';i++)advanceTransport(p,{},1/30,world)
  assert.equal(p.ride.phase,'stopped');let topSpeed=0
  const lane=p.x
  assert.equal(p.ride.yaw,Math.PI)
  for(let i=0;i<1600&&p.z<alleyZ(57.3);i++){
   advanceTransport(p,{throttle:1,steer:0},1/30,world)
   assert.equal(p.ride.blocked,false,character+' blocked at '+p.x+','+p.z)
   topSpeed=Math.max(topSpeed,p.ride.speed)
  }
  assert.ok(Math.abs(p.x-lane)<.01&&p.z>=alleyZ(57.3))
  for(let i=0;i<100;i++)advanceTransport(p,{throttle:0,brake:true},1/30,world)
  assert.equal(p.ride.speed,0);assert.notEqual(rideSupport(p.x,p.z,p.ride.yaw,p.ride.kind,world),null)
  assert.ok(topSpeed>VEHICLES[p.ride.kind].speed*.9,character+' can cruise outside pedestrian street')
  // Approach the actual wall, including the collision margin, on each lane.
  for(let i=0;i<100&&!p.ride.blocked;i++)advanceTransport(p,{throttle:1},.05,world)
  const stop=p.z
  assert.ok(p.ride.blocked&&stop<alleyZ(60)&&p.ride.speed===0)
  for(let i=0;i<200&&p.ride.yaw>.07;i++){
   advanceTransport(p,{throttle:0,steer:1},.05,world)
   assert.equal(p.ride.blocked,false,character+' cannot turn at '+stop)
  }
  assert.ok(Math.abs(p.ride.yaw)<.1&&Math.abs(p.yaw+p.ride.yaw)<1e-6)
  for(let i=0;i<45;i++)advanceTransport(p,{throttle:1},.05,world)
  assert.ok(p.z<stop-2&&!p.ride.blocked,character+' can return to the station')
 }
})
test('an oblique stop at the inn leaves space to steer either way',()=>{
 for(const character of ['fox','rabbit','jindo']){
  resetTransportParking()
  const p={...STATION.boarding,bodyYaw:0,character}
  assert.ok(boardTransport(p,world))
  for(let i=0;i<200&&p.ride.phase!=='stopped';i++)advanceTransport(p,{},.05,world)
  const yaw=Math.PI*2/3
  Object.assign(p,{x:-8.6,z:alleyZ(56.8),bodyYaw:yaw,yaw:-yaw})
  Object.assign(p.ride,{x:p.x,z:p.z,yaw,starting:0})
  for(let i=0;i<120&&!p.ride.blocked;i++)advanceTransport(p,{throttle:1},.05,world)
  assert.ok(p.ride.blocked&&p.z>alleyZ(58))
  for(const steer of [-1,1]){
   const stopped={...p,ride:{...p.ride}}
   for(let i=0;i<240&&Math.cos(stopped.ride.yaw)<.95;i++){
    advanceTransport(stopped,{throttle:0,steer},.05,world)
    assert.ok(!stopped.ride.blocked)
   }
   assert.ok(Math.cos(stopped.ride.yaw)>=.95)
   assert.equal(stopped.x,p.x)
   assert.equal(stopped.z,p.z)
  }
 }
})
test('walking street remains slow, drivetrain sound distinguishes the three vehicles and stops on release',()=>{
 assert.equal(onAlleyStreet(-11,65),false);assert.equal(onAlleyStreet(-8,alleyZ(85)),true)
 for(const kind of ['bicycle','motorcycle','skateboard']){const idle=transportAudioProfile({kind,phase:'stopped',speed:0,engine:false});assert.equal(idle.engine+idle.roll+idle.chain,0);const roll=transportAudioProfile({kind,phase:'riding',speed:3,engine:true});assert.ok(roll.roll>0);assert.equal(roll.engine>0,kind==='motorcycle');assert.equal(roll.chain>0,kind==='bicycle');assert.equal(transportAudioProfile({kind,phase:'boarding',speed:3,engine:true}).engine,0)}
})
