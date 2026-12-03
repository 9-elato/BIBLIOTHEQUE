import {build} from 'esbuild'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {writeFile} from 'node:fs/promises'
import path from 'node:path'
const modules=[]
for(const before of [true,false]){
 const file=path.resolve('outputs/seat-probe-'+(before?'before':'after')+'.mjs')
 await build({entryPoints:['src/seating.js'],outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent',plugins:before?[{name:'baseline',setup(b){b.onLoad({filter:/[\\/](seating|navigation)\.js$/},args=>({contents:execFileSync('git',['show','fc900a6:src/'+path.basename(args.path)],{encoding:'utf8'}),loader:'js',resolveDir:path.resolve('src')}))}}]:[]})
 modules.push(await import(pathToFileURL(file).href))
}
const world={end:45,gateReady:true,entranceOpen:true},queries=[]
for(const seat of modules[1].SEATS)for(let i=0;i<20;i++)queries.push([seat.entry,{x:seat.entry.x+Math.sin(i*2.4)*.9,z:seat.entry.z+Math.cos(i*2.4)*.9},seat.level,world])
const result=modules.map(m=>queries.map(q=>m.seatGroundPathClear(...q)))
if(JSON.stringify(result[0])!==JSON.stringify(result[1]))throw Error('query results differ')
const samples=[[],[]]
for(let pass=0;pass<9;pass++)for(const i of [pass%2,1-pass%2]){
 const start=performance.now();for(let j=0;j<12;j++)for(const q of queries)modules[i].seatGroundPathClear(...q)
 if(pass>1)samples[i].push(performance.now()-start)
}
const report={queries:queries.length,same:true,repeats:12,medianMs:samples.map(a=>a.sort((x,y)=>x-y)[3])}
console.log(JSON.stringify(report));await writeFile('outputs/seat-probe-performance.json',JSON.stringify(report,null,2))
