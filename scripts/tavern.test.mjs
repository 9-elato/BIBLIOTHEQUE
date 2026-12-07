import test,{afterEach,after} from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {TAVERN_BRICKS,TAVERN_SEQUENCE,TAVERN_SEATS,TAVERN_INNER,TAVERN_OUTER,tavernWorld,tavernBrickPose,tavernDoorBlocks} from '../src/tavernLayout.js'
import {tavernMotion,tavernSnapshot,pressTavernBrick,advanceTavern,openTavernDoor,resetTavern} from '../src/tavernState.js'
import {alleyWalk,alleyPortalTransition,ALLEY_INTERIORS,ALLEY_SHOPS} from '../src/villageLayout.js'
import {startSitting,advanceSeating,startStanding} from '../src/seating.js'
import {interactionAt} from '../src/interactions.js'
import {findClickPath} from '../src/clickNavigation.js'
import {mountBookcase,THREE,visibleMeshes} from './bookcase-harness.mjs'
const world={end:45,gateReady:true,entranceOpen:true},point=(x,z,room=TAVERN_INNER)=>({...tavernWorld(x,z,room),level:0,yaw:0})
const unlock=()=>{TAVERN_SEQUENCE.forEach(pressTavernBrick);for(let i=0;i<130;i++)advanceTavern(.1)}
afterEach(resetTavern)
test('four brick sequence resets mistakes, opens once, and keeps the rear route locked throughout motion',()=>{
 pressTavernBrick('daisies');assert.deepEqual(tavernSnapshot().pressed,[])
 pressTavernBrick('sunshine');pressTavernBrick('turn-yellow');assert.deepEqual(tavernSnapshot().pressed,[])
 for(const room of [TAVERN_INNER,TAVERN_OUTER]){const p=point(0,-room.d/2,room);assert.equal(alleyWalk(p.x,p.z),false)}
 TAVERN_SEQUENCE.forEach(pressTavernBrick);assert.equal(tavernMotion.phase,'opening');assert.equal(pressTavernBrick('sunshine'),false)
 for(let i=0;i<119;i++){advanceTavern(.1);const p=point(0,-11);assert.equal(alleyWalk(p.x,p.z),false)}
 for(let i=0;i<3;i++)advanceTavern(.1)
 assert.equal(tavernMotion.phase,'open')
 for(const room of [TAVERN_INNER,TAVERN_OUTER]){const p=point(0,-room.d/2,room);assert.equal(alleyWalk(p.x,p.z),true)}
})
test('individual bricks retain volume, never intersect during their staged trajectories, and form a clear arch',()=>{
 const boxes=TAVERN_BRICKS.map(b=>new THREE.Box3()),v=new THREE.Vector3()
 for(let step=0;step<=1400;step++){
  TAVERN_BRICKS.forEach((b,i)=>{const p=tavernBrickPose(b,step/1400);boxes[i].setFromCenterAndSize(new THREE.Vector3(...p),new THREE.Vector3(...b.size));assert.ok(p.every(Number.isFinite));assert.ok(boxes[i].min.y>=0)})
  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++)if(boxes[i].intersectsBox(boxes[j])){const s=boxes[i].clone().intersect(boxes[j]).getSize(v);assert.ok(s.x*s.y*s.z<1e-8,`${step}: ${TAVERN_BRICKS[i].id} / ${TAVERN_BRICKS[j].id}`)}
 }
 for(const b of TAVERN_BRICKS){assert.deepEqual(tavernBrickPose(b,0),b.start);assert.deepEqual(tavernBrickPose(b,1),b.end)}
 const aperture=new THREE.Box3(new THREE.Vector3(-1.15,0,-.2),new THREE.Vector3(1.15,2.6,1.1))
 assert.ok(boxes.every(b=>!b.intersectsBox(aperture)))
})
test('front door stops its swing at a visitor and both directions of the secret portal require unlocking',()=>{
 const p=point(0,5,TAVERN_OUTER);assert.equal(alleyWalk(p.x,p.z),false);openTavernDoor();advanceTavern(.1,p);assert.equal(tavernMotion.door,0)
 for(let i=0;i<15;i++)advanceTavern(.1,point(0,7,TAVERN_OUTER));assert.equal(tavernMotion.door,1);assert.equal(tavernDoorBlocks(0,5,1),false)
 const pairs=[[point(0,-10.6),point(0,-10.7)],[point(0,-3.45,TAVERN_OUTER),point(0,-3.35,TAVERN_OUTER)]]
 for(const [a,b] of pairs)assert.equal(alleyPortalTransition(a,b),null)
 unlock();for(const [a,b] of pairs)assert.ok(alleyPortalTransition(a,b))
})
test('every tavern seat has a clear approach and can be used and left by all characters',()=>{
 for(const seat of TAVERN_SEATS){const entry={...seat.entry,level:0,yaw:0};assert.equal(alleyWalk(entry.x,entry.z),true,seat.id);assert.ok(findClickPath(point(0,9.5),entry,world),seat.id+' approach')
  const action=interactionAt(entry,{world},true);assert.equal(action?.type,'seat',seat.id+' is not masked by shop browsing');assert.equal(action.seat.id,seat.id)
  for(const character of ['ghost','fox','labrador','noa','saha','jindo','rabbit','oat']){let sitting=startSitting({...entry,character},seat,world);assert.ok(sitting);let pose
   for(let i=0;i<15;i++){const result=advanceSeating(sitting,.1,world);sitting=result.seating;pose=result.pose;assert.ok(!sitting.transitionBlocked,seat.id)}
   assert.equal(sitting.phase,'seated');assert.ok(Math.abs(pose.y-seat.height)<.001)
   sitting=startStanding(sitting,world);assert.equal(sitting.exitBlocked,false)
   for(let i=0;i<20&&sitting;i++)sitting=advanceSeating(sitting,.1,world).seating
   assert.equal(sitting,null)
  }
 }
})
const dir=await mkdtemp(path.resolve('outputs/tavern-test-')),file=path.join(dir,'scene.mjs')
after(()=>rm(dir,{recursive:true,force:true}))
await build({stdin:{contents:"export {TavernInterior,TavernExterior} from './src/Tavern.jsx';export {TavernGate} from './src/TavernGate.jsx';export {tavernMotion} from './src/tavernState.js'",resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent'})
const scene=await import(pathToFileURL(file).href)
test('production wall keeps every brick as an independent mesh with shared resources at all animation stages',async()=>{
 const mounted=await mountBookcase(scene.TavernGate,{depth:22})
 try{const nodes=TAVERN_BRICKS.map(b=>mounted.scene.getObjectByName(b.id));assert.ok(nodes.every(n=>n?.isMesh));assert.equal(new Set(nodes.map(n=>n.geometry)).size,1)
  for(const p of [0,.1,.4,.7,1]){scene.tavernMotion.gate=p;mounted.advance(p+1);for(let i=0;i<nodes.length;i++)assert.ok(nodes[i].position.distanceTo(new THREE.Vector3(...tavernBrickPose(TAVERN_BRICKS[i],p)))<1e-8)}
 }finally{scene.tavernMotion.gate=0;await mounted.dispose()}
})
test('tavern exterior and lingerable interior have finite bounded geometry and modest batched draw counts',async()=>{
 for(const [Component,shop] of [[scene.TavernExterior,ALLEY_SHOPS[0]],[scene.TavernInterior,ALLEY_INTERIORS[0]]]){
  const mounted=await mountBookcase(Component,{shop,time:'evening',season:'autumn',weather:'clear'},{browser:true})
  try{const b=new THREE.Box3().setFromObject(mounted.scene);assert.ok([...b.min,...b.max].every(Number.isFinite));assert.ok(visibleMeshes(mounted.scene).length<270,'static furniture and brick cladding are batched')
   const names=shop.interior?['tavern-secret-brick-wall','tavern-revealed-stone-passage','shop-fixture-leaky-cauldron-reading-armchair']:['tavern-red-brick-facade','tavern-hinged-walnut-door','tavern-narrow-arched-window']
   for(const name of names)assert.ok(mounted.scene.getObjectByName(name),name)
  }finally{await mounted.dispose()}
 }
})
