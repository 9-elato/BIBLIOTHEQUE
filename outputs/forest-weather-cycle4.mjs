import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {performance} from 'node:perf_hooks'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import {seeded,windMaterial} from '../src/vegetationWind.js'
import {createForestTreeAssets} from '../src/forestTreeAssets.js'
const source=readFileSync('outputs/ForestTrees-before-cycle4.jsx','utf8')
const body=source.slice(source.indexOf('  const random=seeded(seed)'),source.indexOf('\n },[trees,seed,weather,uniforms])'))
const before=new Function('THREE','seeded','windMaterial','trees','seed','weather','uniforms',body)
const uniforms=()=>({clock:{value:0},strength:{value:0},detail:{value:1}})
const dispose=a=>['bg','lg','bm','lm','bd','ld'].forEach(k=>a[k].dispose())
const pack=colors=>{const a=new Float32Array(colors.length*3);colors.forEach((c,i)=>c.toArray(a,i*3));return a}
const digest=array=>createHash('sha256').update(Buffer.from(array.buffer,array.byteOffset,array.byteLength)).digest('hex')
const fixtures=[{trees:[[30,-5.5,-3]],seed:824},{trees:[[35,-5.5,15],[42,-5.5,22],[33,-5.5,17]],seed:997},{trees:[[-30,0,125],[-22,0,130]],seed:1170}]
const snapshots=[]
for(const f of fixtures){
 const current=createForestTreeAssets(f.trees,f.seed,uniforms())
 for(const weather of ['sunny','rain','snow']){
  const old=before(THREE,seeded,windMaterial,f.trees,f.seed,weather,uniforms())
  assert.deepEqual(current.b.map(m=>m.elements),old.b.map(m=>m.elements))
  assert.deepEqual(current.l.map(m=>m.elements),old.l.map(m=>m.elements))
  for(const key of ['bg','lg'])assert.deepEqual(current[key].attributes.plantRoot.array,old[key].attributes.plantRoot.array)
  assert.deepEqual(weather==='snow'?current.snowColors:current.colors,pack(old.colors))
  dispose(old)
 }
 snapshots.push({...f,leaves:current.l.length,branches:current.b.length,colors:digest(current.colors),snowColors:digest(current.snowColors),leafMatrices:digest(new Float64Array(current.l.flatMap(m=>m.elements))),roots:digest(current.lg.attributes.plantRoot.array)})
 dispose(current)
}
const f=fixtures[1],current=createForestTreeAssets(f.trees,f.seed,uniforms()),target=new Float32Array(current.colors.length)
function bench(run){const results=[];for(let round=0;round<8;round++){const t=performance.now();for(let i=0;i<40;i++)run(i);if(round)results.push(performance.now()-t)}return results.sort((a,b)=>a-b)[3]}
const oldTime=bench(i=>dispose(before(THREE,seeded,windMaterial,f.trees,f.seed,i%2?'snow':'sunny',uniforms())))
const newTime=bench(i=>target.set(i%2?current.snowColors:current.colors))
const report={snapshots,benchmark:{description:'Node CPU, 40 weather toggles, 3-tree cell, median of 7 after warmup; excludes GPU upload',beforeMs:oldTime,afterMs:newTime}}
writeFileSync('outputs/forest-weather-cycle4.json',JSON.stringify(report,null,2));console.log(report);dispose(current)
