import {mkdir,writeFile} from 'node:fs/promises'
import {Vector3,Matrix4} from 'three'
import {avatarHarness} from './avatar-motion-harness.mjs'
import {daybedHeight,DAYBED_QUILT_TOP} from '../src/daybedContact.js'

// Measure the mounted production meshes, including clothing/head/tail that
// the older torso-only support samples did not cover. Do not turn findings
// into passing assertions: this report also records remaining limitations.
const directory='outputs/avatar-motion-audit'
await mkdir(directory,{recursive:true})
const harness=await avatarHarness(),point=new Vector3(),inverse=new Matrix4(),results=[]
const names={ghost:['GHOST_OnePiece_Sheet'],fox:['Pear_body','Head_•_cream_cheek_mask','Plume_•_ivory_dipped_brush'],rabbit:['Pear_body','Head_•_cream_cheek_mask','Rabbit_tail'],labrador:[...Array.from({length:12},(_,i)=>'Body_material_'+i),'LabradorTail']}
try{for(const character of ['ghost','fox','labrador','rabbit']){
 const actor=await harness.mount(character,{amount:1})
 try{
  const daybed=[]
  for(const angle of [0,15,30,45,60,75,90]){
   actor.step({amount:1,recline:angle*Math.PI/180})
   const height=daybedHeight(angle*Math.PI/180,character),parts=[]
   for(const name of names[character]){
    const node=actor.scene.getObjectByName(name);if(!node)continue
    node.traverseVisible(mesh=>{if(!mesh.isMesh)return
     const p=mesh.geometry.attributes.position;let minimum=Infinity
     for(let i=0;i<p.count;i++)minimum=Math.min(minimum,point.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld).y+height)
     parts.push({name:mesh.name,material:mesh.material.name,minimumY:minimum,penetration:Math.max(0,DAYBED_QUILT_TOP-minimum)})
    })
   }
   daybed.push({angle,height,parts})
  }
  let cupInsideVertices=0,maximumInside=0
  for(const recline of [0,.42])for(let elapsed=0;elapsed<=3.8;elapsed+=.1){
   actor.step({amount:1,recline,cinema:true,snack:{kind:'cola',elapsed}},2)
   const cup=actor.scene.getObjectByName('Cinema cola');inverse.copy(cup.matrixWorld).invert();let inside=0
   for(const name of names[character])actor.scene.getObjectByName(name)?.traverseVisible(mesh=>{if(!mesh.isMesh)return
    const p=mesh.geometry.attributes.position,matrix=new Matrix4().multiplyMatrices(inverse,mesh.matrixWorld)
    for(let i=0;i<p.count;i++){point.fromBufferAttribute(p,i).applyMatrix4(matrix);if(point.y>.02&&point.y<.38&&Math.hypot(point.x,point.z)<.095)inside++}
   })
   cupInsideVertices+=inside;maximumInside=Math.max(maximumInside,inside)
  }
  results.push({character,daybed,cupInsideVertices,maximumInside})
 }finally{await actor.dispose()}
}}finally{await harness.dispose()}
await writeFile(`${directory}/contact-report.json`,JSON.stringify({quiltTop:DAYBED_QUILT_TOP,units:'scene metres',results},null,2))
for(const row of results)console.log(JSON.stringify({character:row.character,lying:row.daybed.at(-1).parts.filter(p=>p.penetration>.001).map(p=>({name:p.name,material:p.material,penetration:p.penetration})),cupInsideVertices:row.cupInsideVertices}))
