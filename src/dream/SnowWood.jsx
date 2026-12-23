import React from 'react'
import VoyageNature from '../VoyageNature.jsx'
import {Falling} from './Sky.jsx'
import {firs} from './routes.js'
import StaticBatch from '../StaticBatch.jsx'
import {Ball,Post} from './Workshop.jsx'

const pines=firs.map(([x,z,h],i)=>[x,0,z,i*2.4,[.64+h*.051,h/5.58,.64+h*.051]])
export default function SnowWood({time,weather}){
 const snow=time==='night'?'#a4b9d9':'#e4eef9'
 return <>
 <VoyageNature model="SnowFir" plants={pines}/>
 {weather==='sunny'&&<Falling weather="snow" p={[0,0,-5]} span={[37,15,28]}/>}
 <StaticBatch revision={time}>
  <Post p={[0,-.4,0]} h={.8} r={33} c={snow} n={64}/>
  {firs.map(([x,z],i)=><Ball key={i} p={[x,-.12,z]} r={1} s={[1.34,.39,1.16]} c={snow}/>)}
  {Array.from({length:26},(_,i)=><group key={i} rotation={[0,i*2.4,0]}>
   <Ball p={[0,-.2,27]} r={1} s={[8,2+i%6,5]} c={snow}/>
  </group>)}
  {Array.from({length:17},(_,i)=><Ball key={i} p={[-.62-i*.116+(i%2)*.23,.008,2.51-i*.378]} r={.088} s={[1,.12,1.58]} c="#95a9bc"/>)}
 </StaticBatch></>
}
