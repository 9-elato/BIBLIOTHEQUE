import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {performance} from 'node:perf_hooks'
import assert from 'node:assert/strict'
import {SEATS,startStanding,seatGroundPathClear} from '../src/seating.js'
const source=readFileSync('outputs/seating-before-cycle7.js','utf8').replace(/from '([^']+)'/g,(_,p)=>`from '${pathToFileURL(resolve('src',p)).href}'`)
const before=(await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).startStanding
const world={end:45,gateReady:true,entranceOpen:true}
const states=SEATS.flatMap(seat=>Array.from({length:17},(_,i)=>({seat,phase:'seated',origin:{x:seat.entry.x+Math.cos(i*2.4)*i*.055,z:seat.entry.z+Math.sin(i*2.4)*i*.055,level:seat.level,yaw:.6},elapsed:1.05,duration:1.05})))
for(const state of states)assert.deepEqual(startStanding(state,world),before(state,world))
const direct=states.filter(s=>seatGroundPathClear(s.seat.entry,s.origin,s.seat.level,world))
function bench(fn){const results=[];for(let round=0;round<8;round++){const t=performance.now();for(let i=0;i<25;i++)for(const s of direct)fn(s,world);if(round)results.push(performance.now()-t)}return results.sort((a,b)=>a-b)[3]}
const report={equivalentStates:states.length,directStates:direct.length,description:'Node CPU, 25 passes across valid direct exits, median 7 after warmup; not browser FPS',beforeMs:bench(before),afterMs:bench(startStanding)}
writeFileSync('outputs/standing-cycle7-benchmark.json',JSON.stringify(report,null,2));console.log(report)
