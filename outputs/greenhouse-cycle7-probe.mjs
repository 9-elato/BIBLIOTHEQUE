import {build} from 'esbuild'
import {mountBookcase,visibleMeshes,batches} from '../scripts/bookcase-harness.mjs'
await build({entryPoints:['src/Greenhouse.jsx'],bundle:true,platform:'node',format:'esm',packages:'external',outfile:'outputs/greenhouse-cycle7.mjs',logLevel:'silent'})
const {default:Greenhouse}=await import('./greenhouse-cycle7.mjs')
const context={beginPath(){},moveTo(){},lineTo(){},bezierCurveTo(){},quadraticCurveTo(){},stroke(){},fill(){},ellipse(){},createLinearGradient(){return {addColorStop(){}}}}
const p={time:'afternoon',weather:'sunny',event:'none',active:false}
const start=performance.now(),m=await mountBookcase(Greenhouse,p,{context,browser:true})
console.log({mountMs:performance.now()-start,meshes:visibleMeshes(m.scene).length,batches:batches(m.scene).length,vertices:visibleMeshes(m.scene).reduce((a,n)=>a+n.geometry.attributes.position.count,0)})
const ids=batches(m.scene).map(n=>n.uuid),then=performance.now();await m.render({...p,time:'evening'});console.log({switchMs:performance.now()-then,same:JSON.stringify(ids)===JSON.stringify(batches(m.scene).map(n=>n.uuid)),afterCount:batches(m.scene).length,newCount:batches(m.scene).filter(n=>!ids.includes(n.uuid)).length})
await m.dispose()

