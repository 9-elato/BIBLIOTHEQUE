import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {performance} from 'node:perf_hooks'
import assert from 'node:assert/strict'
import {SEATS,nearbySeat} from '../src/seating.js'
import {interactionAt} from '../src/interactions.js'
function moduleUrl(file,sub={}){
 let code=readFileSync(file,'utf8').replace(/from '([^']+)'/g,(_,p)=>`from '${sub[p]||pathToFileURL(resolve('src',p)).href}'`)
 return 'data:text/javascript;base64,'+Buffer.from(code).toString('base64')
}
const oldSeatUrl=moduleUrl('outputs/seating-before-cycle1.js')
const oldSeat=(await import(oldSeatUrl)).nearbySeat
const oldInteraction=(await import(moduleUrl('outputs/interactions-before-cycle1.js',{'./seating.js':oldSeatUrl}))).interactionAt
const world={end:45,gateReady:true,entranceOpen:true}
const positions=SEATS.flatMap(s=>Array.from({length:17},(_,i)=>({x:s.entry.x+Math.cos(i*2.4)*i*.055,z:s.entry.z+Math.sin(i*2.4)*i*.055,level:s.level})))
const ui={world,bookcases:[],entranceOpen:true,gateReady:true}
for(const p of positions){
 assert.deepEqual(nearbySeat(p,world),oldSeat(p,world))
 assert.deepEqual(interactionAt(p,ui),oldInteraction(p,ui))
}
function bench(fn,points){
 for(let i=0;i<8;i++)for(const p of points)fn(p)
 const runs=[]
 for(let r=0;r<7;r++){const start=performance.now();for(let i=0;i<25;i++)for(const p of points)fn(p);runs.push(performance.now()-start)}
 runs.sort((a,b)=>a-b);return runs[3]
}
const cafe=positions.filter(p=>p.x<-16&&p.z>15&&p.z<31)
const report={date:new Date().toISOString(),positionsCompared:positions.length,units:'milliseconds, median of 7 batches of 25 passes; Node CPU only',allSeats:{before:bench(p=>oldInteraction(p,ui),positions),after:bench(p=>interactionAt(p,ui),positions)},cafe:{before:bench(p=>oldInteraction(p,ui),cafe),after:bench(p=>interactionAt(p,ui),cafe)}}
writeFileSync('outputs/interaction-cycle1-benchmark.json',JSON.stringify(report,null,2));console.log(report)
