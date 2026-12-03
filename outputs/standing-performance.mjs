import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import * as after from '../src/seating.js'
import {FURNITURE} from '../src/navigation.js'
const source=execFileSync('git',['show','9002214:src/seating.js'],{encoding:'utf8'}).replaceAll("from './","from '../src/")
writeFileSync(new URL('./before-seating.mjs',import.meta.url),source)
const before=await import('./before-seating.mjs')
const seat=after.SEATS.find(s=>s.id==='basement-sofa-east')
const state={phase:'seated',seat,origin:{x:seat.entry.x+.7,z:seat.entry.z,level:seat.level,yaw:0}}
const blocker={id:'perf-exit',floor:seat.level,rect:[seat.entry.x+.29,seat.entry.x+.31,seat.entry.z-.07,seat.entry.z+.07]}
FURNITURE.push(blocker)
try{
 const results=[]
 for(const module of [before,after]){
 let probes=0;const world={end:45,gateReady:true,entranceOpen:true,get ladders(){probes++;return []}}
 const result=module.startStanding(state,world);const one=probes
 const samples=[];for(let r=0;r<7;r++){const t=performance.now();for(let n=0;n<100;n++)module.startStanding(state,world);samples.push(performance.now()-t)}
 results.push({floorProbes:one,medianMs:samples.slice(2).sort((a,b)=>a-b)[2],result})
 }
 const report={same:JSON.stringify(results[0].result)===JSON.stringify(results[1].result),before:results[0].floorProbes,after:results[1].floorProbes,medianMs:results.map(r=>r.medianMs)}
 writeFileSync(new URL('./standing-performance.json',import.meta.url),JSON.stringify(report,null,2));console.log(report)
}finally{FURNITURE.splice(FURNITURE.indexOf(blocker),1)}
