import {alleyZ} from '../src/alleyPlacement.js'
import test,{afterEach} from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,Group,Mesh,MeshBasicMaterial,DoubleSide,Texture,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import {boardTransport,advanceTransport,dismountTransport,transportAction} from '../src/transportMotion.js'
import {resetTransportParking,transportHud,publishTransport} from '../src/transportState.js'
import {flightGround} from '../src/ghostFlight.js'
import {createFlightCollision} from '../src/flightCollision.js'
import {STATION,VEHICLES} from '../src/transportLayout.js'
import {createTransportFoot,disposeTransportFoot,poseTransportFeet,transportAnchor,transportCamera} from '../src/transportPose.js'
import {prepareFoxAvatar,animateFoxAvatar,disposeFoxAvatar} from '../src/foxAvatarMotion.js'
import {prepareLabrador,animateLabrador,disposeLabrador} from '../src/labradorMotion.js'
import {createCinemaArm,poseCinemaArm,disposeCinemaArm} from '../src/cinemaArmRig.js'
import {avatarHandNodes} from '../src/avatarHandPose.js'
import {characterProfile,isFoxFamily} from '../src/avatarCharacters.js'

const world={end:43.1,entranceOpen:true,gateReady:true}
const tick=(p,input={},count=1,w=world)=>{for(let i=0;i<count;i++)advanceTransport(p,input,1/60,w)}
function mount(character){resetTransportParking();const p={...STATION.boarding,character,bodyYaw:0};assert.ok(boardTransport(p,world));tick(p,{},500);return p}
afterEach(resetTransportParking)

test('motorcycle engine, headlight override and night auto-light have independent state',()=>{
 const p=mount('rabbit');assert.ok(p.ride.engine);transportAction(p,'engine');tick(p,{throttle:1},30);assert.equal(p.ride.speed,0)
 transportAction(p,'engine');tick(p,{throttle:1},10);assert.equal(p.ride.speed,0,'start delay')
 tick(p,{},45,{...world,time:'evening'});assert.ok(p.ride.light)
 transportAction(p,'light');tick(p,{},1,{...world,time:'evening'});assert.equal(p.ride.light,false);assert.equal(p.ride.autoLight,false)
 transportAction(p,'autoLight');tick(p,{},1,{...world,time:'evening'});assert.ok(p.ride.light)
 tick(p,{throttle:1},15);assert.ok(p.ride.speed>0);assert.equal(transportAction(p,'engine'),false)
})
test('boost is bounded and alley speed remains capped even while boosting',()=>{
 const p=mount('rabbit');Object.assign(p,{x:-8,z:alleyZ(85),level:0});Object.assign(p.ride,{x:-8,z:alleyZ(85),ground:0,starting:0,yaw:Math.PI});publishTransport(transportHud(p))
 for(let i=0;i<400;i++){tick(p,{throttle:1,boost:true});assert.ok(p.ride.speed<=2.1+1e-9);assert.ok(p.ride.boostEnergy>=0&&p.ride.boostEnergy<=1)}
})
test('board jump keeps a shared height, returns to the deck, and waits to dismount',()=>{
 const p=mount('labrador');assert.ok(transportAction(p,'jump'));assert.equal(transportAction(p,'jump'),false)
 tick(p,{},19);assert.ok(p.ride.jump.height>.29);dismountTransport(p,world);tick(p,{},10);assert.notEqual(p.ride.phase,'dismounting')
 tick(p,{},200);assert.equal(p.ride,null)
})
test('ghost rises, hovers, coasts, respects supported world bounds and lands',()=>{
 const p={character:'ghost',x:0,z:30,level:0,bodyYaw:0};assert.ok(boardTransport(p,world));tick(p,{},50);assert.equal(p.ride.phase,'hovering');assert.ok(p.level>.5)
 tick(p,{x:1,z:0},20);const x=p.x;tick(p,{},1);assert.ok(p.x>x,'gentle inertia instead of instant stop')
 tick(p,{},100);assert.equal(p.ride.speed,0);dismountTransport(p,world);tick(p,{},160);assert.equal(p.ride,null);assert.equal(p.level,0)
 assert.equal(flightGround(500,500,0,world),null);assert.equal(flightGround(0,30,7.2,world),null)
})
test('ghost collision volume blocks furniture, walls and ceiling without preventing floor landing',()=>{
 const scene=new Group(),material=new MeshBasicMaterial({side:DoubleSide}),add=(size,pos)=>{const m=new Mesh(new BoxGeometry(...size),material);m.position.set(...pos);scene.add(m);return m}
 add([10,.1,10],[0,-.05,0]);add([.1,3,5],[1.2,1.5,0]);add([5,.1,5],[0,2.2,0]);add([.3,.2,.3],[-1,1.5,0])
 const c=createFlightCollision(scene);c.refresh(1)
 assert.ok(c.clear({x:0,z:0,level:.01},{x:0,z:0,level:0}),'can land flush with floor')
 assert.equal(c.clear({x:.7,z:0,level:.2},{x:.9,z:0,level:.2}),false)
 assert.equal(c.clear({x:0,z:0,level:.4},{x:0,z:0,level:.7}),false)
 assert.equal(c.clear({x:-1,z:0,level:0},{x:-1,z:0,level:.2}),false,'hanging lamp')
 const p={character:'ghost',x:0,z:30,level:0};boardTransport(p,world);tick(p,{},50);const before=p.level;advanceTransport(p,{vertical:1},.05,{...world,flightClear:()=>false});assert.equal(p.level,before)
 scene.traverse(o=>o.geometry?.dispose());material.dispose()
})
test('camera presets preserve wider bike view and lower, closer board view',()=>{
 assert.ok(transportCamera('motorcycle').distance>transportCamera('bicycle').distance)
 assert.ok(transportCamera('bicycle').distance>transportCamera('skateboard').distance)
 assert.ok(transportCamera('skateboard').elevation<transportCamera('bicycle').elevation)
 assert.ok(transportCamera('motorcycle',6).distance>transportCamera('motorcycle',0).distance)
})

const loader=new GLTFLoader().register(()=>({name:'test-texture',loadTexture:()=>Promise.resolve(new Texture())}))
for(const [character,kind] of [['fox','bicycle'],['rabbit','motorcycle'],['labrador','skateboard'],['jindo','skateboard']])test(`${character}: actual limbs retain attachment and length during transport poses`,async()=>{
 const bytes=readFileSync('public/'+characterProfile(character).model),{scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
 for(const rest of [false,true]){
  const fox=isFoxFamily(character),model=fox?prepareFoxAvatar(scene,character):prepareLabrador(scene,character),v=VEHICLES[kind],root=new Group();root.rotation.y=Math.PI;root.position.y=(rest?0:v.lift)+.025;root.add(model.copy)
  for(let i=0;i<90;i++)fox?animateFoxAvatar(model,0,1/60,false,{amount:v.seat}):animateLabrador(model,0,1/60,false,false,v.seat)
  root.updateMatrixWorld(true)
  const r={kind,x:0,z:0,ground:0,yaw:0,mount:1,speed:rest?0:2,phase:rest?'stopped':'riding',distance:0}
  for(const [side,node] of Object.entries(avatarHandNodes(model.copy,character))){const rig=createCinemaArm(node,character),original=node.position.clone()
   for(const steer of [-.6,0,.6]){r.steer=steer;const target=kind==='skateboard'?new Vector3(side==='left'?-.45:.45,.63,-.14):new Vector3(...transportAnchor(r,'grip',side==='left'?-1:1));poseCinemaArm(rig,target,1,true)
    assert.ok(node.position.equals(original));assert.ok(Math.abs(rig.upper.length()+rig.lower.length()-rig.length*.82)<1e-8)
    if(kind!=='skateboard')assert.ok(rig.reached.distanceTo(target)<.03,`${rest}/${steer}: ${rig.reached.distanceTo(target)}`)
   }disposeCinemaArm(rig)
  }
  const feet=(fox?['Boot_L','Boot_R']:['LabradorLegL','LabradorLegR']).map(name=>createTransportFoot(model.copy.getObjectByName(name)))
  for(const distance of [0,.5,1,1.5]){r.distance=distance;poseTransportFeet(feet,r)
   for(const rig of feet){assert.ok(Math.abs(rig.upper.length()+rig.lower.length()-rig.length*.82)<1e-8);let fixed=0
    for(const part of rig.parts)for(let i=0;i<part.points.length;i++){const original=part.points[i],u=original.clone().sub(rig.shoulder).dot(rig.axis)/rig.length;if(u>.18)continue;const actual=new Vector3().fromBufferAttribute(part.geometry.attributes.position,i).applyMatrix4(part.toArm);assert.ok(actual.distanceTo(original)<1e-5);fixed++}assert.ok(fixed>0)
   }
  }feet.forEach(disposeTransportFoot);fox?disposeFoxAvatar(model):disposeLabrador(model)
 }
})
