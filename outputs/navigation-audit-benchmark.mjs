import {movePlayer as before} from './navigationBaseline.audit.js';
import {movePlayer as after} from '../src/navigation.js';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
const world={end:45,entranceOpen:true,gateReady:true};
const state={x:3,z:4,level:0,...Object.fromEntries(Array.from({length:80},(_,i)=>['state'+i,i]))};
for(let i=0;i<1000;i++){before(state,.06,-.06,world);after(state,.06,-.06,world)}
const bench=fn=>{const start=performance.now();let result;for(let i=0;i<25000;i++)result=fn(state,.06,-.06,world);return {ms:performance.now()-start,result}};
const results=[];for(let i=0;i<5;i++){const a=bench(before),b=bench(after);assert.deepEqual(a.result,b.result);results.push({before:a.ms,after:b.ms,speedup:a.ms/b.ms})}console.log(JSON.stringify(results,null,2));
// Same geometry and exact trajectories at all floors, including slide and stairs.
for(const level of [0,7.2,10.6,-5.2])for(let i=0;i<1500;i++){
 const p={x:-30+(i*17.21%90),z:-30+(i*13.71%65),level};
 const dx=Math.sin(i)*.3,dz=Math.cos(i)*.3;
 assert.deepEqual(after(p,dx,dz,world),before(p,dx,dz,world));
}
console.log('6000 deterministic before/after trajectories match');
