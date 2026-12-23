import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {clickables,visibleMeshes,mountBookcase,THREE} from './bookcase-harness.mjs'
import {REALMS,MANOR_STOPS,SKY_LEVEL,dreamFloor} from '../src/dream/atlas.js'
import {findClickPath} from '../src/clickNavigation.js'
import {animateGuardian,prepareGuardian} from '../src/dream/guardianMotion.js'

const bytes=await readFile('public/models/valley_guardian.glb')
const source=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
globalThis.__dreamGuardian=source
const nature=await readFile('public/models/voyage_nature.glb')
globalThis.__nature=await new GLTFLoader().parseAsync(nature.buffer.slice(nature.byteOffset,nature.byteOffset+nature.byteLength),'')
const cast=await readFile('public/models/story_characters.glb')
globalThis.__cast=await new GLTFLoader().parseAsync(cast.buffer.slice(cast.byteOffset,cast.byteOffset+cast.byteLength),'')
after(()=>{delete globalThis.__cast;delete globalThis.__nature;delete globalThis.__dreamGuardian})
const dir=await mkdtemp(path.resolve('outputs/dream-scenes-')),file=path.join(dir,'scene.mjs')
after(()=>rm(dir,{recursive:true,force:true}))
await build({stdin:{contents:`
 import React,{Suspense} from 'react'
 import Stage from './src/dream/DreamStage.jsx'
 export {default as Character} from './src/StoryCharacter.jsx'
 export {default as Attic} from './src/dream/AtticDiscoveries.jsx'
 export function Scene(props){return <Suspense fallback={null}><Stage {...props}/></Suspense>}
 `,resolveDir:process.cwd(),loader:'jsx'},outfile:file,bundle:true,format:'esm',platform:'node',packages:'external',logLevel:'silent',
 define:{'import.meta.env.BASE_URL':'"/"'},
 plugins:[{name:'local-guardian',setup(b){
  b.onLoad({filter:/[\\/]useLibraryModel\.js$/},()=>({contents:
   'export function useLibraryModel(url){if(url==="/models/story_characters.glb")return globalThis.__cast;if(url==="/models/voyage_nature.glb")return globalThis.__nature;if(url!=="/models/valley_guardian.glb")throw Error(url);return globalThis.__dreamGuardian}'
  }))
 }}]})
const {Scene,Attic,Character}=await import(pathToFileURL(file).href)

test('Erid and cemetery characters animate their own joints, leaving cached poses untouched',async()=>{
 const previous=globalThis.window
 globalThis.window=new EventTarget()
 try{
  for(const [name,joint,minHeight,maxHeight] of [
   ['Rocky','RockyArm',1.42,1.97],['Emily','EmilyBouquet',2.7,3.17],['Jack','JackHand',4.7,5.06]
  ]){
   const stage=await mountBookcase(Character,{name,x:0,z:0,yaw:0,player:{current:{x:0,z:2}}})
   try{
    const root=stage.scene.getObjectByName(name),moving=root.getObjectByName(joint)
    const source=globalThis.__cast.scene.getObjectByName(joint)
    assert.equal(moving.geometry,source.geometry)
    const rest=source.quaternion.clone()
    stage.advance(.25)
    const initial=moving.quaternion.clone()
    if(name==='Rocky'){
     assert.equal(root.children.filter(o=>o.name.startsWith('RockyLeg')).length,4)
     window.dispatchEvent(new CustomEvent('library-chime',{detail:[294,587,294]}))
    }
    if(name==='Emily')assert.ok(root.getObjectByName('EmilyVeil').material.transparent)
    for(let i=1;i<=30;i++){
     stage.advance(.25+i*.065)
     root.updateMatrixWorld(true)
     const box=new THREE.Box3().setFromObject(root,true)
     assert.ok(box.max.y>minHeight&&box.max.y<maxHeight,name+' height '+box.max.y)
     assert.ok(box.min.y>-.035&&box.min.y<.28,name+' ground '+box.min.y)
     if(i===7&&name==='Rocky')assert.ok(moving.rotation.x<-.08,'high note lifts the front arm')
    }
    assert.ok(initial.angleTo(moving.quaternion)>.01,name)
    assert.ok(source.quaternion.equals(rest))
   }finally{await stage.dispose()}
  }
 }finally{globalThis.window=previous}
})

test('folded and extended sails clear the ground, the cave roof and the castle steps',()=>{
 const step=3.88-1.74/2,castleX=REALMS.castle.stops.find(s=>s.id==='hatchling').x
 for(const small of [true,false]){
  const rig=prepareGuardian(source.scene,small)
  const span=new THREE.Box3()
  for(let i=0;i<96;i++){
   animateGuardian(rig,i/8,.125,{x:0,z:i<48?10:1},{x:0,z:0})
   rig.root.updateMatrixWorld(true)
   const right=new THREE.Box3().setFromObject(rig.parts.SailR,true)
   const left=new THREE.Box3().setFromObject(rig.parts.SailL,true)
   assert.ok(right.min.x>0&&Math.abs(left.min.x+right.max.x)<.001,'symmetric wing stroke')
   span.union(right)
  }
  assert.ok(span.min.y>0)
  if(small)assert.ok(castleX+span.max.x*.51<step)
  else assert.ok(span.max.y*1.82<8.04-2.4)
 }
})

// Work from the original mounted meshes, including the source geometry
// hidden after StaticBatch. The envelope of a room is not a solid box.
function checkPlacement(scene,objects,realm,stops){
 const entries=[],issues=new Set(),route=[]
 const [sx,sz]=REALMS[realm].spawn
 for(const stop of stops){
  let from={x:sx,z:sz,level:SKY_LEVEL}
  const path=findClickPath(from,{...stop.at,level:SKY_LEVEL},{realm,end:46,entranceOpen:true})
  assert.ok(path,stop.id+' has a route')
  for(const to of path){
   const count=Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.12)
   for(let j=0;j<count;j++){
    const t=j/count,x=from.x+(to.x-from.x)*t,z=from.z+(to.z-from.z)*t
    route.push({id:stop.id,visitor:new THREE.Box3(new THREE.Vector3(x-.19,SKY_LEVEL+.18,z-.19),new THREE.Vector3(x+.19,SKY_LEVEL+1.54,z+.19))})
   }
   from=to
  }
 }
 scene.traverse(group=>{
  if(!/^(fixture|building):/.test(group.name)&&!objects.includes(group))return
  const boxes=[]
  group.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh)return
   const box=new THREE.Box3().setFromObject(o,true)
   if(box.max.y<SKY_LEVEL+.12)return
   // Broad phase per mesh, then actual transformed triangles, so a round
   // table does not falsely block a path past a corner of its bounding box.
   const nearby=route.filter(({visitor})=>box.intersectsBox(visitor))
   if(nearby.length){
    const tri=new THREE.Triangle(),{index,attributes:{position}}=o.geometry
    const point=(v,i)=>v.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(o.matrixWorld)
    for(let i=0;i<(index||position).count;i+=3){
     point(tri.a,i);point(tri.b,i+1);point(tri.c,i+2)
     for(const {visitor,id} of nearby)if(visitor.intersectsTriangle(tri))issues.add('path to '+id+' / '+group.name)
    }
   }
   boxes.push(box)
  })
  if(realm==='hab'||realm==='city'){
   const centre=realm==='hab'?0:Math.round(group.getWorldPosition(new THREE.Vector3()).x/12)*12
   group.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh)return
    const p=new THREE.Vector3(),positions=o.geometry.attributes.position
    for(let i=0;i<positions.count;i++){
     p.fromBufferAttribute(positions,i).applyMatrix4(o.matrixWorld)
     const r=Math.hypot(p.x-centre,p.z,realm==='city'?p.y-SKY_LEVEL:0)
     if(r>(realm==='city'?4.99:7.79))issues.add('shell / '+group.name)
    }
   })
  }
  if(boxes.length)entries.push({name:group.name,boxes,building:group.name.startsWith('building:')})
 })
 if(realm==='city'){
  for(let x=-10;x<=10;x+=.125){
   assert.equal(dreamFloor('city',x,0,SKY_LEVEL),SKY_LEVEL)
   const beam=new THREE.Raycaster(new THREE.Vector3(x,SKY_LEVEL+1.53,0),new THREE.Vector3(0,1,0),0,.51)
   const shell=scene.getObjectsByProperty('name','Dome shell')
   assert.equal(beam.intersectObjects(shell,true).length,0,'overhead clearance at '+x)
  }
 }
 const joint=new THREE.Box3(),size=new THREE.Vector3()
 for(const [i,item] of entries.entries()){
  for(const other of entries.slice(i+1)){
   if(item.building&&other.building)continue
   for(const a of item.boxes)for(const b of other.boxes){
    if(!a.intersectsBox(b))continue
    joint.copy(a).intersect(b).getSize(size)
    if(Math.min(size.x,size.y,size.z)>.018)issues.add(item.name+' / '+other.name)
   }
  }
  for(const {id,at} of stops){
   const visitor=new THREE.Box3(new THREE.Vector3(at.x-.23,SKY_LEVEL+.18,at.z-.23),new THREE.Vector3(at.x+.23,SKY_LEVEL+1.64,at.z+.23))
   if(item.boxes.some(b=>b.intersectsBox(visitor)))issues.add(id+' approach / '+item.name)
  }
 }
 assert.ok(entries.length>=stops.length,realm+' missing fixtures')
 assert.deepEqual([...issues],[],realm+' overlap '+[...issues].join(', '))
}

for(const [realm,m] of Object.entries({manor:{stops:MANOR_STOPS},...REALMS})){
 test(realm+' · rendered landmarks have physical geometry, click handlers and valid animation frames',async()=>{
  const stage=await mountBookcase(realm==='manor'?Attic:Scene,{realm,player:{current:{x:0,z:0}},season:'winter',time:'night',weather:'snow'},{browser:realm==='storm'})
  try{
   const objects=clickables(stage.scene)
   assert.equal(objects.length,m.stops.length)
   stage.scene.updateMatrixWorld(true)
   if(['hab','city','snowwood','paris','cuba'].includes(realm))checkPlacement(stage.scene,objects,realm,m.stops)
   const sample=()=>{
    stage.scene.updateMatrixWorld(true)
    return visibleMeshes(stage.scene).map(n=>n.matrixWorld.elements.slice())
   }
   stage.advance(.1)
   const initial=sample()
   stage.advance(.32)
   const frame=sample()
   assert.ok(frame.every(matrix=>matrix.every(Number.isFinite)))
   if(['tower','valley','castle','cosmos'].includes(realm))assert.ok(frame.some((a,i)=>a.some((v,k)=>v!==initial[i][k])))
   if(realm==='valley'){
    const guardians=visibleMeshes(stage.scene).filter(n=>n.name==='Guardian')
    assert.equal(guardians.length,3)
    assert.equal(new Set(guardians.map(n=>n.geometry)).size,1)
    const keeper=stage.scene.getObjectByName('계곡의 수호자')
    const neck=keeper.getObjectByName('Neck'),rest=neck.rotation.x
    const wing=keeper.getObjectByName('SailR'),fold=wing.rotation.y
    await stage.render({realm,player:{current:{x:0,z:-3}},season:'summer',time:'noon',weather:'rain',dragonFlight:true})
    stage.advance(.55);stage.advance(1.2)
    assert.ok(neck.rotation.x<rest-.3&&wing.rotation.y<fold-.2,'visitor rouses the keeper')
    assert.equal(source.scene.getObjectByName('Neck').rotation.x,0,'cached pose stays untouched')
    assert.ok(sample().every(matrix=>matrix.every(Number.isFinite)))
   }
   for(const item of m.stops){
    const node=objects.find(n=>n.name===item.name)
    assert.ok(node,item.id)
    const p=node.getWorldPosition(new THREE.Vector3())
    assert.ok(p.distanceTo(new THREE.Vector3(item.x,item.level,item.z))<.001,item.id)
    assert.ok(visibleMeshes(node).length,item.id)
    if(realm!=='manor')assert.equal(p.y,SKY_LEVEL)
   }
  }finally{await stage.dispose()}
 })
}
