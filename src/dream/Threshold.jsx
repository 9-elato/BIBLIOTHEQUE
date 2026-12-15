import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {MathUtils} from 'three'
import {Ball,Box,Post,Ring,Star,Sparkles,ink,gold,wood} from './Workshop.jsx'
import {lockHint,passage} from './discoveries.js'

export function Inspect({item,children,turn=item.turn||0}){
 return <group name={item.name} position={[item.x,0,item.z]} rotation={[0,turn,0]}
  onClick={e=>{e.stopPropagation();window.dispatchEvent(new CustomEvent('dream-object',{detail:item.id}))}}>
  {children}
 </group>
}
export function Threshold({item,state}){
 const leaf=useRef(),sigil=useRef(),portal=item.kind==='portal',locked=!!lockHint(item.id,state),ivy=item.id==='ivyDoor'
 const color=locked?'#997957':ivy?'#ffdf94':'#d7d0ff'
 useFrame(({clock},dt)=>{
  const open=passage.opening===item.id
  if(leaf.current)leaf.current.rotation.y=MathUtils.damp(leaf.current.rotation.y,open?-1.5:0,6,dt)
  sigil.current.rotation.z=Math.sin(clock.elapsedTime*.68)*.15
  sigil.current.scale.setScalar((open?1.8:1)+.085*Math.sin(clock.elapsedTime*2.4))
 })
 return <group scale={ivy?.87:1}>
 {[-1,1].map(k=><group key={k} position={[k*.886,0,0]}>
 <Post p={[0,1.05,0]} r={.115} h={2.1} c="#877561" m="stone"/>
 {[.13,1.96].map(y=><Post key={y} p={[0,y,0]} r={.17} h={.14} c={gold}/>)}
 {ivy&&Array.from({length:15},(_,i)=><Ball key={i} p={[.113*Math.sin(i*2.3),.14*i,.138]} r={.106} s={[1,1.65,.45]} rot={[0,0,i%2?.52:-.52]} c={i%3?'#406646':'#788957'}/>)}
 </group>)}
 <Ring p={[0,2.05,0]} rot={[0,0,0]} r={.88} w={.129} arc={Math.PI} c="#978270" m="stone"/>
 <Ring p={[0,2.05,.11]} rot={[0,0,0]} r={.89} w={.022} arc={Math.PI}/>
 {Array.from({length:9},(_,i)=><Star key={i} p={[Math.cos(i*.348+.18)*.89,2.05+Math.sin(i*.348+.18)*.89,.14]} r={i===4?.112:.046} c={color}/>)}
 <Box p={[0,1.02,-.12]} s={[1.62,2.04,.045]} c={portal?'#565690':ink} m={portal?'glass':undefined}/>
 <Ball p={[0,2.02,-.12]} s={[1,1,.07]} r={.806} c={ink} m={portal?'glass':undefined}/>
 {!portal&&<group ref={leaf} position={[-.8,0,0]}>
 {Array.from({length:8},(_,i)=>{const h=2.03+Math.sqrt(.62-((i-3.5)*.2)**2)
 return <Box key={i} p={[.1+i*.2,h/2,0]} s={[.193,h,.097]} c={i%2?'#674631':wood} m="wood"/>})}
 {[.35,1.81].map(y=><Box key={y} p={[.8,y,.057]} s={[1.55,.065,.039]} c={gold}/>)}
 <Ring p={[1.37,1.08,.13]} r={.101} w={.025} rot={[0,0,0]}/>
 </group>}
 <group ref={sigil} position={[0,1.42,.146]}>
 <Ring r={.307} rot={[0,0,0]} w={.014} c={color} m="lit"/><Star r={.258} c={color}/>
 </group>
 {!locked&&<><Sparkles p={[0,1.44,.25]} span={[1.5,2.8,.6]} count={22} color={color}/><pointLight position={[0,1.69,.46]} color={color} intensity={2.5} distance={3.6}/></>}
 </group>
}
