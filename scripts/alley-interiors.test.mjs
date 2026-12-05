import {openTavernDoor,pressTavernBrick,advanceTavern,resetTavern} from '../src/tavernState.js'
import {TAVERN_SEQUENCE} from '../src/tavernLayout.js'
import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdtemp,rm,readFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {mountBookcase,THREE} from './bookcase-harness.mjs'
import {ALLEY_SHOPS,ALLEY_INTERIORS,ALLEY_ROOM_SPOTS,shopPoint,shopFixtures,alleyPortalTransition,alleyZone,nearbyAlleyShop} from '../src/villageLayout.js'
import {localShopPoint,interiorShell,CHOCOLATE_RIVER as R,chocolateCenter,CANDY_TREES,LOLLIPOPS,candyBridgeLift,SHOP_FLOOR_TOP} from '../src/alleyInteriorLayout.js'
import {movePlayer,walkHeight} from '../src/navigation.js'
import {findClickPath,clearClickSegment} from '../src/clickNavigation.js'
import {ALLEY_CATALOG,alleyProductImage} from '../src/alleyCatalog.js'

const world={end:45,gateReady:true,entranceOpen:true},point=(s,x,z)=>{const [wx,wz]=shopPoint(s,x,z);return {x:wx,z:wz,level:0}},entry=s=>point(s,0,s.d/2-1.5)
const dir=await mkdtemp(path.resolve('outputs/alley-interiors-test-')),file=path.join(dir,'scene.mjs')
after(()=>rm(dir,{recursive:true,force:true}))
await build({stdin:{contents:"export {default as Interior} from './src/AlleyInterior.jsx';export {default as Fixtures} from './src/AlleyFixtures.jsx';export {CandyTree} from './src/CandyGarden.jsx'",resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent'})
const {Interior,Fixtures,CandyTree}=await import(pathToFileURL(file).href)

test('every small facade leads into a larger room, and both tavern doors return to the correct street',t=>{
 resetTavern();openTavernDoor();TAVERN_SEQUENCE.forEach(pressTavernBrick);for(let i=0;i<130;i++)advanceTavern(.1);t.after(resetTavern)
 for(const outer of ALLEY_SHOPS){const inner=ALLEY_INTERIORS.find(s=>s.id===outer.id)
  assert.ok(inner.w*inner.d>outer.w*outer.d*2)
  for(const face of outer.kind==='pub'?[1,-1]:[1]){
   const a=point(outer,0,face*(outer.d/2-1.55)),b=point(outer,0,face*(outer.d/2-1.65)),transfer=alleyPortalTransition(a,b)
   assert.ok(transfer,outer.id+' enters');assert.equal(alleyZone(transfer.x,transfer.z),outer.name);assert.equal(walkHeight(transfer.x,transfer.z,0,world),0)
   const local=localShopPoint(inner,transfer.x,transfer.z);assert.ok(Math.abs(local[1]-face*(inner.d/2-1.5))<1e-8)
   assert.equal(alleyPortalTransition(transfer,transfer),null,'arrival never bounces back')
   const exit=alleyPortalTransition(point(inner,0,face*(inner.d/2-.4)),point(inner,0,face*(inner.d/2-.3)))
   assert.ok(exit);assert.equal(walkHeight(exit.x,exit.z,0,world),0);assert.equal(alleyPortalTransition(exit,exit),null)
  }
  const [x,z]=ALLEY_ROOM_SPOTS[outer.id];assert.ok(localShopPoint(outer,x,z)[1]>outer.d/2-1.6,'map arrival precedes the entrance transfer')
  assert.equal(nearbyAlleyShop(entry(inner)).id,outer.id)
 }
})

test('interior shell panels meet at faces without intersecting walls, floor or ceiling',()=>{
 for(const s of ALLEY_INTERIORS){const parts=interiorShell(s).map(p=>({...p,box:new THREE.Box3(new THREE.Vector3(...p.p).addScaledVector(new THREE.Vector3(...p.s),-.5),new THREE.Vector3(...p.p).addScaledVector(new THREE.Vector3(...p.s),.5))}))
  for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++){const size=parts[i].box.clone().intersect(parts[j].box).getSize(new THREE.Vector3());assert.ok(size.x*size.y*size.z<1e-7,s.id+' '+parts[i].id+'/'+parts[j].id)}
 }
})

test('sideways approaches still enter the expanded room and edge exits clear the open exterior door',()=>{
 for(const outer of ALLEY_SHOPS){const inner=ALLEY_INTERIORS.find(s=>s.id===outer.id)
  for(const x of [-outer.w/2+.6,0,outer.w/2-.6]){
   const before=point(outer,x,outer.d/2-1.55),after=point(outer,x,outer.d/2-1.65),arrival=alleyPortalTransition(before,after)
   assert.ok(arrival,outer.id+' enters at '+x);assert.equal(walkHeight(arrival.x,arrival.z,0,world),0)
  }
  for(const x of [-.95,.95]){
   const before=point(inner,x,inner.d/2-.4),goal=point(inner,x,inner.d/2-.3),step=movePlayer(before,goal.x-before.x,goal.z-before.z,world),arrival=alleyPortalTransition(before,step)
   assert.ok(arrival,outer.id+' exits at '+x);assert.equal(walkHeight(arrival.x,arrival.z,0,world),0,'exit does not land inside the exterior door')
  }
 }
})

test('actual furniture meshes clear walls, ceilings and each other, with routes from every shop entrance',async()=>{
 for(const s of ALLEY_INTERIORS){const mounted=await mountBookcase(Fixtures,{shop:s})
  try{const boxes=[];for(const f of shopFixtures(s)){
   const node=mounted.scene.getObjectByName('shop-fixture-'+s.id+'-'+f.id),b=new THREE.Box3().setFromObject(node);boxes.push({id:f.id,b})
   assert.ok(b.min.x>=-s.w/2+.11-1e-6&&b.max.x<=s.w/2-.11+1e-6&&b.min.z>=-s.d/2+.11-1e-6&&b.max.z<=s.d/2-.11+1e-6,s.id+'/'+f.id+' clears walls')
   assert.ok(b.min.y>=-.001&&b.max.y+SHOP_FLOOR_TOP<s.height-.08,s.id+'/'+f.id+' clears floor and ceiling')
   const sides=[[f.x-f.w/2-.65,f.z],[f.x+f.w/2+.65,f.z],[f.x,f.z-f.d/2-.65],[f.x,f.z+f.d/2+.65]]
   assert.ok(sides.some(([x,z])=>findClickPath(entry(s),point(s,x,z),world)),s.id+'/'+f.id+' has a usable approach')
  }
  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const size=boxes[i].b.clone().intersect(boxes[j].b).getSize(new THREE.Vector3());assert.ok(size.x*size.y*size.z<1e-5,s.id+' '+boxes[i].id+'/'+boxes[j].id+' do not overlap')}
  }finally{await mounted.dispose()}
 }
})

test('chocolate river blocks walking except on the bridge; garden paths and exits remain accessible',()=>{
 const s=ALLEY_INTERIORS.find(s=>s.kind==='candy')
 for(const x of [-8,-4,4,8]){const p=point(s,x,chocolateCenter(x));assert.equal(walkHeight(p.x,p.z,0,world),null)}
 const before=point(s,0,R.bridgeFront+.5),after=point(s,0,R.bridgeBack-.5)
 assert.ok(clearClickSegment(before,after,world));assert.ok(clearClickSegment(after,before,world))
 for(const goal of [[0,-10],[-2,-5.8],[5,-7.5],[7.5,-8.1],[-4.8,7.5]])assert.ok(findClickPath(entry(s),point(s,...goal),world),'garden route '+goal)
 for(const p of [...CANDY_TREES,...LOLLIPOPS]){const w=point(s,p.x,p.z);assert.equal(walkHeight(w.x,w.z,0,world),null,'plant trunks are solid')}
 assert.ok(candyBridgeLift(0,-2)>.1);assert.equal(candyBridgeLift(3,-2),0)
 const stepped=movePlayer(before,after.x-before.x,after.z-before.z,world);assert.ok(Math.hypot(stepped.x-after.x,stepped.z-after.z)<1e-7)
})

test('candy interior contains actual river, bridge, lollipops and three fruit-candy species',async()=>{
 const shop=ALLEY_INTERIORS.find(s=>s.kind==='candy'),mounted=await mountBookcase(Interior,{shop,season:'spring',time:'noon',artwork:false},{browser:true})
 try{for(const name of ['flowing-chocolate-river','chocolate-fountain','wafer-bridge','lollipop-meadow','fruit-candy-orange','fruit-candy-strawberry','fruit-candy-pear'])assert.ok(mounted.scene.getObjectByName(name),name)
  const b=new THREE.Box3().setFromObject(mounted.scene);assert.ok([...b.min,...b.max].every(Number.isFinite))
 }finally{await mounted.dispose()}
})

test('hanging fruit clears every canopy and remains visible from visitor eye height',async()=>{
 for(const fruit of ['orange','strawberry','pear']){const mounted=await mountBookcase(CandyTree,{item:{x:0,z:0,fruit}})
  try{const leaves=[],fruits=[];mounted.scene.traverse(o=>{if(o.name.startsWith('candy-canopy-'))leaves.push(o);if(o.name.startsWith('hanging-fruit-'))fruits.push(o)})
   assert.equal(fruits.length,10)
   for(const node of fruits){const box=new THREE.Box3().setFromObject(node),target=box.getCenter(new THREE.Vector3())
    for(const leaf of leaves)assert.ok(box.max.y+.12<new THREE.Box3().setFromObject(leaf).min.y,fruit+' clears leaves vertically')
    for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2]){const origin=new THREE.Vector3(Math.sin(angle)*7,1.65,Math.cos(angle)*7),distance=origin.distanceTo(target),ray=new THREE.Raycaster(origin,target.clone().sub(origin).normalize(),0,distance);assert.equal(ray.intersectObjects(leaves,false).length,0,fruit+' is not hidden by leaves from '+angle)}
   }
  }finally{await mounted.dispose()}
 }
})

test('all fifteen catalogue items have packaged illustrated artwork',async()=>{
 for(const s of ALLEY_SHOPS){assert.equal(ALLEY_CATALOG[s.kind].length,3);const bytes=await readFile(path.resolve('public',alleyProductImage(s.kind).replace(/^\//,'')));assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.ok(bytes.length>20000&&bytes.length<250000)}
})
