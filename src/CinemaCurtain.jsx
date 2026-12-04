import React,{useEffect,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Box as B} from './GroundFloor.jsx'
import {cinemaCurtain} from './cafeExpansion.js'
import {CINEMA_CURTAIN_LAYOUT as layout} from './cinemaCurtainLayout.js'
import {canReachEvent} from './interactionReach.js'

export default function CinemaCurtain(){
 const left=useRef(),right=useRef()
 useFrame((_,dt)=>{
  const targets=cinemaCurtain.open?layout.open:layout.closed,k=1-Math.exp(-5*Math.min(dt,.1))
  if(left.current){left.current.position.x+=(targets[0]-left.current.position.x)*k;right.current.position.x+=(targets[1]-right.current.position.x)*k}
  cinemaCurtain.clear=Boolean(left.current&&left.current.position.x<layout.open[0]+.1)
 })
 useEffect(()=>()=>{cinemaCurtain.open=false;cinemaCurtain.clear=false},[])
 return <group>
  <B p={[-23,layout.railY,layout.z]} s={[8.4,.08,.08]} c="#a58b60"/>
  {[-26.5,-19.5].map(x=><B key={x} p={[x,layout.railY,21.64]} s={[.07,.10,.34]} c="#a58b60"/>)}
  <group onClick={e=>{e.stopPropagation();if(canReachEvent(e))cinemaCurtain.open=true}}>
   {[left,right].map((ref,side)=><group key={side} ref={ref} name={'Cinema curtain '+side} position={[layout.closed[side],0,layout.z]}>
    {Array.from({length:10},(_,i)=><B key={i} p={[-.9+i*.2,2.7,Math.sin(i)*.08]} s={[.22,5.3,.13]} c={i%2?'#59443a':'#49362f'}/>)}
   </group>)}
  </group>
 </group>
}
