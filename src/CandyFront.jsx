import React from 'react'
import {Box,Tube,Ring,Ball,StaticBatch,Sign,Lit,Strut,repeat,pi,sides,Mist} from './filmAlley/Kit.jsx'
import {ink,gold,cream,mint,drops,useMotion,Swirl,Cabinet,Jar,Wheel} from './CandyFactoryPrimitives.jsx'
import {openAt} from './filmAlley/places.js'
import {canReachEvent} from './interactionReach.js'

function Leaf({side,player,shop}){
 const ref=useMotion((door,t,dt)=>{
  const close=player?.current&&Math.hypot(player.current.x-shop.x+shop.d/2,player.current.z-shop.z)<3.55
  door.rotation.y+=((close?-side*1.48:0)-door.rotation.y)*Math.min(1,dt*7)
 })
 return <group ref={ref} position={[side*.93,0,3.94]}>
  <group position={[-side*.457,1.51,0]}>
   <Box s={[.91,3.02,.09]} c={ink}/><Box p={[0,.25,.05]} s={[.82,2.06,.04]} c={gold}/>
   <Box p={[0,.25,.083]} s={[.723,1.94,.04]} c="#753828"/>
   <Ring p={[0,.69,.122]} r={.278} t={.024} c={gold}/>
   <Ball p={[-side*.32,-.22,.18]} s={[.075,.075,.073]} c={gold}/>
  </group>
 </group>
}
// Keep the shop door at its original threshold. The twin production wings
// step back from the pavement, leaving the swinging doors and sightline clear.
function ClockWorks({open,snow,accent}){
 const brick='#743735',copper='#bd6b45',cap=snow?'#fff3e9':'#44232c'
 return <group name="confiserie-clockworks">
  <Box p={[0,8,0]} s={[8,5,6.7]} c={brick}/>
  {[7.03,10.39,10.68].map(y=><Box key={y} p={[0,y,0]} s={[8.4,.18,7]} c={y===10.39?gold:cap}/>)}
  <group position={[0,8.96,3.61]}>
   <Ball s={[1.73,1.73,.25]} c={ink}/>
   <Ring p={[0,0,.18]} r={1.51} t={.107} c={gold}/>
   <Lit p={[0,0,.19]} s={[1.41,1.41,.119]} c="#ffda98" power={open?.49:.16}/>
   {repeat(12,i=><group key={i} rotation={[0,0,i*pi/6]}>
    <Box p={[0,1.18,.32]} s={[.073,i%3?.23:.35,.042]} c={ink}/>
   </group>)}
   <Strut a={[0,0,.34]} b={[.83,.54,.34]} r={.052} c={ink}/><Strut a={[0,0,.34]} b={[-.48,.43,.34]} r={.07} c={ink}/>
   <Ball p={[0,0,.36]} s={[.138,.138,.08]} c={gold}/>
  </group>
  {sides.map(a=><group key={a}>
   <Box p={[a*6.2,4.55,-.2]} s={[4.5,9.1,7.57]} c={brick}/>
   {[.44,3.39,6.22,8.97,9.36].map(y=><group key={y}>
    <Box p={[a*6.21,y,-.2]} s={[4.59,.25,7.86]} c={y===9.36?cap:ink}/>
    <Box p={[a*6.21,y+.097,3.77]} s={[4.61,.058,.15]} c={gold}/>
   </group>)}
   {[4.23,8.14].map(x=><group key={x}>
    <Tube p={[a*x,4.61,3.76]} h={9.24} r={.15} c={copper}/>
    {repeat(6,i=><Tube key={i} p={[a*x,.72+i*1.67,3.76]} h={.102} r={.21} c={gold}/>)}
   </group>)}
   {repeat(3,i=>[5.35,7].map((x,j)=><group key={i+'-'+j} position={[a*x,1.52+i*2.79,3.64]}>
    <Ball p={[0,.57,0]} s={[.72,.75,.1]} c={gold}/>
    <Box p={[0,-.1,0]} s={[1.44,1.54,.17]} c={gold}/>
    <Ball p={[0,.57,.09]} s={[.61,.64,.093]} c={ink}/>
    <Box p={[0,-.08,.09]} s={[1.26,1.44,.13]} c={ink}/>
    <Lit p={[0,.17,.15]} s={[.54,.94,.07]} c={open?i===1?accent:'#ffc173':'#ac6256'} power={open?.74:.12}/>
    <Box p={[0,.16,.23]} s={[.065,1.98,.056]} c={ink}/>
    <Box p={[0,.47,.23]} s={[1.22,.065,.048]} c={ink}/>
   </group>))}
   <Tube p={[a*6.22,10.94,0]} h={3.07} r={.87} top={.63} c={brick}/>
   {repeat(5,i=><Tube key={i} p={[a*6.22,9.63+i*.69,0]} r={i===4?.91:.89-i*.05} h={i===4?.29:.105} c={i%2?copper:gold}/>)}
   <Swirl p={[a*6.24,3.68,4.12]} scale={1.36} c={a<0?mint:'#f67384'}/>
  </group>)}
 </group>
}
export default function CandyFront({shop,time,season,snow,onOpen,player}){
 const open=openAt('bonbon',time),accent=({spring:'#ffadc2',summer:'#50cdc1',autumn:'#ed9340',winter:'#f3f3ff'})[season]
 const enter=e=>{e.stopPropagation();if(canReachEvent(e))onOpen('alley-'+shop.id)}
 return <group name={'alley-shop-'+shop.id} position={[shop.x,0,shop.z]} rotation={[0,shop.turn,0]}>
  <StaticBatch revision={season+time+snow}>
   <ClockWorks open={open} snow={snow} accent={accent}/>
   <Box p={[0,-.07,0]} s={[8,.14,8]} c="#865449"/>
   <Box p={[0,3,-3.94]} s={[8,6,.18]} c={ink}/>
   <Cabinet p={[0,0,-3.1]} rows={3}/>
   <Box p={[0,4.52,4]} s={[8,2.45,.29]} c={ink}/>
   <Box p={[0,5.71,0]} s={[8.43,.21,8.52]} c={gold}/>
   {repeat(4,i=><Box key={i} p={[0,5.93+.32*i,0]} s={[8.32-i*.97,.35,8.38-i*.76]} c={snow?'#fff6ef':i%2?'#53333d':'#42212c'}/>)}
   {sides.map(a=><group key={a}>
    <Box p={[a*3.93,3,0]} s={[.17,6,8]} c="#5b2d2b"/>
    <Box p={[a*2.49,.39,4]} s={[3,.78,.25]} c={ink}/>
    {repeat(7,i=><Box key={i} p={[a*(1.14+.43*i),.4,4.14]} s={[.34,.48,.065]} c="#874535"/>)}
    {[1.04,3.87].map(x=><group key={x}><Tube p={[a*x,2.74,4.11]} h={5.5} r={.145} c="#643425"/>{[.2,.74,3.38,5.45].map(y=><Tube key={y} p={[a*x,y,4.11]} r={.195} h={.09} c={gold}/>)}</group>)}
    <group position={[a*2.46,2.08,4]}>
     <mesh><circleGeometry args={[1.28,48]}/><meshStandardMaterial color="#ffdfb4" transparent opacity={.12} depthWrite={false}/></mesh>
     <Ring r={1.31} t={.118} c={ink}/><Ring r={1.245} t={.043} c={gold} p={[0,0,.105]}/>
     {repeat(16,i=><Ball key={i} p={[1.32*Math.sin(pi*i/8),1.32*Math.cos(pi*i/8),.12]} s={[.046,.046,.046]} c={gold}/>)}
     <Box p={[0,-1.28,0]} s={[2.86,.13,1.6]} c={gold}/>
     {repeat(4,i=><Jar key={i} i={i+(a+1)} p={[i*.55-.82,-1.18,-.36]} scale={.59}/>)}
     <Box p={[0,-.44,-1.35]} s={[2.74,3.33,.11]} c="#311720"/>
    </group>
    <Swirl p={[a*3.64,2.23,4.56]} scale={.61} c={a<0?'#ec476a':mint}/>
    <Strut a={[a*2.57,4.35,4.39]} b={[a*3.28,4.35,4.39]} r={.15} tip={.67} c={accent}/>
    <Ball p={[a*2.34,4.35,4.37]} s={[.47,.65,.29]} c={gold}/>
   </group>)}
   <Box p={[0,4.35,4.25]} s={[4.83,1.32,.45]} c={gold}/>
   <Tube p={[0,3.22,4.24]} h={.37} top={.106} r={.23} c={gold} metal={.45}/><Ball p={[0,3,4.24]} s={[.074,.074,.074]} c={gold}/>
   <group name={'shop-seasonal-display-candy-'+season}>
    {repeat(19,i=><Lit key={i} p={[.41*(i-9),5.47,4.21]} s={[.092,.092,.092]} c={i%2?cream:accent} power={open?.72:.12}/>)}
   </group>
  </StaticBatch>
  {sides.map(a=><Leaf key={a} shop={shop} side={a} player={player}/>)}
  {sides.map(a=><group key={a}><Wheel p={[a*2.85,8.69,3.48]} scale={1.14} rate={a*(open?.44:.046)}/><Wheel p={[a*2.61,2.21,2.93]} scale={.67} rate={a*(open?.76:.08)}/>
   <Wheel p={[a*1.86,2.91,2.96]} scale={.33} c={mint} rate={-a*(open?1.52:.16)}/></group>)}
  {sides.map((a,i)=><Mist key={i} p={[a*6.22,12.51,0]} rise={3.7+i*.4} width={.34} depth={.35} opacity={.42} count={5} color={drops[i]} size={1.4} wind={1.7} speed={open?.24:.1}/>)}
  <pointLight position={[0,2.49,3.68]} intensity={open?16:5} distance={9} color="#ffcb79"/>
  <Sign text={shop.name} sub={open?'CONFISERIE   •   CHOCOLATERIE':'마감 · 자유 관람'} position={[0,4.35,4.73]} width={4.65} height={1.19} color={ink} ink={cream} onClick={enter}/>
  <mesh position={[0,1.32,4.03]} onClick={e=>{e.stopPropagation();if(canReachEvent(e,2.82))window.dispatchEvent(new Event('library-interact'))}} userData={{noCameraCollision:true}}><planeGeometry args={[1.78,2.64]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
 </group>
}
