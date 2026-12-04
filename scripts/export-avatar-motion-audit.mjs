import {mkdir,writeFile} from 'node:fs/promises'
import {avatarHarness,exportAvatarScene} from './avatar-motion-harness.mjs'
const version=process.argv[2]||'after',directory=`outputs/avatar-motion-audit/${version}`
await mkdir(directory,{recursive:true})
const harness=await avatarHarness(),results=[]
const characters=process.argv[3]?.split(',')||['ghost','fox','labrador','rabbit']
const cases=[['standing',{}],['sitting',{amount:1}],['lying',{amount:1,recline:Math.PI/2}],['leaning',{amount:1,recline:.42}],['popcorn',{amount:1,cinema:true,snack:{kind:'popcorn',elapsed:.9}}],['cola',{amount:1,cinema:true,snack:{kind:'cola',elapsed:1.8}}],['leaning-cola',{amount:1,recline:.42,cinema:true,snack:{kind:'cola',elapsed:1.8}}],['carry',{amount:0}]]
try{
 for(const character of characters)for(const [action,pose] of cases){
  const actor=await harness.mount(character,pose,action==='carry'?{id:'audit-book',title:'Motion audit',pages:180,color:'#70816b'}:null)
  try{await exportAvatarScene(actor.scene,`${directory}/${character}-${action}.json`);results.push({character,action,file:`${character}-${action}.json`})}finally{await actor.dispose()}
 }
 await writeFile(`${directory}/manifest.json`,JSON.stringify({version,results,unimplemented:['crouch','umbrella-right','spread-arms']},null,2))
}finally{await harness.dispose()}
console.log(`Exported ${results.length} production avatar poses.`)
