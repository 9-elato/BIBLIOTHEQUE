import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {clickables,visibleMeshes,mountBookcase,THREE} from './bookcase-harness.mjs'
import {REALMS,MANOR_STOPS,SKY_LEVEL} from '../src/dream/atlas.js'

const dir=await mkdtemp(path.resolve('outputs/dream-scenes-')),file=path.join(dir,'scene.mjs')
after(()=>rm(dir,{recursive:true,force:true}))
await build({stdin:{contents:`
 import React,{Suspense} from 'react'
 import Stage from './src/dream/DreamStage.jsx'
 export {default as Attic} from './src/dream/AtticDiscoveries.jsx'
 export function Scene(props){return <Suspense fallback={null}><Stage {...props}/></Suspense>}
 `,resolveDir:process.cwd(),loader:'jsx'},outfile:file,bundle:true,format:'esm',platform:'node',packages:'external',logLevel:'silent'})
const {Scene,Attic}=await import(pathToFileURL(file).href)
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
    await stage.render({realm,player:{current:{x:0,z:-3}},season:'summer',time:'noon',weather:'rain',dragonFlight:true})
    stage.advance(.55)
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
