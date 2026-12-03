import {performance} from 'node:perf_hooks'
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {advanceSpirit} from '../src/spiritSimulation.js'
import {movePlayer} from '../src/navigation.js'
import {steerSpirit,spiritClearance} from '../src/spiritAvoidance.js'
import {atticX} from '../src/atticLayout.js'
const source=execFileSync('git',['show','HEAD:src/PaperSpirits.jsx'],{encoding:'utf8'})
const body=source.slice(source.indexOf('  const s=state.current,[x,z]'),source.indexOf('  ref.current.position.set'))
const baseline=new Function('state','route','playerPosition','dt','index','movePlayer','steerSpirit','spiritClearance',body)
const routes=[{floor:0,points:[[-3.6,5],[-3.6,-3],[-1,-8],[0,-11]]},{floor:0,points:[[-10.3,5.8],[-14,5.8],[-17.7,5.8]]},{floor:7.2,points:[[8.2,3.8],[12.6,3.8],[12.6,-3.8]]},{floor:10.6,points:[[atticX(-15.6),3.5],[atticX(-15.6),-.8],[atticX(-13.6),-.8]]}]
const object={visible:true,parent:{visible:false}},player={current:{x:0,z:25,level:0}}
function run(updated){let calls=0;const states=routes.map(route=>({current:{x:route.points[0][0],z:route.points[0][1],level:route.floor,target:1,pause:0}})),move=(...args)=>{calls++;return movePlayer(...args)}
 const start=performance.now()
 for(let frame=0;frame<3600;frame++)for(let i=0;i<routes.length;i++){
  if(updated)advanceSpirit(states[i].current,routes[i],player.current,1/60,i,object,move)
  else baseline(states[i],routes[i],player,1/60,i,move,steerSpirit,spiritClearance)
 }
 return {ms:performance.now()-start,navigationCalls:calls}
}
for(let i=0;i<3;i++){run(false);run(true)}
const old=[],next=[]
for(let i=0;i<10;i++){old.push(run(false));next.push(run(true))}
const median=rows=>rows.map(r=>r.ms).sort((a,b)=>a-b)[5]
const report={type:'CPU simulation, 60 seconds at 60Hz, four spirits under a hidden interior; not FPS',baseline:{medianMs:median(old),navigationCalls:old[0].navigationCalls},updated:{medianMs:median(next),navigationCalls:next[0].navigationCalls}}
writeFileSync('outputs/spirit-hidden-benchmark.json',JSON.stringify(report,null,2));console.log(report)
