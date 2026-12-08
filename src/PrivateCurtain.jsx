import React,{useMemo,useRef,useEffect} from 'react'
import {useFrame} from '@react-three/fiber'
import {PlaneGeometry,DoubleSide} from 'three'
import {Box as B} from './GroundFloor.jsx'
import {privateSnapshot} from './privateRest.js'
import {privateCurtains,curtainPanel,advancePrivateCurtain} from './privateCurtain.js'
import {upholstery} from './cafeUpholstery.js'

export default function PrivateCurtain({room}){
 const refs=useRef([]),amount=useRef(0)
 const geometry=useMemo(()=>{
  const g=new PlaneGeometry(1,4.32,24,1),p=g.attributes.position
  for(let i=0;i<p.count;i++)p.setZ(i,.027*Math.cos(p.getX(i)*Math.PI*12))
  g.computeVertexNormals();return g
 },[])
 useEffect(()=>()=>{geometry.dispose();privateCurtains.delete(room.id)},[geometry,room.id])
 useFrame((_,dt)=>{
  const s=privateSnapshot()
  amount.current=advancePrivateCurtain(amount.current,s.roomId===room.id&&s.ready,dt)
  privateCurtains.set(room.id,amount.current)
  for(const [i,side] of [-1,1].entries()){
   const p=curtainPanel(amount.current,side),mesh=refs.current[i]
   mesh.position.x=p.x;mesh.scale.x=p.width
  }
 })
 return <group name={'Privacy curtain '+room.id} position={[room.doorX-.16,0,room.doorZ]} rotation={[0,room.doorTurn,0]}>
  <B p={[0,4.43,0]} s={[2.6,.06,.07]} c="#a18a60"/>
  {[-1.2,1.2].map(x=><B key={x} p={[x,4.43,-.045]} s={[.07,.12,.2]} c="#a18a60"/>)}
  {[-1,1].map((side,i)=>{const p=curtainPanel(0,side);return <mesh key={side} ref={m=>refs.current[i]=m} position={[p.x,2.2,0]} scale={[p.width,1,1]} geometry={geometry}>
   <meshStandardMaterial color="#29483b" roughness={1} side={DoubleSide} bumpMap={upholstery('#29483b','linen').bumpMap} bumpScale={.002}/>
  </mesh>})}
 </group>
}
