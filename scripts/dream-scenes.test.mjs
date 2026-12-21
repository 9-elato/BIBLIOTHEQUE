import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {clickables,visibleMeshes,mountBookcase,THREE} from './bookcase-harness.mjs'
import {REALMS,MANOR_STOPS,SKY_LEVEL} from '../src/dream/atlas.js'
import {animateGuardian,prepareGuardian} from '../src/dream/guardianMotion.js'

const bytes=await readFile('public/models/valley_guardian.glb')
const source=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
globalThis.__dreamGuardian=source
after(()=>{delete globalThis.__dreamGuardian})
const dir=await mkdtemp(path.resolve('outputs/dream-scenes-')),file=path.join(dir,'scene.mjs')
after(()=>rm(dir,{recursive:true,force:true}))
await build({stdin:{contents:`
 import React,{Suspense} from 'react'
 import Stage from './src/dream/DreamStage.jsx'
 export {default as Attic} from './src/dream/AtticDiscoveries.jsx'
 export function Scene(props){return <Suspense fallback={null}><Stage {...props}/></Suspense>}
 `,resolveDir:process.cwd(),loader:'jsx'},outfile:file,bundle:true,format:'esm',platform:'node',packages:'external',logLevel:'silent',
 define:{'import.meta.env.BASE_URL':'"/"'},
 plugins:[{name:'local-guardian',setup(b){
  b.onLoad({filter:/[\\/]useLibraryModel\.js$/},()=>({contents:
   'export function useLibraryModel(url){if(url!=="/models/valley_guardian.glb")throw Error(url);return globalThis.__dreamGuardian}'
  }))
 }}]})
const {Scene,Attic}=await import(pathToFileURL(file).href)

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

for(const [realm,m] of Object.entries({manor:{stops:MANOR_STOPS},...REALMS})){
 test(realm+' · rendered landmarks have physical geometry, click handlers and valid animation frames',async()=>{
  const stage=await mountBookcase(realm==='manor'?Attic:Scene,{realm,player:{current:{x:0,z:0}},season:'winter',time:'night',weather:'snow'})
  try{
   const objects=clickables(stage.scene)
   assert.equal(objects.length,m.stops.length)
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
