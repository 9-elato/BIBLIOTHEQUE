import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Box as B} from './GroundFloor'
import {CAFE_ENTRANCE,cafeLeafZ,advanceCafeEntrance} from './cafeEntrance.js'
export default function CafeEntranceDoor({door,playerPosition}){
 const left=useRef(),right=useRef()
 useFrame((_,dt)=>{
  if(!door)return
  const amount=advanceCafeEntrance(door,dt,playerPosition?.current)
  if(left.current)left.current.position.z=cafeLeafZ(-1,amount)
  if(right.current)right.current.position.z=cafeLeafZ(1,amount)
 })
 const {x,height,leafWidth}=CAFE_ENTRANCE
 return <group>
  <B p={[x,4.9,22.25]} s={[.26,.25,5.4]} c="#252a27"/>
  <B p={[x+.14,4.83,22.25]} s={[.04,.04,5.3]} c="#bca070"/>
  {[-1,1].map(side=><group key={side} ref={side<0?left:right} position={[x,0,cafeLeafZ(side,door?.amount||0)]}>
   {[-1,1].map(edge=><B key={edge} p={[0,height/2,edge*(leafWidth/2-.045)]} s={[.12,height,.09]} c="#252a27"/>)}
   {[.14,.9,height-.06].map(y=><B key={y} p={[0,y,0]} s={[.12,y===.14?.28:.12,leafWidth]} c="#252a27"/>)}
   <B p={[0,.53,0]} s={[.10,.6,leafWidth-.12]} c="#614832"/>
   <B p={[0,2.77,0]} s={[.035,3.58,leafWidth-.16]} c="#d7e5db" opacity={.12}/>
   {[-1,1].map(face=><B key={face} p={[face*.11,1.8,-side*.42]} s={[.07,.45,.035]} c="#bca070" metal={.6}/>)}
  </group>)}
 </group>
}
