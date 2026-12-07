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
 for(const s of ALLEY_INTERIORS){assert.ok(s.height>({pub:3.8,gifts:5,pottery:5.4,candy:18,bakery:5.2})[s.kind]);const shell=interiorShell(s),ceiling=shell.find(p=>p.role==='ceiling');assert.ok(Math.abs(ceiling.p[1]-ceiling.s[1]/2-s.height)<1e-9);for(const wall of shell.filter(p=>p.role==='wall'))assert.ok(wall.p[1]+wall.s[1]/2<=s.height+.001)}
})
test('all three vehicles can leave their bay, travel the long connector and brake before the inn',()=>{
 for(const character of ['fox','rabbit','labrador']){
  resetTransportParking();const p={...STATION.boarding,bodyYaw:0,character};assert.ok(boardTransport(p,world))
  for(let i=0;i<700&&p.ride.phase!=='stopped';i++)advanceTransport(p,{},1/30,world)
  assert.equal(p.ride.phase,'stopped');let topSpeed=0
  for(const [x,z] of [[p.x,28.7],[-11.1,28.7],[-11.1,38],[-11.1,alleyZ(56)]]){
   let frames=0;while(Math.hypot(x-p.x,z-p.z)>.6&&frames++<2200){const d=Math.hypot(x-p.x,z-p.z);advanceTransport(p,{x:(x-p.x)/d,z:(z-p.z)/d},1/30,world);assert.equal(p.ride.blocked,false,character+' blocked at '+p.x+','+p.z);topSpeed=Math.max(topSpeed,p.ride.speed)}
   assert.ok(frames<2200,character+' reaches '+x+','+z)
   for(let i=0;i<100;i++)advanceTransport(p,{},1/30,world)
   assert.equal(p.ride.speed,0);assert.notEqual(rideSupport(p.x,p.z,p.ride.yaw,p.ride.kind,world),null)
  }
  assert.ok(topSpeed>VEHICLES[p.ride.kind].speed*.9,character+' can cruise outside pedestrian street')
 }
})
test('walking street remains slow, drivetrain sound distinguishes the three vehicles and stops on release',()=>{
 assert.equal(onAlleyStreet(-11,65),false);assert.equal(onAlleyStreet(-8,alleyZ(85)),true)
 for(const kind of ['bicycle','motorcycle','skateboard']){const idle=transportAudioProfile({kind,phase:'stopped',speed:0,engine:false});assert.equal(idle.engine+idle.roll+idle.chain,0);const roll=transportAudioProfile({kind,phase:'riding',speed:3,engine:true});assert.ok(roll.roll>0);assert.equal(roll.engine>0,kind==='motorcycle');assert.equal(roll.chain>0,kind==='bicycle');assert.equal(transportAudioProfile({kind,phase:'boarding',speed:3,engine:true}).engine,0)}
})
