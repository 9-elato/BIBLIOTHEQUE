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
export default function CandyFront({shop,time,season,snow,onOpen,player}){
 const open=openAt('bonbon',time),accent=({spring:'#ffadc2',summer:'#50cdc1',autumn:'#ed9340',winter:'#f3f3ff'})[season]
 const enter=e=>{e.stopPropagation();if(canReachEvent(e))onOpen('alley-'+shop.id)}
 return <group name={'alley-shop-'+shop.id} position={[shop.x,0,shop.z]} rotation={[0,shop.turn,0]}>
  <StaticBatch revision={season+time+snow}>
   <Box p={[0,-.07,0]} s={[8,.14,8]} c="#865449"/>
   <Box p={[0,3,-3.94]} s={[8,6,.18]} c={ink}/>
   <Cabinet p={[0,0,-3.1]} rows={3}/>
   <Box p={[0,4.52,4]} s={[8,2.45,.29]} c={ink}/>
   <Box p={[0,5.71,0]} s={[8.43,.21,8.52]} c={gold}/>
   {repeat(4,i=><Box key={i} p={[0,5.93+.32*i,0]} s={[8.32-i*.97,.35,8.38-i*.76]} c={snow?'#fff6ef':i%2?'#53333d':'#42212c'}/>)}
   <Tube p={[2.13,7.5,.88]} r={.41} h={2.4} c={ink}/>{[7.4,8.4,8.7].map(y=><Tube key={y} p={[2.13,y,.88]} r={.55} h={.14} c={gold}/>)}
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
  {sides.map(a=><group key={a}><Wheel p={[a*2.61,2.21,2.93]} scale={.67} rate={a*(open?.76:.08)}/>
   <Wheel p={[a*1.86,2.91,2.96]} scale={.33} c={mint} rate={-a*(open?1.52:.16)}/></group>)}
  {repeat(3,i=><Mist key={i} p={[2.13,8.68,.88]} rise={3.7+i*.4} width={.34} depth={.35} opacity={.42} count={5} color={drops[i]} size={1.4} wind={1.7} speed={open?.24:.1}/>)}
  <pointLight position={[0,2.49,3.68]} intensity={open?16:5} distance={9} color="#ffcb79"/>
  <Sign text={shop.name} sub={open?'CONFISERIE   •   CHOCOLATERIE':'마감 · 자유 관람'} position={[0,4.35,4.73]} width={4.65} height={1.19} color={ink} ink={cream} onClick={enter}/>
  <mesh position={[0,1.32,4.03]} onClick={e=>{e.stopPropagation();if(canReachEvent(e,2.82))window.dispatchEvent(new Event('library-interact'))}} userData={{noCameraCollision:true}}><planeGeometry args={[1.78,2.64]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
 </group>
}
