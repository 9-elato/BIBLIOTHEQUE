import test,{afterEach} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {boardTransport,dismountTransport,advanceTransport,rideHeight,rideSupport,outdoorRidePoint} from '../src/transportMotion.js'
import {STATION,STATION_SOLIDS,VEHICLES,transportFor,PARKED} from '../src/transportLayout.js'
import {publishTransport} from '../src/transportState.js'
import {CHARACTER_PROFILES} from '../src/avatarCharacters.js'
import {walkHeight,FURNITURE} from '../src/navigation.js'
import {interactionAt} from '../src/interactions.js'
import {ROOM_SPOTS} from '../src/layout.js'
import {floors} from '../src/worldMapLayout.js'
import {avatarActionState} from '../src/avatarActionState.js'
import {GARDEN_TREES} from '../src/gardenLayout.js'
import {BASEMENT_HEIGHT} from '../src/basementLayout.js'
import {cafeX,cafeZ} from '../src/cafeExpansion.js'
const world={end:43.1,entranceOpen:true,gateReady:true}
const player=(character='rabbit',x=0,z=30,yaw=Math.PI)=>({character,x,z,level:rideHeight(x,z,world),bodyYaw:yaw})
const rider=(character='rabbit',x=0,z=30,yaw=Math.PI)=>{const p={...STATION.boarding,bodyYaw:Math.PI,character};assert.ok(boardTransport(p,world));Object.assign(p,player(character,x,z,yaw));p.ride.yaw=yaw;return p}
afterEach(()=>publishTransport({riding:false,available:false,message:''}))

test('all eight characters have a matching vehicle and can board at the mapped station',()=>{
 for(const c of CHARACTER_PROFILES){
  const p={...STATION.boarding,bodyYaw:Math.PI,character:c.id}
  assert.equal(boardTransport(p,world),true,c.id)
  assert.equal(p.ride.kind,transportFor(c.id))
  assert.equal(interactionAt(p,{world}).type,'transport')
  assert.equal(dismountTransport(p,world),true)
  assert.equal(p.ride,null)
 }
 assert.deepEqual(ROOM_SPOTS.station.slice(0,3),[-6,27.7,0])
 assert.ok(floors()[0].rooms.some(r=>r.id==='station'))
})
test('boarding is restricted to the station, including a matching ground level',()=>{
 for(const character of ['fox','rabbit','labrador','ghost']){for(const [x,z] of [[0,30],[-8,85],[30,-24]])assert.equal(boardTransport(player(character,x,z),world),false);assert.equal(boardTransport({...STATION.boarding,level:7.2,character},world),false)}
})

test('the station foot approach reaches the entry axis without a furniture collision',()=>{
 // Largest summer canopy envelope: side lobes extend 0.65 + 1.6m in X,
 // and 0.35 + 1.5m in Z. Keep the roof clear in every season.
 for(const [x,z] of GARDEN_TREES)assert.ok(x+2.25<STATION.x-3.4||x-2.25>STATION.x+3.4||z+1.85<STATION.z-1.55||z-1.85>STATION.z+1.65)
 for(let x=-6;x<=0;x+=.1)assert.equal(walkHeight(x,27.7,0,world),0,`x=${x}`)
 for(let z=12.8;z<=28;z+=.1)assert.equal(walkHeight(0,z,0,world),0,`entry z=${z}`)
 for(const a of STATION_SOLIDS)for(const b of FURNITURE){
  if(b.id?.startsWith('station-')||b.id?.startsWith('parked-')||b.floor!==0)continue
  assert.ok(a.rect[1]<=b.rect[0]||a.rect[0]>=b.rect[1]||a.rect[3]<=b.rect[2]||a.rect[2]>=b.rect[3],`${a.id} overlaps ${b.id}`)
 }
})
test('keyboard and touch direction vectors move every vehicle across garden and meadow slopes',()=>{
 for(const character of ['fox','rabbit','labrador','ghost']){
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
 for(const character of ['fox','rabbit','labrador','ghost']){
  const p=rider(character,0,19,0)
  for(let i=0;i<600;i++)advanceTransport(p,{x:0,z:-1},1/60,world)
  assert.ok(p.z>13,character);assert.equal(p.ride.speed,0)
  assert.equal(rideSupport(-6,30.5,0,p.ride.kind,world),null)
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
 publishTransport({riding:true,kind:p.kind})
 assert.equal(walkHeight(p.x,p.z,0,world),0)
 publishTransport({riding:false});assert.equal(walkHeight(p.x,p.z,0,world),null)
})
test('dismount in an empty parking bay clears the returning vehicle without crossing its neighbours',()=>{
 publishTransport({riding:true,kind:'bicycle'})
 const p={...player('fox',-8,30.5),ride:{kind:'bicycle',speed:0}}
 assert.ok(dismountTransport(p,world))
 publishTransport({riding:false})
 assert.equal(walkHeight(p.x,p.z,p.level,world),0)
 assert.ok(p.z<29.2)
})
test('no riding inside buildings, on stairs, in water, or on a higher floor',()=>{
 for(const [x,z] of [[0,0],[0,10],[10,-15.9],[cafeX(-20),cafeZ(22)],[-9,65],[-25,1],[22,8]])assert.equal(outdoorRidePoint(x,z,world),false,`${x}/${z}`)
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
 });assert.equal(count,4)
})
