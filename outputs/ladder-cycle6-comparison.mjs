import * as before from './ladder-before-cycle6.js'
import * as after from '../src/ladderSystem.js'
import {writeFileSync} from 'node:fs'
function run(api){
 const item=()=>({x:5,z:0,min:4,max:8,climb:{maxHeight:6.3}})
 const p={x:4,z:1.2,level:0},l=item();api.boardLadder(p,l,()=>true);api.advanceRider(p,.05,0,0,()=>true)
 const safeX=p.x;api.advanceRider(p,.05,0,0,x=>x<4.09||x>4.14)
 const obstruction={safeX,afterX:p.x,blocked:p.ladder.blocked}
 const q={x:4,z:1.2,level:0},m=item();api.boardLadder(q,m,()=>true);api.advanceRider(q,.05,0,0,()=>true)
 const cancelX=q.x;q.ladder.phase='descending';api.advanceRider(q,.05,0,0,()=>true)
 return {obstruction,cancel:{beforeX:cancelX,afterX:q.x,jump:q.x-cancelX}}
}
const report={before:run(before),after:run(after)}
writeFileSync('outputs/ladder-cycle6-comparison.json',JSON.stringify(report,null,2));console.log(report)
