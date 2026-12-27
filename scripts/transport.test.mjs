import {alleyZ} from '../src/alleyPlacement.js'
import test,{afterEach} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {boardTransport,dismountTransport,advanceTransport,transportAction,rideHeight,rideSupport,outdoorRidePoint} from '../src/transportMotion.js'
import {STATION,STATION_SOLIDS,VEHICLES,transportFor,PARKED,BOARDING_RECT,nearStation,onStationGround} from '../src/transportLayout.js'
import {meadowHeight} from '../src/meadowLayout.js'
import {publishTransport,resetTransportParking,parkedTransport,transportHud} from '../src/transportState.js'
import {CHARACTER_PROFILES} from '../src/avatarCharacters.js'
import {walkHeight,FURNITURE} from '../src/navigation.js'
import {interactionAt} from '../src/interactions.js'
import {ROOM_SPOTS} from '../src/layout.js'
import {floors} from '../src/worldMapLayout.js'
import {avatarActionState} from '../src/avatarActionState.js'
import {GARDEN_TREES,GARDEN_ROCKS} from '../src/gardenLayout.js'
import {stationWalk,pathGeometry} from '../src/between/gardenPath.js'
import {BASEMENT_HEIGHT} from '../src/basementLayout.js'
import {cafeX,cafeZ} from '../src/cafeExpansion.js'
const world={end:43.1,entranceOpen:true,gateReady:true}
const player=(character='rabbit',x=0,z=30,yaw=Math.PI)=>({character,x,z,level:rideHeight(x,z,world),bodyYaw:yaw})
const tick=(p,input={},count=1)=>{for(let i=0;i<count;i++)advanceTransport(p,input,1/60,world)}
const mount=character=>{resetTransportParking();const p={...STATION.boarding,bodyYaw:0,character};assert.ok(boardTransport(p,world));for(let i=0;i<700&&!['stopped','hovering'].includes(p.ride?.phase);i++)tick(p);assert.ok(['stopped','hovering'].includes(p.ride?.phase),character+' completes approach/boarding');return p}
const rider=(character='rabbit',x=0,z=30,yaw=Math.PI)=>{const p=mount(character);Object.assign(p,player(character,x,z,yaw));Object.assign(p.ride,{x,z,ground:p.level,yaw,starting:0});publishTransport(transportHud(p));return p}
afterEach(resetTransportParking)

test('eight profiles approach their own vehicle before mounting; ghost rises without a vehicle',()=>{
 for(const c of CHARACTER_PROFILES){const p=mount(c.id);assert.equal(p.ride.kind,transportFor(c.id));if(p.ride.kind!=='hover')assert.equal(interactionAt(p,{world}).type,'transport');assert.ok(dismountTransport(p,world));tick(p,{},160);assert.equal(p.ride,null,c.id)}
 assert.deepEqual(ROOM_SPOTS.station.slice(0,3),[STATION.boarding.x,STATION.boarding.z,0]);assert.ok(floors()[0].rooms.some(r=>r.id==='station'))
})
test('ground vehicles board only at their parking point; ghost can fly on supported indoor and outdoor floors',()=>{
 for(const character of ['fox','rabbit','labrador']){for(const [x,z] of [[0,30],[-8,85],[30,-24]])assert.equal(boardTransport(player(character,x,z),world),false);assert.equal(boardTransport({...STATION.boarding,level:7.2,character},world),false)}
 for(const [x,z] of [[0,30],[0,0]]){const p={character:'ghost',x,z,level:0};assert.ok(boardTransport(p,world));assert.equal(p.ride.phase,'rising')}
 assert.equal(boardTransport({...STATION.boarding,level:7.2,character:'ghost'},world),false)
})
test('approach and mount are continuous, modal pauses do not skip their animation, acceleration waits',()=>{
 resetTransportParking();const p={...STATION.boarding,character:'fox',bodyYaw:0};assert.ok(boardTransport(p,world));let previous={...p},seen=false
 for(let i=0;i<500&&p.ride.phase!=='stopped';i++){const phase=p.ride.phase;advanceTransport(p,{throttle:1},1/60,world);assert.ok(Math.hypot(p.x-previous.x,p.z-previous.z)<.055);assert.equal(p.ride.speed,0);previous={...p};if(phase==='boarding'&&!seen){const elapsed=p.ride.elapsed;for(let j=0;j<200;j++)advanceTransport(p,{throttle:1},1/60,world,true);assert.equal(p.ride.elapsed,elapsed);seen=true}}
 assert.ok(seen);assert.equal(p.ride.phase,'stopped')
})
test('low frame rates still consume the final millimetre of each boarding waypoint',()=>{
 for(const character of ['fox','rabbit','jindo']){
  resetTransportParking()
  const p={...STATION.boarding,character,bodyYaw:0}
  assert.ok(boardTransport(p,world))
  for(let i=0;i<160&&p.ride.phase!=='stopped';i++)advanceTransport(p,{throttle:0},.1,world)
  assert.equal(p.ride.phase,'stopped',character)
  assert.equal(p.ride.yaw,Math.PI)
 }
})
test('each ground vehicle clears its parking bay through the open apron',()=>{
 for(const character of ['fox','rabbit','labrador']){const p=mount(character),z=p.z;tick(p,{throttle:1},90);assert.ok(p.z>z+.6,character);assert.equal(rideSupport(p.x,p.z,p.ride.yaw,p.ride.kind,world,p.level),p.level)}
})

test('every vehicle leaves the station and joins the meadow without hitting garden furniture',()=>{
 for(const character of ['fox','rabbit','labrador']){
  const p=mount(character)
  for(const [x,z] of [[p.x,37.5],[0,37.5],[0,43]]){
   let frames=0
   while(Math.hypot(x-p.x,z-p.z)>.55&&frames++<1200){
    const d=Math.hypot(x-p.x,z-p.z)
    advanceTransport(p,{x:(x-p.x)/d,z:(z-p.z)/d},1/60,world)
    assert.equal(p.ride.blocked,false,`${character} blocked at ${p.x},${p.z}`)
   }
   assert.ok(frames<1200,`${character} reaches ${x},${z}`)
   tick(p,{},100)
  }
 }
})

test('bicycle holds a set speed and stops with Space, a brake, an overlay or a dismount',()=>{
 const p=mount('fox')
 tick(p,{throttle:1},20)
 const selected=p.ride.targetSpeed
 tick(p,{throttle:0},90)
 assert.ok(selected>1&&Math.abs(p.ride.speed-selected)<1e-6)
 assert.equal(transportHud(p).speedMps,transportHud(p).targetSpeed)
 tick(p,{throttle:0,brake:true},5)
 assert.ok(p.ride.targetSpeed<selected&&p.ride.targetSpeed>0)
 transportAction(p,{type:'speed',value:99})
 assert.equal(p.ride.targetSpeed,VEHICLES.bicycle.speed)
 transportAction(p,'brake')
 tick(p,{throttle:1},4)
 assert.equal(p.ride.speed,0)
 tick(p,{throttle:0})
 tick(p,{throttle:1},15)
 advanceTransport(p,{throttle:1},1/30,world,true)
 tick(p,{throttle:0},90)
 assert.equal(p.ride.speed,0)
 assert.equal(p.ride.targetSpeed,0)
 tick(p,{throttle:0,steer:1},5)
 assert.ok(p.ride.yaw<Math.PI)
 assert.ok(Math.abs(p.yaw+p.ride.yaw)<1e-6)
})

test('expanded platform is level, clear of meadow grass and aligned with its Blender base',()=>{
 const station=scene.getObjectByName('station'),base=station.getObjectByName('Flush_paving_base')||station.getObjectByName('Flush paving base')
 assert.ok(base)
 station.traverse(o=>assert.doesNotMatch(o.name,/Back.rail|Shelf.for.helmets|Spare.helmet/))
 const bounds=new Box3().setFromObject(base,true)
 assert.ok(Math.abs(bounds.min.z+STATION.depth/2)<.001&&Math.abs(bounds.max.z-STATION.depth/2)<.001)
 assert.ok(Math.abs(bounds.max.y)<.001)
 for(let x=STATION.rect[0];x<=STATION.rect[1];x+=.35)for(let z=32;z<=STATION.rect[3];z+=.15){assert.equal(meadowHeight(x,z),0);assert.ok(onStationGround(x,z,.4))}
})

test('the station foot approach reaches the entry axis without a furniture collision',()=>{
 const paving=pathGeometry(stationWalk,false)
 paving.computeBoundingBox()
 assert.ok(Math.abs(paving.boundingBox.max.z-STATION.rect[2])<1e-5,'footpath stops at the platform seam')
 for(const {x,z,a,r} of stationWalk){
  for(const offset of [-r*.6,0,r*.6])assert.equal(walkHeight(x+Math.cos(a)*offset,z-Math.sin(a)*offset,0,world),0)
 }
 paving.dispose()
 // Largest summer canopy envelope: side lobes extend 0.65 + 1.6m in X,
 // and 0.35 + 1.5m in Z. Keep the roof clear in every season.
 for(const [x,z] of GARDEN_TREES)assert.ok(x+2.25<STATION.x-3.4||x-2.25>STATION.x+3.4||z+1.85<STATION.z+STATION.parkingZ-1.55||z-1.85>STATION.z+STATION.parkingZ+1.65)
 for(const rock of GARDEN_ROCKS)assert.equal(onStationGround(rock.x,rock.z,.6),false)
 for(let x=STATION.boarding.x;x<=0;x+=.1)assert.equal(walkHeight(x,STATION.boarding.z,0,world),0,`x=${x}`)
 for(let z=12.8;z<=28;z+=.1)assert.equal(walkHeight(0,z,0,world),0,`entry z=${z}`)
 for(const a of STATION_SOLIDS)for(const b of FURNITURE){
  if(b.id?.startsWith('station-')||b.id?.startsWith('parked-')||b.floor!==0)continue
  assert.ok(a.rect[1]<=b.rect[0]||a.rect[0]>=b.rect[1]||a.rect[3]<=b.rect[2]||a.rect[2]>=b.rect[3],`${a.id} overlaps ${b.id}`)
 }
})
test('keyboard and touch direction vectors move every vehicle across garden and meadow slopes',()=>{
 for(const character of ['fox','rabbit','labrador']){
  const p=rider(character)
  for(let i=0;i<600;i++)advanceTransport(p,{x:0,z:1},1/60,world)
  assert.ok(p.z>50,`${character}: ${p.z}`)
  assert.ok(p.level>0)
  assert.ok(p.ride.distance>20)
  assert.ok(p.ride.speed<=VEHICLES[p.ride.kind].speed+.0001)
  assert.equal(rideSupport(p.x,p.z,p.ride.yaw,p.ride.kind,world,p.level),p.level)
 }
})
test('release decelerates and the brake latch holds until a held touch direction is released',()=>{
 const p=rider()
 for(let i=0;i<90;i++)advanceTransport(p,{x:0,z:1},1/60,world)
 const z=p.z;for(let i=0;i<100;i++)advanceTransport(p,{x:0,z:0},1/60,world)
 assert.equal(p.ride.speed,0);assert.ok(p.z-z<2)
 p.ride.braking=true;p.ride.speed=0
 for(let i=0;i<60;i++)advanceTransport(p,{x:0,z:1},1/60,world)
 assert.equal(p.ride.speed,0)
 advanceTransport(p,{x:0,z:0},1/60,world)
 advanceTransport(p,{x:0,z:1},1/60,world);assert.ok(p.ride.speed>0)
})
test('a complete vehicle stops before the entrance, parked vehicles and narrow obstacles',()=>{
 for(const character of ['fox','rabbit','labrador']){
  const p=rider(character,0,19,0)
  for(let i=0;i<600;i++)advanceTransport(p,{x:0,z:-1},1/60,world)
  assert.ok(p.z>13,character);assert.equal(p.ride.speed,0)
  assert.equal(rideSupport(PARKED[p.ride.kind==='motorcycle'?0:1].x,PARKED[p.ride.kind==='motorcycle'?0:1].z,0,p.ride.kind,world),null)
 }
 const blocker={id:'transport-test-pole',floor:0,rect:[-.04,.04,27.96,28.04]};FURNITURE.push(blocker)
 try{assert.equal(rideSupport(0,28,0,'motorcycle',world),null)}finally{FURNITURE.splice(FURNITURE.indexOf(blocker),1)}
})
test('long frames cannot tunnel through a barrier',()=>{
 const p=rider('rabbit',0,14,0);p.ride.speed=100
 advanceTransport(p,{x:0,z:-1},20,world)
 assert.ok(p.z>13);assert.equal(p.ride.speed,0)
})
test('mounted parking visibility and collision agree; returning restores the parked vehicle',()=>{
 const p=PARKED[0];assert.equal(walkHeight(p.x,p.z,0,world),null)
 publishTransport({riding:true,kind:p.kind,phase:'stopped'})
 assert.equal(walkHeight(p.x,p.z,0,world),0)
 publishTransport({riding:false});assert.equal(walkHeight(p.x,p.z,0,world),null)
})
test('dismount leaves the actual vehicle in the world and allows reboarding',()=>{
 const p=rider('fox',0,30,0);tick(p,{throttle:1},45);const before={x:p.x,z:p.z};assert.ok(dismountTransport(p,world));assert.equal(p.ride.phase,'riding');tick(p,{},200);assert.equal(p.ride,null);const parked=parkedTransport('bicycle');assert.ok(Math.hypot(parked.x-before.x,parked.z-before.z)<2);assert.equal(walkHeight(parked.x,parked.z,0,world),null);assert.equal(walkHeight(p.x,p.z,p.level,world),0);assert.ok(boardTransport(p,world));tick(p,{},250);assert.equal(p.ride.phase,'stopped')
})

test('no riding inside buildings, on stairs, in water, or on a higher floor',()=>{
 for(const [x,z] of [[0,0],[0,10],[10,-15.9],[cafeX(-20),cafeZ(22)],[-9,alleyZ(65)],[-25,1],[22,8]])assert.equal(outdoorRidePoint(x,z,world),false,`${x}/${z}`)
 const p=player('ghost',0,25);p.level=7.2;assert.equal(boardTransport(p,world),false)
 assert.equal(boardTransport({...player(),seated:{}},world),false)
 assert.equal(boardTransport({...player(),ladder:{}},world),false)
})
test('east meadow, alley and lower outdoor garden are supported, but shops and pool are not',()=>{
 for(const [x,z,level] of [[30,-24,0],[-8,85,0],[16,23,BASEMENT_HEIGHT]]){
  const p=rider('ghost',x,z);p.level=level;assert.notEqual(rideSupport(x,z,0,'hover',world,level),null,`${x}/${z}`);assert.ok(dismountTransport(p,world))
 }
 assert.equal(rideHeight(22.1,8.6,world,BASEMENT_HEIGHT),null)
})
test('carried books and drinks yield hands to the handlebar and recover after dismount',()=>{
 for(const kind of Object.keys(VEHICLES))assert.equal(avatarActionState({transport:kind}).carry,false)
 assert.equal(avatarActionState({amount:0}).carry,true)
})

const bytes=readFileSync('public/models/library_transport.glb')
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
test('actual Blender vehicles fit their collision envelopes and rest on the ground',()=>{
 for(const kind of ['bicycle','motorcycle','skateboard']){
  const model=scene.getObjectByName(kind);assert.ok(model)
  const b=new Box3().setFromObject(model),size=b.getSize(new Vector3()),v=VEHICLES[kind]
  assert.ok(size.x<=v.width&&size.z<=v.length,`${kind}: ${size.toArray()}`)
  assert.ok(Math.abs(b.min.y)<.005,`${kind}: minY ${b.min.y}`)
 }
 const b=new Box3().setFromObject(scene.getObjectByName('station'))
 assert.ok(b.max.y>2.8&&b.min.y>=-.121)
})
test('wheel pivots preserve the axle centre and tire radius while rotating',()=>{
 let count=0
 scene.updateMatrixWorld(true)
 scene.traverse(o=>{if(!o.userData.wheelRadius)return
  count++;const before=new Box3().setFromObject(o,true),q=o.quaternion.clone(),centre=before.getCenter(new Vector3())
  o.rotateX(1.2);o.updateMatrixWorld(true);const after=new Box3().setFromObject(o,true)
  assert.ok(after.getCenter(new Vector3()).distanceTo(centre)<.005)
  assert.ok(Math.abs(after.getSize(new Vector3()).z-before.getSize(new Vector3()).z)<.01)
  o.quaternion.copy(q)
 });assert.equal(count,8)
})
