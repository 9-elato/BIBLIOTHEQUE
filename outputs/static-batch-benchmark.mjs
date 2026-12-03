import {performance} from 'node:perf_hooks'
import {Group,Mesh,SphereGeometry,MeshStandardMaterial,Float32BufferAttribute} from 'three'
import {batchStaticMeshes as before} from './staticMeshBatch-before.mjs'
import {batchStaticMeshes as after} from '../src/staticMeshBatch.js'
import {writeFileSync} from 'node:fs'
function makeScene(mode){
 const root=new Group(),geometry=new SphereGeometry(1,32,20),colors=new Float32Array(geometry.attributes.position.count*3).fill(.55)
 geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
 for(let i=0;i<360;i++){
  const material=new MeshStandardMaterial({roughness:.8,vertexColors:true});material.color.setRGB(.4+(i%3)*.1,.6,.3)
  const mesh=new Mesh(geometry,material),group=mode==='single'?i:mode==='mixed'?Math.floor(i/3):Math.floor(i/20)
  mesh.position.set(group*20+(i%3)*.2,1,1);root.add(mesh)
 }
 return root
}
function run(fn,root){const start=performance.now(),batch=fn(root),ms=performance.now()-start,stats={sourceCount:batch.sourceCount,batchCount:batch.batchCount};batch.dispose();return {ms,...stats}}
const report={type:'synthetic CPU batching benchmark; not browser FPS',scenes:{}}
for(const mode of ['single','mixed','dense']){
 const root=makeScene(mode),a=[],b=[]
 for(let i=0;i<4;i++){run(before,root);run(after,root)}
 for(let i=0;i<16;i++){if(i%2){b.push(run(after,root));a.push(run(before,root))}else{a.push(run(before,root));b.push(run(after,root))}}
 const median=rows=>rows.map(r=>r.ms).sort((x,y)=>x-y)[8]
 report.scenes[mode]={objects:360,baselineMs:median(a),updatedMs:median(b),sourceCount:b[0].sourceCount,batchCount:b[0].batchCount}
 report.scenes[mode].speedup=report.scenes[mode].baselineMs/report.scenes[mode].updatedMs
}
writeFileSync('outputs/static-batch-benchmark.json',JSON.stringify(report,null,2))
console.log(JSON.stringify(report,null,2))
