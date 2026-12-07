import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Mesh,BoxGeometry,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {CAMERA_KEY,CAMERA_DEFAULTS,readCameraPreferences} from '../src/cameraPreferences.js'
import {visibleRaycastMeshes} from '../src/visibleRaycast.js'
import {sampleResolution} from '../src/adaptiveResolution.js'
import {FACTORY_STATIONS} from '../src/candyFactoryLayout.js'
import {ALLEY_INTERIORS,shopPoint,nearbyCandyStation} from '../src/villageLayout.js'
import {walkHeight} from '../src/navigation.js'
import {candyFactoryAccess} from '../src/candyFactoryState.js'
import {TAVERN_SEQUENCE,TAVERN_HINT,tavernWorld} from '../src/tavernLayout.js'
import {pressTavernBrick,tavernMotion,tavernActionAt,resetTavern} from '../src/tavernState.js'
import {findClickPathAsync} from '../src/clickNavigation.js'
import {cafeX,cafeZ} from '../src/cafeExpansion.js'

test('existing camera sensitivity survives migration while automatic view changes turn off',()=>{
 const values=new Map([['mll-camera-v1',JSON.stringify({mouseSensitivity:1.7,distance:8,autoFollow:true,autoDistance:true,autoLifestyle:true})]])
 const storage={getItem:k=>values.get(k)};const next=readCameraPreferences(storage)
 assert.equal(next.mouseSensitivity,1.7);assert.equal(next.distance,8)
 for(const key of ['autoFollow','autoDistance','autoLifestyle','shake']){assert.equal(next[key],false);assert.equal(CAMERA_DEFAULTS[key],false)}
 values.set(CAMERA_KEY,JSON.stringify({...next,autoFollow:true}));assert.equal(readCameraPreferences(storage).autoFollow,true,'explicit opt-in persists')
})
test('hidden batched originals and player meshes never enter click raycasts; visible glass still does',()=>{
 const scene=new Scene(),hidden=new Group();hidden.visible=false;scene.add(hidden)
 const geometry=new BoxGeometry(),material=new MeshBasicMaterial();let calls=0
 for(let i=0;i<500;i++){const mesh=new Mesh(geometry,material);mesh.raycast=()=>calls++;hidden.add(mesh)}
 const player=new Group();player.userData.player=true;player.add(new Mesh(geometry,material));scene.add(player)
 const grass=new Mesh(geometry,material);grass.userData.noCameraCollision=true;grass.raycast=()=>calls++;scene.add(grass)
 const glass=new Mesh(geometry,new MeshBasicMaterial({transparent:true,opacity:.1}));scene.add(glass)
 const targets=visibleRaycastMeshes(scene);assert.deepEqual(targets,[glass])
 new Raycaster(new Vector3(0,0,5),new Vector3(0,0,-1)).intersectObjects(targets,false);assert.equal(calls,0)
 const sign=new Group();sign.userData.noCameraCollision=true;sign.__r3f={handlers:{onClick(){}}};const face=new Mesh(geometry,material);sign.add(face);scene.add(sign);assert.ok(visibleRaycastMeshes(scene).includes(face),'interactive decoration still intercepts taps')
 geometry.dispose();material.dispose();glass.material.dispose()
})
test('very slow frames still reduce resolution, while paused demand frames cannot degrade it',()=>{
 const s={elapsed:0,frames:0,fastWindows:0,dpr:1}
 for(let i=0;i<4;i++)s.dpr=sampleResolution(s,.4,1)
 assert.ok(s.dpr<1,'2.5 FPS must not be excluded from adaptation')
 const before=s.dpr;for(let i=0;i<10;i++)s.dpr=sampleResolution(s,.5,1,false)
 assert.equal(s.dpr,before)
 for(let i=0;i<50;i++)s.dpr=sampleResolution(s,.5,1)
 assert.ok(s.dpr>=.65)
})
test('factory stations leave a 1.8 metre standing area clear, with welcome removed from E',()=>{
 const room=ALLEY_INTERIORS.find(s=>s.kind==='candy'),world={end:45,gateReady:true,entranceOpen:true},old=candyFactoryAccess.secret
 try{candyFactoryAccess.secret=true
  for(const station of FACTORY_STATIONS)for(let i=0;i<16;i++){
   const [x,z]=shopPoint(room,station.x+.9*Math.cos(i*Math.PI/8),station.z+.9*Math.sin(i*Math.PI/8))
   assert.notEqual(walkHeight(x,z,0,world),null,station.id+' standing clearance')
  }
  const [x,z]=shopPoint(room,3.8,28);assert.equal(nearbyCandyStation({x,z,level:0}),null)
 }finally{candyFactoryAccess.secret=old}
})
test('the requested spell opens the gate without a progress interaction popup',()=>{
 resetTavern()
 try{
  assert.equal(TAVERN_HINT,'이 멍청하고, 살찐 쥐를 노랗게 바꾸어라')
  assert.deepEqual(TAVERN_SEQUENCE,['sunshine','daisies','butter-mellow','turn-yellow'])
  TAVERN_SEQUENCE.forEach(pressTavernBrick);assert.equal(tavernMotion.phase,'opening')
  assert.equal(tavernActionAt({...tavernWorld(0,-8),level:0}),null)
 }finally{resetTavern()}
})
test('a long click path yields to the browser and respects cancellation',async()=>{
 let active=true,yielded=false
 const timer=setTimeout(()=>{yielded=true;active=false},0)
 try{const path=await findClickPathAsync({x:cafeX(-11),z:cafeZ(22.25),level:0},{x:cafeX(-20.8),z:cafeZ(24),level:0},{end:45,gateReady:true,entranceOpen:true},()=>active);assert.equal(yielded,true);assert.equal(path,null)}finally{clearTimeout(timer)}
})
