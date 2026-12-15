import React,{useRef,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import {artsSnapshot,subscribeArts} from './collection.js'
import {LOFT} from './plan.js'
export default function Costume({player,pose}){
 const root=useRef(),{outfit,jewel}=useSyncExternalStore(subscribeArts,artsSnapshot,artsSnapshot)
 useFrame(()=>{
  if(!root.current)return
  const {x,z,level}=player.current
  root.current.visible=Math.abs(level-LOFT)<.1&&x<24&&z>=13.2
  root.current.position.y=-(pose.current.amount||0)*.25
 })
 return <group ref={root} visible={false}>
  {outfit!=='none'&&<group position={[0,.789,0]} rotation={[0,Math.PI,0]}>
   <mesh><cylinderGeometry args={[.477,.647,outfit==='sage'?.41:.66,48,2,1,Math.PI*.27,Math.PI*1.46]}/><meshStandardMaterial color={({rose:'#bc6379',sage:'#7e957a',blue:'#677da3'})[outfit]} side={2}/></mesh>
   <mesh position={[0,outfit==='sage'?-.202:-.32,0]} rotation={[Math.PI/2,0,.85]}><torusGeometry args={[.646,.014,6,48,Math.PI*1.46]}/><meshStandardMaterial color="#e4bc7d"/></mesh>
  </group>}
  {jewel==='pearl'&&Array.from({length:22},(_,i)=><mesh key={i} position={[Math.sin(i*.2856)*.47,1.108+.14*Math.cos(i*.2856),Math.cos(i*.2856)*.49]}><sphereGeometry args={[.042,9,8]}/><meshStandardMaterial color="#ffebbc" roughness={.27}/></mesh>)}
  {jewel==='bow'&&[-1,1].map(a=><mesh key={a} position={[a*.11,1,-.496]} scale={[.145,.104,.054]} rotation={[0,0,a*.35]}><sphereGeometry args={[1,12,9]}/><meshStandardMaterial color="#782e4c"/></mesh>)}
 </group>
}
