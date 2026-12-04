import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Group,Vector3,Raycaster,Mesh,BoxGeometry,MeshBasicMaterial} from 'three'
import {BOOKBAR_RUG,BOOKBAR_ROOM,BOOK_BAR,bookBarFloorLift,READING_SOFA_SEATS} from '../src/readingLoungeLayout.js'
import {GALLERY_FLOORS} from '../src/floorSurfaces.js'
import {READING_CLEAR_HEIGHT} from '../src/upperArchitecture.js'
import {movePlayer,walkHeight} from '../src/navigation.js'
import {findClickPath} from '../src/clickNavigation.js'
import {interactionAt} from '../src/interactions.js'
import {SEATS,startSitting,advanceSeating,startStanding} from '../src/seating.js'
import {GAME_SPOTS} from '../src/miniGames.js'
import {setInteractionWorld,canReachEvent} from '../src/interactionReach.js'
const world={end:45,gateReady:true,entranceOpen:true}
const bytes=readFileSync(new URL('../public/models/bookbar_furniture.glb',import.meta.url))
const furniture=()=>new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')

test('bookbar shell contains furniture and overhead fixtures; rug owns a distinct upper surface',async()=>{
 const {scene}=await furniture();scene.updateMatrixWorld(true);const v=new Vector3(),rugs=[]
 scene.traverse(o=>{if(!o.isMesh)return;if(/plush_rug/.test(o.name))rugs.push(o)
  const p=o.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
   assert.ok(v.x>=BOOKBAR_ROOM[0]&&v.x<18.46&&v.z> -6.3&&v.z<6.3,`${o.name} outside shell`)
   assert.ok(v.y>=-.009&&v.y<=READING_CLEAR_HEIGHT+.006,`${o.name} crosses floor/ceiling`)
  }
 })
 assert.equal(rugs.length,1)
 const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
 for(let x=8.51;x<15.8;x+=.31)for(const z of [-4.1,-3,0,3,4.1]){
  ray.ray.origin.set(x,1,z);const hit=ray.intersectObjects(rugs)[0];assert.ok(hit)
  assert.ok(Math.abs(hit.point.y-bookBarFloorLift(x,z,7.2))<.018,'feet follow actual Blender pile')
 }
 assert.equal(bookBarFloorLift(12,0,0),0);assert.equal(bookBarFloorLift(12,0,7.2,1),0)
 assert.equal(bookBarFloorLift(12,0,7.2),BOOKBAR_RUG.height)
})

test('bookbar floor has one owner, while walls and returns stop movement',()=>{
 for(let x=7.51;x<18.45;x+=.29)for(let z=-6.25;z<6.25;z+=.31){
  const owners=GALLERY_FLOORS.filter(({rect:[l,r,b,f]})=>x>l&&x<r&&z>b&&z<f)
  assert.equal(owners.length,1,`${x},${z}: duplicated or missing floor`)
 }
 for(let z=-5.8;z<5.8;z+=.3)assert.equal(walkHeight(18.5,z,7.2,world),null)
 for(let x=7.9;x<18.4;x+=.3)for(const z of [-6.32,6.32])assert.equal(walkHeight(x,z,7.2,world),null)
 for(const z of [-5.7,5.7]){const p=movePlayer({x:8.4,z,level:7.2},-2,0,world);assert.ok(p.x>7.7,'cannot cross a west wall return')}
})

test('entry, service counter, game tray and all sofa exits are reachable without crossing solids',()=>{
 const game=GAME_SPOTS.find(g=>g.id==='shelves'),gameApproach={x:game.x,z:-4.65,level:7.2}
 const targets=[{...BOOK_BAR.point,level:7.2},gameApproach,{x:16.7,z:4.9,level:7.2},...READING_SOFA_SEATS.map(s=>({...SEATS.find(t=>t.id===s.id).entry,level:7.2}))]
 for(const target of targets){
  let p={x:8.3,z:0,level:7.2};const path=findClickPath(p,target,world);assert.ok(path,JSON.stringify(target))
  for(const q of path){p=movePlayer(p,q.x-p.x,q.z-p.z,world);assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.02)}
 }
 assert.equal(interactionAt(gameApproach,{world})?.game,'shelves')
 for(const item of READING_SOFA_SEATS)for(const character of ['ghost','fox','labrador']){
  const seat=SEATS.find(s=>s.id===item.id);let state=startSitting({...seat.entry,level:7.2,yaw:0,character},seat,world),last
  assert.ok(state)
  for(let i=0;i<90;i++){last=advanceSeating(state,1/60,world);state=last.seating;assert.ok(!state.transitionBlocked)}
  assert.equal(state.phase,'seated');state=startStanding(state,world);assert.ok(!state.exitBlocked)
  for(let i=0;i<120&&state;i++){last=advanceSeating(state,1/60,world);state=last.seating}
  assert.equal(state,null);assert.equal(walkHeight(last.pose.x,last.pose.z,7.2,world),7.2)
 }
})

test('menu and game remain clickable in front of their Blender props, but not remotely',async()=>{
 const {scene}=await furniture(),root=new Group();root.add(scene);scene.position.y=7.2;root.updateMatrixWorld(true)
 for(const [x,z,y,targetZ] of [[10.3,-4.55,8.58,-5.335],[11.65,-4.65,8.48,-5.68]]){
  setInteractionWorld({x,z,level:7.2},root)
  // Use the actual proxy hit, not the centre behind the visible card faces.
  const proxy=new Mesh(new BoxGeometry(x===11.65?.66:.65,x===11.65?.06:.36,x===11.65?.44:.001),new MeshBasicMaterial())
  proxy.position.set(x,y,targetZ);proxy.updateMatrixWorld(true)
  const origin=new Vector3(x,8.3,z),aim=new Vector3(x,y,targetZ),ray=new Raycaster(origin,aim.sub(origin).normalize())
  const point=ray.intersectObject(proxy)[0]?.point;assert.ok(point)
  const event={point,eventObject:proxy}
  assert.ok(canReachEvent(event),`${x}: click occluded by bar`)
  setInteractionWorld({x:8,z:4,level:7.2},root);assert.equal(canReachEvent(event),false)
  proxy.geometry.dispose();proxy.material.dispose()
 }
 setInteractionWorld(null,null)
})
