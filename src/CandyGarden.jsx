import React from 'react'
import {StaticBatch,Ball,repeat} from './filmAlley/Kit.jsx'
import {CANDY_TREES,CANDY_BEDS,LOLLIPOPS} from './alleyInteriorLayout.js'
import {CandyTree,SugarBed} from './CandyGardenDetails.jsx'
import CandyFactoryGarden from './CandyFactoryGarden.jsx'
import {Swirl,drops,useMotion} from './CandyFactoryPrimitives.jsx'
export {CandyTree}
export default function CandyGarden({focus}){
 const clouds=useMotion((g,t)=>g.children.forEach((o,i)=>{o.position.y=7.9+Math.sin(t*.31+i)*.48+i%2*1.45}))
 return <group name="candy-story-garden">
  <CandyFactoryGarden focus={focus}/>
  <group name="lollipop-meadow"><StaticBatch>
   {LOLLIPOPS.map(({x,z,height},i)=><Swirl key={i} p={[x,height,z]} c={drops[i%6]} scale={height/3.57} angle={Math.sin(i*5)*1.15}/>)}
  </StaticBatch></group>
  {CANDY_TREES.map(item=><CandyTree key={item.x} item={item}/>)}
  {CANDY_BEDS.map((bed,i)=><SugarBed key={bed.x} bed={bed} seed={i} focus={focus}/>)}
  <group ref={clouds}>{repeat(7,i=><group key={i} position={[Math.sin(i*2.29)*8,8,9-i*3]}>
   <StaticBatch>{repeat(7,j=><Ball key={j} p={[Math.sin(j)*1.69,Math.sin(j*4)*.54,Math.cos(j)*.92]} s={[1.42,1.13,1.32]} c={i%2?'#ffc3d9':'#ffeace'}/>)}</StaticBatch>
  </group>)}</group>
 </group>
}
