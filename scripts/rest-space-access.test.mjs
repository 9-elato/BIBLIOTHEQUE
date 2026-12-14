import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {mountBookcase,THREE,visibleMeshes} from './bookcase-harness.mjs'
import {movePlayer,walkHeight,floorName} from '../src/navigation.js'
import {SEATS,nearbySeat} from '../src/seating.js'
import {findClickPath} from '../src/clickNavigation.js'
import {COURT_WALLS,BASEMENT_HEIGHT} from '../src/basementLayout.js'
import {ROOM_SPOTS} from '../src/layout.js'
import {floors} from '../src/worldMapLayout.js'

const world={end:45,gateReady:true,entranceOpen:true}
function travel(start,route){let p=start;for(const [x,z] of route){p=movePlayer(p,x-p.x,z-p.z,world);assert.ok(Math.hypot(p.x-x,p.z-z)<.02,JSON.stringify({target:[x,z],p}))}return p}
test('thermal retreat connects the lounge, bench and spring deck through its doors in both directions',()=>{
 const route=[[9.2,2.8],[9.2,7.9],[11.9,7.9],[11.9,10],[14.8,10],[16,10]]
 let p={x:9.2,z:0,level:BASEMENT_HEIGHT};p=travel(p,route);travel(p,[...route].reverse())
 const bench=SEATS.find(s=>s.id==='spring-court-bench')
 p=travel({x:11.9,z:10,level:BASEMENT_HEIGHT},[[11.9,14.15],[9.6,14.15],[bench.entry.x,bench.entry.z]])
 assert.equal(nearbySeat(p,world)?.id,bench.id)
 assert.ok(findClickPath({x:9.2,z:2.8,level:BASEMENT_HEIGHT},{...bench.entry,level:bench.level},world))
 assert.ok(findClickPath({...bench.entry,level:bench.level},{x:16,z:10,level:BASEMENT_HEIGHT},world))
 assert.equal(walkHeight(13.35,10,0,world),null,'upper garden cannot enter the lower opening')
 for(const {rect:[l,r,b,f]} of COURT_WALLS)assert.equal(walkHeight((l+r)/2,(b+f)/2,BASEMENT_HEIGHT,world),null)
})
test('roof seats have a continuous round trip from the attic and map destinations are walkable',()=>{
 const start={x:-11.6,z:3.7,level:10.6}
 for(const seat of SEATS.filter(s=>s.id.startsWith('roof-reading-'))){
  const route=[[-9,3.7],[-9,.6],[-9,-8.5],[seat.entry.x,seat.entry.z]]
  const p=travel(start,route);assert.equal(nearbySeat(p,world)?.id,seat.id)
  travel(p,[...route].reverse().concat([[start.x,start.z]]))
  assert.ok(findClickPath(start,{...seat.entry,level:seat.level},world))
  assert.equal(floorName(seat.entry.x,seat.entry.z,seat.level),'서쪽 지붕 정원')
 }
 for(const id of ['springcourt','roofrest']){
  const [x,z,y]=ROOM_SPOTS[id];assert.equal(walkHeight(x,z,y,world),y)
  assert.ok(floors().some(f=>f.rooms.some(r=>r.id===id)))
 }
})

const dir=await mkdtemp(path.resolve('outputs/rest-access-')),file=path.join(dir,'scene.mjs')
after(async()=>{assert.equal(path.dirname(dir),path.resolve('outputs'));await rm(dir,{recursive:true,force:true,maxRetries:5,retryDelay:100})})
await build({stdin:{contents:"export {default as Details} from './src/LibraryDetails.jsx';export {default as Roof} from './src/AtticAccess.jsx';export {default as Court} from './src/SpringCourtyard.jsx'",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',packages:'external',outfile:file,logLevel:'silent'})
const {Details,Roof,Court}=await import(pathToFileURL(file).href)
const context={beginPath(){},moveTo(){},lineTo(){},stroke(){},createRadialGradient(){return {addColorStop(){}}}}
function rayClear(scene,a,b){const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),delta=to.sub(from);const ray=new THREE.Raycaster(from,delta.clone().normalize(),.01,delta.length());assert.equal(ray.intersectObjects(visibleMeshes(scene),false).length,0,JSON.stringify({a,b}))}
test('actual hall meshes clear the stair passage at feet, shoulder and head height',async()=>{
 const mounted=await mountBookcase(Details,{}, {context})
 try{for(const z of [3.3,3.7,4.1])for(const height of [.2,1.1,1.95])rayClear(mounted.scene,[-7.5,8.32+height,z],[-8,8.735+height,z])}finally{await mounted.dispose()}
})
test('actual roof garden and courtyard meshes leave the intended walking and seated sightlines clear',async()=>{
 let mounted=await mountBookcase(Roof,{})
 try{
  for(const h of [.25,1.1,1.9]){rayClear(mounted.scene,[-9,7.8+h,.2],[-9,7.8+h,-8.5]);rayClear(mounted.scene,[-9,7.8+h,-8.5],[-15.8,7.8+h,-8.5])}
  rayClear(mounted.scene,[-15.8,9.3,-7.5],[-15.8,9.3,-11])
 }finally{await mounted.dispose()}
 mounted=await mountBookcase(Court,{time:'noon'},{context})
 try{for(const h of [.25,1.1,1.9]){rayClear(mounted.scene,[9.2,BASEMENT_HEIGHT+h,6.6],[9.2,BASEMENT_HEIGHT+h,7.9]);rayClear(mounted.scene,[9.2,BASEMENT_HEIGHT+h,7.9],[11.9,BASEMENT_HEIGHT+h,7.9]);rayClear(mounted.scene,[11.9,BASEMENT_HEIGHT+h,7.9],[11.9,BASEMENT_HEIGHT+h,18]);for(const z of [10.4,14.15,17.9])rayClear(mounted.scene,[11.9,BASEMENT_HEIGHT+h,z],[9.3,BASEMENT_HEIGHT+h,z])}}finally{await mounted.dispose()}
})
