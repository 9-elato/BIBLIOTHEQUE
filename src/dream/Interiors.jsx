import React from 'react'
import StaticBatch from '../StaticBatch.jsx'
import VoyageNature from '../VoyageNature.jsx'
import {Earth} from './Planets.jsx'
import {domes} from './routes.js'
import {Ball,Box,Post,Ring,Rod} from './Workshop.jsx'

const row=(n,draw)=>Array.from({length:n},(_,i)=>draw(i))
const steel='#606e79',ivory='#e0d7c2',signal='#ffdf99',green='#95c577',rust='#b85630'
function Hab(){
 return <StaticBatch>
  <Post p={[0,-.12,0]} r={8.15} h={.24} c={steel} n={48}/>
  <Post p={[0,5.05,0]} r={8.15} h={.3} c={ivory} n={48}/>
  {[2.5,4.8,7.52].map(r=><group key={r}>
   <Ring p={[0,4.72,0]} r={r} w={.08} c={signal} m="lit"/>
   <Ring p={[0,.01,0]} r={r} w={.025} c="#d5955c"/>
  </group>)}
  {row(24,i=><group key={i} rotation={[0,i*Math.PI/12,0]}>
   <Box p={[0,2.5,7.98]} s={[2.12,5,.16]} c={i%2?ivory:'#c6c2b9'}/>
   <Box p={[1.02,2.5,7.83]} s={[.13,5,.26]} c={steel}/>
   <Box p={[0,.37,7.79]} s={[2.12,.27,.14]} c={rust}/>
   <Rod a={[1,4.68,7.8]} b={[0,4.68,0]} r={.046} c={steel}/>
   {i%3===1&&<group position={[0,2.21,7.77]}>
    <Post rot={[1.57,0,0]} h={.14} r={.83} c="#934b3a"/>
    <Ring rot={[0,0,0]} p={[0,0,-.06]} r={.83} w={.092} c={steel}/>
    <Ball p={[0,.19,-.077]} r={.39} s={[1,1,.03]} c="#ffc78e" m="lit"/>
   </group>}
  </group>)}
  {[-2.53,0,2.53].map((z,i)=><group key={z} name={'fixture:bunk-'+i} position={[5,0,z]}>
   {[.39,1.85].map(y=><group key={y} position={[0,y,0]}>
    <Box s={[1.86,.18,2.41]} c={steel}/>
    <Box p={[0,.21,0]} s={[1.63,.28,2.26]} c={ivory}/>
    <Box p={[0,.38,-.83]} s={[1.36,.19,.44]} c="#fff7de"/>
    <Box p={[0,.38,.43]} s={[1.68,.13,1.38]} c={i===1?rust:'#527688'}/>
   </group>)}
   {[-1.2,1.2].map(end=><Box key={end} p={[0,1.52,end]} s={[2.02,3.04,.11]} c={ivory}/>)}
  </group>)}
  {row(3,j=><group key={j} name={'fixture:garden-'+j} position={[-4.91,0,j*2.05-2.61]}>
   <Box p={[0,.35,0]} s={[3.25,.7,1.84]} c="#b98561"/>
   <Box p={[0,.7,0]} s={[3.05,.06,1.66]} c="#563428"/>
   <Box p={[0,2.85,0]} s={[3.21,.12,1.21]} c="#ffe5dd" m="lit"/>
   {[-1.54,1.54].map(x=><Post key={x} p={[x,1.7,0]} r={.046} h={2.68} c={steel}/>)}
   <VoyageNature model="PotatoBloom" plants={row(15,i=>[(i%5)*.61-1.22,.72,.51*(Math.floor(i/5)-1),i*2.4,.8+.07*(i%3)])}/>
  </group>)}
  <group name="fixture:console"><Box p={[0,.51,-6.36]} s={[4.88,1,1.35]} c={ivory}/>
  {[-1.64,1.64].map(x=><group key={x} position={[x,1.08,-6.33]}>
   <Box p={[0,.53,0]} s={[1.25,1.06,.96]} c="#364556"/>
   {row(6,i=><Box key={i} p={[0,.14*i+.15,.49]} s={[1,.044,.03]} c={i===4?signal:steel} m={i===4?'lit':undefined}/>)}
  </group>)}
 </group></StaticBatch>
}
// Cut the lower belt and the meridians as well as the glass. The
// connecting tunnel has a 2.52-wide walk surface and a 2.9-high crown.
function DomeShell({centre}){
 const hub=centre===0
 const cut=geometry=>{
  if(geometry.userData.openings)return
  const p=geometry.attributes.position,indices=geometry.index.array,kept=[]
  for(let i=0;i<indices.length;i+=3){
   const triangle=[indices[i],indices[i+1],indices[i+2]]
   const opening=triangle.some(j=>p.getY(j)<2.92&&((Math.abs(p.getZ(j))<1.49&&p.getX(j)*centre<=0)||
    (hub&&p.getZ(j)>0&&Math.abs(p.getX(j))<1.22)))
   if(!opening)kept.push(...triangle)
  }
  geometry.setIndex(kept)
  geometry.userData.openings=true
 }
 return <group name="Dome shell" userData={{noCameraCollision:true,noBatch:true}}>
  <mesh><sphereGeometry args={[5,72,24,0,Math.PI*2,0,Math.PI/2]} onUpdate={cut}/>
   <meshStandardMaterial color="#aacbd8" transparent opacity={.13} side={2} depthWrite={false}/></mesh>
  {row(6,i=>{
   const start=(i===0&&centre<=0)?.66:0
   const end=(i===0&&centre>=0||hub&&i===3)?.66:0
   return <group key={i} rotation={[0,i*Math.PI/6,0]}>
    <Ring r={5} w={.066} c={ivory} rot={[0,0,start]} arc={Math.PI-start-end}/>
   </group>
  })}
  {!hub&&<Ring p={[0,1.7,0]} r={4.7} w={.053} c={steel} rot={[Math.PI/2,0,(centre>0?0:Math.PI)-.433]} arc={.866}/>}
  {[0,Math.PI].map(a=><group key={a} rotation={[0,a,0]}>
   {hub&&a===0?[.433,1.91].map(b=><Ring key={b} p={[0,1.7,0]} r={4.7} w={.053} c={steel} rot={[Math.PI/2,0,b]} arc={.80}/>):
    <Ring p={[0,1.7,0]} r={4.7} w={.053} c={steel} rot={[Math.PI/2,0,.433]} arc={Math.PI-.866}/>}
  </group>)}
  {[3.7,4.85].map(y=><Ring key={y} p={[0,y,0]} r={Math.sqrt(25-y*y)} w={.053} c={steel}/>)}
 </group>
}
function City(){
 return <>
 <Earth/>
 <StaticBatch>
  <Post p={[0,-1.62,0]} r={45} h={1} c="#777789" n={64}/>
  {row(22,i=><group key={i} rotation={[0,i*2.4,0]}>
   <Ball p={[0,-.74,21+i%5*3]} r={1} s={[5,1.2+i%3,3.2]} c={i%2?'#777487':'#8c8a96'}/>
  </group>)}
  {domes.map(x=><group key={x} position={[x,0,0]}>
   <Post p={[0,-.61,0]} r={5} h={1.22} c={x?'#758392':'#b0a695'} n={48}/>
   {[2,3.83,4.93].map(r=><Ring p={[0,.014,0]} r={r} w={.026} c={x?'#95fcf6':signal} key={r} m="lit"/>)}
   <DomeShell centre={x}/>
   <Ring p={[0,4.68,0]} r={1.54} w={.081} c="#fff2c6" m="lit"/>
   {[-1,1].map(k=><group key={k} position={[0,0,k*3.69]}>
    {row(4,i=>!x&&(i===1||i===2)?null:<group key={i} name={`fixture:locker-${x}-${k}-${i}`} position={[i*1.32-1.98,0,0]}>
     <Box p={[0,.47,0]} s={[1.27,.94,.75]} c={ivory}/>
     <Box p={[0,.62,-k*.39]} s={[.89,.17,.03]} c={x<0?green:steel}/>
     {x<0&&<VoyageNature model="LeafLettuce" plants={[[-.28,.94,0,i,1.05],[.28,.94,0,i+2,.97]]}/>}
    </group>)}
   </group>)}
  </group>)}
  {[-6,6].map(x=><group key={x} position={[x,0,0]} userData={{noCameraCollision:true,noBatch:true}}>
   <Box p={[0,-.235,0]} s={[4.4,.45,2.97]} c={steel}/>
   {row(8,i=><Box key={i} p={[i*.49-1.7,.004,0]} s={[.47,.015,2.5]} c={i%2?'#a5907c':'#b99d87'}/> )}
   <mesh position={[0,1.1,0]} rotation={[0,0,1.571]}><cylinderGeometry args={[1.81,1.81,4.24,24,1,true]}/><meshStandardMaterial color="#acd2ea" transparent opacity={.16} side={2} depthWrite={false}/></mesh>
   {row(7,i=><Ring key={i} p={[i*.66-2,1.1,0]} rot={[0,Math.PI/2,0]} r={1.8} w={.046} c={ivory}/>)}
   {[-1,1].map(k=><Box key={k} p={[0,.039,k*1.33]} s={[4.24,.068,.058]} m="lit" c="#91f2ff"/>)}
  </group>)}
 </StaticBatch></>
}
export default function Interiors({realm}){return realm==='hab'?<Hab/>:<City/>}
