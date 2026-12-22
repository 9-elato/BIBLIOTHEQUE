import {alleyZ} from '../src/alleyPlacement.js'
import {openTavernDoor,pressTavernBrick,advanceTavern,resetTavern} from '../src/tavernState.js'
import {TAVERN_SEQUENCE} from '../src/tavernLayout.js'
import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import {build} from 'esbuild'
import {mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {mountBookcase,THREE} from './bookcase-harness.mjs'
import {ALLEY_SHOPS,ALLEY_ROOM_SPOTS,ALLEY_BOUNDS,shopBounds,shopPoint,shopFixtures,nearbyAlleyShop,onAlleyGround} from '../src/villageLayout.js'
import {cafeX,cafeZ,cafeLocal,CAFE_STAIR} from '../src/cafeExpansion.js'
import {CAFE_BOUNDS,inCafe} from '../src/cafeLayout.js'
import {ROOM_SPOTS,zoneAt} from '../src/layout.js'
import {movePlayer,walkHeight,stairPoint} from '../src/navigation.js'
import {meadowHeight} from '../src/meadowLayout.js'
import {clearClickSegment,findClickPath} from '../src/clickNavigation.js'
import {floors} from '../src/worldMapLayout.js'
import {interactionAt} from '../src/interactions.js'

const world={end:45,gateReady:true,entranceOpen:true,cafeDoor:{amount:1,open:true}}
test('cafe render coordinates, doors, upstairs and travel share the detached site',()=>{
 for(const p of [[-34,15],[-16,31],[-20.8,22.25]]){const local=cafeLocal(cafeX(p[0]),cafeZ(p[1]));assert.ok(Math.hypot(local[0]-p[0],local[1]-p[1])<1e-10)}
 assert.ok(CAFE_BOUNDS[2]-12>60,'garden separates the manor and cafe')
 assert.equal(inCafe(-20,23),false);assert.equal(inCafe(ROOM_SPOTS.cafe[0],ROOM_SPOTS.cafe[1]),true)
 assert.ok(findClickPath({x:cafeX(-20.8),z:cafeZ(22.25),level:0},{x:CAFE_STAIR.from[0],z:CAFE_STAIR.from[2]+.5,level:0},world))
 for(const t of [0,.25,.5,.75,1]){const [x,y,z]=stairPoint(CAFE_STAIR,t);assert.notEqual(walkHeight(x,z,y,world),null)}
})
test('garden path, through-pub arch and shop doors form a continuous two-way walk',t=>{
 resetTavern();openTavernDoor();TAVERN_SEQUENCE.forEach(pressTavernBrick);for(let i=0;i<130;i++)advanceTavern(.1);t.after(resetTavern)
 const route=[[-11.3,27],[-11.3,alleyZ(57.9)],[-9,alleyZ(58.3)],[-9,alleyZ(65)],[-9,alleyZ(72)],[-8,alleyZ(82)],[-8,alleyZ(114)]]
 let p={x:-11.3,z:27,level:0}
 for(const [x,z] of [...route,...route.toReversed()]){p=movePlayer(p,x-p.x,z-p.z,world);assert.ok(Math.hypot(p.x-x,p.z-z)<.02,JSON.stringify(p));assert.equal(p.level,0)}
 for(const s of ALLEY_SHOPS){const [x,z,,yaw]=ALLEY_ROOM_SPOTS[s.id],[ox,oz]=shopPoint(s,0,s.d/2+1.3),a={x:ox,z:oz,level:0},b={x,z,level:0,yaw};assert.ok(clearClickSegment(a,b,world),s.id+' enters');assert.ok(clearClickSegment(b,a,world),s.id+' exits');assert.equal(nearbyAlleyShop(b)?.id,s.id);assert.equal(interactionAt(b,{world})?.type,s.kind==='candy'?undefined:'alleyShop');assert.equal(zoneAt(x,z),s.name)}
})
test('shops do not overlap the cafe, and their floors stay clear of meadow grass',()=>{
 const rects=[{id:'cafe',rect:CAFE_BOUNDS},...ALLEY_SHOPS.map(s=>({id:s.id,rect:shopBounds(s)}))]
 for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){const a=rects[i].rect,b=rects[j].rect;assert.ok(Math.min(a[1],b[1])<=Math.max(a[0],b[0])||Math.min(a[3],b[3])<=Math.max(a[2],b[2]),rects[i].id+'/'+rects[j].id)}
 assert.deepEqual(ALLEY_SHOPS.map(s=>s.id),['leaky-cauldron','candy-shop'])
 for(const id of ['gift-shop','pottery','bakery'])assert.ok(!(id in ALLEY_ROOM_SPOTS))
 for(const s of ALLEY_SHOPS){assert.ok(onAlleyGround(s.x,s.z));assert.ok(meadowHeight(s.x,s.z)<=0);assert.equal(walkHeight(...[s.x+s.w/2,s.z,0,world]),null,'solid walls block movement')}
 assert.ok(meadowHeight(30,80)>1,'the remaining meadow keeps its hills')
 const plan=floors()[4];assert.equal(floors()[0].rooms.some(r=>r.id==='cafe'),false)
 for(const id of ['cafe',...ALLEY_SHOPS.map(s=>s.id)])assert.ok(plan.rooms.some(r=>r.id===id),id)
})

const dir=await mkdtemp(path.resolve('outputs/alley-test-')),file=path.join(dir,'scene.mjs')
after(()=>rm(dir,{recursive:true,force:true}))
await build({stdin:{contents:"import React from 'react';import VillageAlley from './src/VillageAlley.jsx';import {SeasonContext} from './src/SeasonContext.js';export const Scene=({season,...props})=>React.createElement(SeasonContext.Provider,{value:season},React.createElement(VillageAlley,props));export {default as Fixtures} from './src/AlleyFixtures.jsx';export {ticketShape} from './src/AlleySigns.jsx';",loader:'jsx',resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent'})
const {Scene,Fixtures,ticketShape}=await import(pathToFileURL(file).href)

test('shop fixtures fit their collision footprint and remain reachable from the entrance',async()=>{
 for(const s of ALLEY_SHOPS){
  const mounted=await mountBookcase(Fixtures,{shop:s})
  try{for(const f of shopFixtures(s)){
   const rendered=mounted.scene.getObjectByName('shop-fixture-'+s.id+'-'+f.id),box=new THREE.Box3().setFromObject(rendered),overhang=.24
   assert.ok(!box.isEmpty(),s.id+'/'+f.id+' renders')
   assert.ok(box.min.x>=f.x-f.w/2-overhang&&box.max.x<=f.x+f.w/2+overhang&&box.min.z>=f.z-f.d/2-overhang&&box.max.z<=f.z+f.d/2+overhang,s.id+'/'+f.id+' matches its collision footprint')
   const [x,z]=ALLEY_ROOM_SPOTS[s.id],entry={x,z,level:0}
   const sides=[[f.x-f.w/2-.55,f.z],[f.x+f.w/2+.55,f.z],[f.x,f.z-f.d/2-.55],[f.x,f.z+f.d/2+.55]]
   assert.ok(sides.some(([lx,lz])=>{const [tx,tz]=shopPoint(s,lx,lz);return findClickPath(entry,{x:tx,z:tz,level:0},world)}),s.id+'/'+f.id+' is reachable')
  }}finally{await mounted.dispose()}
 }
})

test('golden ticket has real side notches without obscuring its central lettering area',()=>{
 const geometry=new THREE.ShapeGeometry(ticketShape(5.7,1.05),16),material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),mesh=new THREE.Mesh(geometry,material)
 const hits=(x,y)=>new THREE.Raycaster(new THREE.Vector3(x,y,1),new THREE.Vector3(0,0,-1)).intersectObject(mesh).length>0
 try{assert.ok(hits(0,0));assert.ok(hits(2.82,.3));assert.ok(hits(-2.82,.3));assert.equal(hits(2.82,0),false);assert.equal(hits(-2.82,0),false)}finally{geometry.dispose();material.dispose()}
})
test('remaining shop shells render finite geometry and survive season-weather changes',async()=>{
 const mounted=await mountBookcase(Scene,{season:'summer',weather:'rain',time:'noon',onOpen(){}},{browser:true})
 try{for(const season of ['spring','summer','autumn','winter']){await mounted.render({season,weather:'sunny',time:'evening',onOpen(){}});for(const s of ALLEY_SHOPS){
  const shop=mounted.scene.getObjectByName('alley-shop-'+s.id);assert.ok(shop);assert.ok(shop.getObjectByName('shop-seasonal-display-'+s.kind+'-'+season),s.id+' updates its seasonal display');const box=new THREE.Box3().setFromObject(shop);assert.ok([...box.min,...box.max].every(Number.isFinite));assert.ok(box.min.x>=ALLEY_BOUNDS[0]&&box.max.x<=ALLEY_BOUNDS[1])
  const sign=shop.getObjectByName('alley-sign-'+s.name),origin=shop.localToWorld(new THREE.Vector3(0,1.2,s.d/2+4)),target=sign.getWorldPosition(new THREE.Vector3()),meshes=[]
  shop.traverseVisible(n=>{if(n.isMesh)meshes.push(n)})
  const hits=new THREE.Raycaster(origin,target.sub(origin).normalize()).intersectObjects(meshes,false)
  assert.ok(hits[0]?.object===sign,s.id+' sign stays visible from the street; first hit: '+hits[0]?.object?.name)
 }}}finally{await mounted.dispose()}
})
