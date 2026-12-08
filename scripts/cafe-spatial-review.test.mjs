import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {mountBookcase,THREE} from './bookcase-harness.mjs'
import {CAFE_SOLIDS} from '../src/cafeLayout.js'
import {cinemaSolids,CAFE_STAIR,cafeX,cafeZ,cinemaZ} from '../src/cafeExpansion.js'
import {CAFE_WALL_VOLUMES,cafeWallBlocks} from '../src/cafeWallCollision.js'
import {SEATS,startSitting,startStanding,advanceSeating} from '../src/seating.js'
import {findClickPath,findClickPathAsync,clearClickSegment} from '../src/clickNavigation.js'
const world={end:45,gateReady:true,entranceOpen:true}
const dir=await mkdtemp(path.resolve('outputs/cafe-spatial-review-')),file=path.join(dir,'components.mjs')
after(()=>rm(dir,{recursive:true,force:true}))
await build({stdin:{contents:"export {default as CinemaCurtain} from './src/CinemaCurtain.jsx';export {default as CinemaPoster} from './src/CinemaPoster.jsx';export {cinemaCurtain,cinemaCurtainBlocks} from './src/cafeExpansion.js';export {setInteractionWorld} from './src/interactionReach.js'",resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent'})
const {CinemaCurtain,CinemaPoster,cinemaCurtain,cinemaCurtainBlocks,setInteractionWorld}=await import(pathToFileURL(file).href)

test('moving curtain geometry clears partition, floor, ceiling and the moved timetable',async()=>{
 const mounted=await mountBookcase(CinemaCurtain,{}, {browser:true})
 try{
  const walls=[[-34,-25,0,6.4,21.7,22],[-21,-16,0,6.4,21.7,22],[-25,-21,4.9,6.4,21.7,22]]
   .map(([l,r,b,t,n,f])=>new THREE.Box3(new THREE.Vector3(l,b,n),new THREE.Vector3(r,t,f)))
  const timetable=new THREE.Box3(new THREE.Vector3(-30.85,2.35,21.63),new THREE.Vector3(-29.15,3.65,21.65))
  cinemaCurtain.open=true
  for(let frame=0;frame<240;frame++){
   mounted.advance(frame/60);mounted.scene.updateMatrixWorld(true)
   for(let side=0;side<2;side++){
    const group=mounted.scene.getObjectByName('Cinema curtain '+side)
    const box=new THREE.Box3().setFromObject(group)
    assert.ok(box.min.y>0&&box.max.y<6.375,'cloth clears floor and ceiling')
    assert.ok(walls.every(w=>!box.intersectsBox(w)),'curtain never slides into masonry')
    assert.equal(box.intersectsBox(timetable),false,'opened fabric does not hide timetable')
   }
  }
  assert.equal(cinemaCurtain.clear,true)
  cinemaCurtain.clear=false
  for(const localZ of [21.1,21.5,21.9])assert.equal(cinemaCurtainBlocks(cafeX(-23),cafeZ(cinemaZ(localZ+17))),true,'closed cloth blocks avatar radius on both sides')
 }finally{await mounted.dispose()}
})

test('cinema poster opens nearby, but never through a wall or from another floor',async()=>{
 const opened=[],mounted=await mountBookcase(CinemaPoster,{url:'',title:'Amélie',onOpen:x=>opened.push(x)})
 let blocker
 try{
  const mesh=mounted.scene.children[0].children[0],handler=mounted.scene.children[0].__r3f.handlers.onClick
  const event={stopPropagation(){},point:new THREE.Vector3(0,0,.03),object:mesh,eventObject:mounted.scene.children[0]}
  setInteractionWorld({x:0,z:2,level:0},mounted.scene);handler(event);assert.equal(opened.length,1)
  for(const p of [{x:0,z:8,level:0},{x:0,z:2,level:7.2}]){setInteractionWorld(p,mounted.scene);handler(event);assert.equal(opened.length,1)}
  blocker=new THREE.Mesh(new THREE.BoxGeometry(2,3,.2),new THREE.MeshBasicMaterial());blocker.position.set(0,.5,1);mounted.scene.add(blocker);mounted.scene.updateMatrixWorld(true)
  setInteractionWorld({x:0,z:2,level:0},mounted.scene);handler(event);assert.equal(opened.length,1)
 }finally{if(blocker){mounted.scene.remove(blocker);blocker.geometry.dispose();blocker.material.dispose()}setInteractionWorld(null,null);await mounted.dispose()}
})

test('cafe furniture footprints do not overlap except connected architectural joints',()=>{
 const items=[...CAFE_SOLIDS.map(s=>({...s,floor:0})),...cinemaSolids]
 const structural=s=>/^(private-wall-|exhibition-wall-|private-stair-guard-|cinema-passage-wall-|cinema-jamb-|cinema-entry-)/.test(s.id)
 const corners=item=>item.footprint||[{x:item.rect[0],z:item.rect[2]},{x:item.rect[0],z:item.rect[3]},{x:item.rect[1],z:item.rect[3]},{x:item.rect[1],z:item.rect[2]}]
 const separated=(a,b)=>[a,b].some(poly=>poly.some((p,i)=>{
  const next=poly[(i+1)%poly.length],nx=next.z-p.z,nz=p.x-next.x,length=Math.hypot(nx,nz)
  const project=q=>(q.x*nx+q.z*nz)/length,pa=a.map(project),pb=b.map(project)
  return Math.min(Math.max(...pa),Math.max(...pb))-Math.max(Math.min(...pa),Math.min(...pb))<.001
 }))
 for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
  const a=items[i],b=items[j];if(a.floor!==b.floor||structural(a)&&structural(b))continue
  assert.ok(separated(corners(a),corners(b)),a.id+' / '+b.id)
 }
})

test('every cafe and cinema seat has a clear route and safe entry/exit for all characters',async()=>{
 // Use the navigation module's own curtain state, separate from the mounted bundle.
 const {cinemaCurtain:door}=await import('../src/cafeExpansion.js');door.clear=true
 try{
  for(const seat of SEATS.filter(s=>/^(cafe-seat-|cafe-private-|cinema-recliner-)/.test(s.id))){
   let prev=seat.level===7.2?{x:CAFE_STAIR.to[0],z:CAFE_STAIR.to[2],level:7.2}:{x:cafeX(-20),z:cafeZ(22.25),level:0}
   const route=findClickPath(prev,{...seat.entry,level:seat.level},world);assert.ok(route,seat.id)
   for(const p of route){assert.ok(clearClickSegment(prev,p,world),seat.id);prev=p}
   for(const character of ['labrador','fox','ghost','rabbit']){
    const origin={...seat.entry,level:seat.level,yaw:0,character};let state=startSitting(origin,seat,world)
    assert.ok(state,seat.id)
    for(let i=0;i<30;i++){const r=advanceSeating(state,.05,world);state=r.seating;assert.equal(Boolean(state.transitionBlocked),false);assert.equal(cafeWallBlocks(r.pose.x,r.pose.z,seat.level),false)}
    assert.equal(state.phase,'seated',seat.id+' / '+character)
    state=startStanding(state,world)
    for(let i=0;i<100&&state;i++)state=advanceSeating(state,.05,world).seating
    assert.equal(state,null,seat.id+' exits / '+character)
   }
  }
 }finally{door.clear=false}
})

test('every cafe shell and private partition rejects a standing avatar at both occupied floors',()=>{
 for(const wall of CAFE_WALL_VOLUMES){
  const [l,r,b,f]=wall.rect
  for(const level of [0,7.2].filter(y=>y>=wall.bottom&&y<wall.top)){
   assert.equal(cafeWallBlocks((l+r)/2,(b+f)/2,level),true)
  }
 }
})

test('floor-tap routes work both ways through the dogleg and never pass a closed curtain',async()=>{
 const {cinemaCurtain:door}=await import('../src/cafeExpansion.js')
 const entrance={x:cafeX(-20),z:cafeZ(22.25),level:0},seat=SEATS.find(s=>s.id==='cinema-recliner-0'),goal={...seat.entry,level:seat.level}
 door.clear=true
 try{
  for(const [from,to] of [[entrance,goal],[goal,entrance]]){
   const route=await findClickPathAsync(from,to,world);assert.ok(route)
   let previous=from;for(const p of route){assert.ok(clearClickSegment(previous,p,world));previous=p}
  }
  door.clear=false
  assert.equal(findClickPath(entrance,goal,world,1500),null)
  assert.equal(await findClickPathAsync(entrance,goal,world,()=>false),null)
 }finally{door.clear=false}
})
