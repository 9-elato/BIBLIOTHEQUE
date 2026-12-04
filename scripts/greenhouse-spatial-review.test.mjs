import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {mountBookcase,THREE,visibleMeshes} from './bookcase-harness.mjs'
import {GARDEN_SOLIDS,GARDEN_LOW_LIGHTS,GARDEN_LEVEL,TROPICALS,HERBS,FLOWERS,FOUNTAIN,POND,greenhouseCeilingAt} from '../src/greenhouseLayout.js'
import {SEATS,startSitting,startStanding,advanceSeating} from '../src/seating.js'
import {walkHeight} from '../src/navigation.js'
import {findClickPath,clearClickSegment} from '../src/clickNavigation.js'
import {HERB_STATION} from '../src/quietLayout.js'
const dir=await mkdtemp(path.resolve('outputs/greenhouse-spatial-review-'))
after(()=>rm(dir,{recursive:true,force:true}))
const file=path.join(dir,'components.mjs')
await build({stdin:{contents:"export {Plant,Flowers,Water,Seat} from './src/Greenhouse.jsx';export {Lamp} from './src/GreenhouseAtmosphere.jsx';export {HerbTeaCorner} from './src/QuietSpaces.jsx';export {quietMotion} from './src/quietActivities.js'",resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent',plugins:[{name:'inspect-production-parts',setup(build){build.onLoad({filter:/[\\/]Greenhouse\.jsx$/},async({path:file})=>({contents:await readFile(file,'utf8')+'\nexport {Plant,Flowers,Water,Seat}',loader:'jsx'}))}}]})
const {Plant,Flowers,Water,Seat,Lamp,HerbTeaCorner,quietMotion}=await import(pathToFileURL(file).href)
const world={end:45,gateReady:true,entranceOpen:true,glassDoor:{open:true,amount:1}}
const box=n=>new THREE.Box3().setFromObject(n)
const rectContains=(r,b)=>b.min.x>=r[0]-1e-5&&b.max.x<=r[1]+1e-5&&b.min.z>=r[2]-1e-5&&b.max.z<=r[3]+1e-5

test('actual pot geometry including scale is contained by walking collision',async()=>{
 const plants=[...TROPICALS.map((p,i)=>({p,Component:Plant,id:'tropical-'+i})),...HERBS.map((p,i)=>({p:{...p,herb:true},Component:Flowers,id:'herb-'+i})),...FLOWERS.map(([x,z,type],i)=>({p:{x,z,type},Component:Flowers,id:'flower-'+i}))]
 for(const {p,Component,id} of plants){
  const mounted=await mountBookcase(Component,p)
  try{
   const pot=box(mounted.scene.children[0].children[0]).translate(new THREE.Vector3(p.x,0,p.z))
   const solid=GARDEN_SOLIDS.find(s=>s.id==='conservatory-'+id)
   assert.ok(rectContains(solid.rect,pot),id+' collision contains the rendered pot')
   assert.equal(walkHeight(p.x,p.z,GARDEN_LEVEL,world),null,id)
   if(Component===Plant){
    for(let t=0;t<=20;t+=2){
     mounted.advance(t);mounted.scene.updateMatrixWorld(true)
     const bounds=box(mounted.scene).translate(new THREE.Vector3(p.x,0,p.z))
     assert.ok(bounds.min.x> -5.29&&bounds.max.x<5.29,id+' clears side glazing')
     assert.ok(bounds.max.y<greenhouseCeilingAt(Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x))),id+' clears sloped roof')
    }
   }
  }finally{await mounted.dispose()}
 }
})

test('low lamp geometry clears nearby pots and has its own collision',async()=>{
 for(const [i,p] of GARDEN_LOW_LIGHTS.entries()){
  const mounted=await mountBookcase(Lamp,{position:[p.x,.42,p.z],kind:'low',on:true})
  try{
   const bounds=box(mounted.scene),solid=GARDEN_SOLIDS.find(s=>s.id==='conservatory-low-light-'+i)
   assert.ok(rectContains(solid.rect,bounds));assert.ok(Math.abs(bounds.min.y)<1e-5)
   for(const plant of TROPICALS){
    const r=.55*plant.scale
    const pot=new THREE.Box3(new THREE.Vector3(plant.x-r,0,plant.z-r),new THREE.Vector3(plant.x+r,.52*plant.scale,plant.z+r))
    assert.equal(bounds.intersectsBox(pot),false,plant.name+' / low light '+i)
   }
   assert.equal(walkHeight(p.x,p.z,GARDEN_LEVEL,world),null)
  }finally{await mounted.dispose()}
 }
})

test('water edge collision includes decorative coping and pond stones',async()=>{
 for(const pond of [false,true]){
  const p=pond?POND:FOUNTAIN,mounted=await mountBookcase(Water,{pond,active:false})
  try{
   const v=new THREE.Vector3()
   for(const mesh of visibleMeshes(mounted.scene)){
    const vertices=mesh.geometry.attributes.position
    for(let i=0;i<vertices.count;i++){
     v.fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld)
     if(v.y<.6)assert.ok(Math.hypot(v.x-p.x,v.z-p.z)<=p.outerRadius+1e-5,'stone extends beyond water collision')
    }
   }
  }finally{await mounted.dispose()}
 }
})

test('every greenhouse seat and tea station is reachable with safe sit/stand transitions',async()=>{
 const start={x:0,z:-9,level:GARDEN_LEVEL}
 for(const goal of [...SEATS.filter(s=>s.id.startsWith('conservatory-')).map(s=>({...s.entry,level:s.level})),HERB_STATION.approach]){
  for(const [from,to] of [[start,goal],[goal,start]]){
   const route=findClickPath(from,to,world);assert.ok(route,JSON.stringify(goal))
   let prev=from;for(const p of route){assert.ok(clearClickSegment(prev,p,world));prev=p}
  }
 }
 for(const seat of SEATS.filter(s=>s.id.startsWith('conservatory-'))){
  for(const character of ['fox','labrador','ghost','rabbit']){
   let state=startSitting({...seat.entry,level:seat.level,yaw:0,character},seat,world)
   assert.ok(state,seat.id)
   for(let i=0;i<40;i++){state=advanceSeating(state,.05,world).seating;assert.equal(Boolean(state.transitionBlocked),false,seat.id)}
   assert.equal(state.phase,'seated')
   state=startStanding(state,world)
   for(let i=0;i<100&&state;i++)state=advanceSeating(state,.05,world).seating
   assert.equal(state,null,seat.id+' exits')
  }
 }
})

test('herb cup leaves preparation table when held and returns on cancellation',async()=>{
 const mounted=await mountBookcase(HerbTeaCorner,{})
 try{
  const cup=mounted.scene.getObjectByName('Herb preparation cup')
  quietMotion.kind='quiet-herb'
  for(const stage of ['card','warm','leaves','ready','sipping','ready','card']){
   quietMotion.stage=stage;mounted.advance(1)
   assert.equal(cup.visible,!['ready','sipping'].includes(stage),stage)
  }
  quietMotion.stage='sipping';quietMotion.kind=null;mounted.advance(2)
  assert.equal(cup.visible,true)
 }finally{quietMotion.kind=null;quietMotion.stage='idle';await mounted.dispose()}
})
