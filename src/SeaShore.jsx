import React,{useEffect,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {B,Hoop,Orb,Rod,seq,ivory} from './arts/Decor.jsx'
import {Touch} from './between/Details.jsx'
import {byId} from './between/plan.js'
import {observe} from './between/journal.js'
import {BEACH,SEA_LEVEL} from './seaWalk.js'

function BeachFinds({found}){
 const {bottle,scallop,skim}=byId
 return <>
  <Touch id="scallop" position={[scallop.tx,BEACH.y+.035,scallop.tz]}>
   <group rotation={[-.5,.27,0]} scale={found.scallop?.58:1}>
    {seq(13,i=><group key={i} rotation={[0,(i-6)*.18,0]}>
     <Orb p={[0,.028,-.24]} s={[.064,.052,.22]} c={i%2?'#ffd8bc':'#d78272'}/>
    </group>)}
   </group>
   <Orb p={[.34,.035,.16]} s={[.12,.065,.14]} c="#b3a191"/>
  </Touch>
  <Touch id="bottle" position={[bottle.tx,BEACH.y+.14,bottle.tz]}>
   <group rotation={[-.38,0,1.22]}>
    <Rod p={[0,.26,0]} h={.47} w={.084} c="#367e76"/>
    <Orb p={[0,.08,0]} s={[.17,.18,.17]} c="#56a6a0"/>
    <Rod p={[0,-.07,0]} h={.41} w={.17} c="#498d82"/>
    <Rod p={[0,-.074,0]} h={.27} w={.174} c={ivory}/>
    <Rod p={[0,.5,0]} h={.12} w={.075} c="#af7f4e"/>
    <Hoop p={[0,.42,0]} w={.085} r={[Math.PI/2,0,0]} t={.024}/>
   </group>
  </Touch>
  <Touch id="skim" position={[skim.tx,BEACH.y,skim.tz]}>
   <B p={[0,.07,0]} s={[.72,.14,.46]} c="#705343"/>
   {seq(6,i=><Orb key={i} p={[(i%3-1)*.196,.184+.069*Math.floor(i/3),.036*Math.cos(i)]}
     s={[.14,.045,.113]} r={[0,i*1.8,0]} c={['#bbb3a4','#657e7c','#86766a'][i%3]}/>)}
  </Touch>
 </>
}
const hits=[.64,1.11,1.48,1.76,1.99],zAt=t=>-46.9-t*6.6
function SkippingStone(){
 const stone=useRef(),ripples=useRef(),age=useRef(Infinity)
 useEffect(()=>{
  const toss=()=>{if(age.current>2.1){age.current=0;observe('skim')}}
  window.addEventListener('sea-skip',toss)
  return ()=>window.removeEventListener('sea-skip',toss)
 },[])
 useFrame(({clock},dt)=>{
  if(age.current>3.35)return
  const t=age.current+=Math.min(.08,dt)
  const i=hits.findIndex(at=>at>t)
  stone.current.visible=i>=0
  if(i>=0){
   const start=hits[i-1]||0,u=(t-start)/(hits[i]-start)
   stone.current.position.set(-39.68,SEA_LEVEL+(i?0:1.39*(1-u))+4*u*(1-u)*.72**(i+1),zAt(t))
   stone.current.rotation.y=t*16
  }
  ripples.current.children.forEach((r,k)=>{
   const a=t-hits[k]
   r.visible=a>0&&a<1.24
   if(r.visible){
    const x=r.position.x,z=r.position.z,time=clock.elapsedTime
    r.position.y=SEA_LEVEL+.047+Math.sin(x*.22+z*.38-time*.65)*.12+Math.sin(-x*.51+z*.19-time*.91)*.055
    r.scale.setScalar(.12+a*(1.22-k*.086))
    r.material.opacity=.87*(1-a/1.24)
   }
  })
 })
 return <group userData={{noCameraCollision:true}}>
  <group ref={stone} visible={false}><Orb p={[0,0,0]} s={[.124,.045,.086]} c="#504335"/></group>
  <group ref={ripples}>{hits.map(t=><mesh key={t} visible={false} position={[-39.68,SEA_LEVEL+.103,zAt(t)]} rotation={[-Math.PI/2,0,0]}>
   <ringGeometry args={[.93,1,40]}/><meshBasicMaterial transparent depthWrite={false} color="#fafdf8"/>
  </mesh>)}</group>
 </group>
}
export default function BeachDetails({d}){
 return <><BeachFinds found={d.found}/><SkippingStone/></>
}
