import React,{useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Matrix4,MathUtils} from 'three'
import {upholstery} from './cafeUpholstery.js'
import {fitCinemaBlanket} from './cinemaBlanket.js'
export default function CinemaBlanket({model,character,pose,enabled}){
 const mesh=useRef(),geometry=useRef(),opacity=useRef(0),inverse=useMemo(()=>new Matrix4(),[])
 const material=useMemo(()=>{const m=upholstery('#815060','knit').clone();m.transparent=true;return m},[])
 useEffect(()=>()=>{geometry.current?.dispose();material.dispose()},[material])
 useFrame((_,dt)=>{
  if(!mesh.current)return
  const active=enabled&&pose.current.cinema&&(pose.current.amount||0)>.985
  if(active&&!geometry.current){mesh.current.parent.updateWorldMatrix(true,false);inverse.copy(mesh.current.parent.matrixWorld).invert();geometry.current=fitCinemaBlanket(model,inverse,character);mesh.current.geometry=geometry.current}
  opacity.current=MathUtils.damp(opacity.current,active?1:0,12,dt);material.opacity=opacity.current;mesh.current.visible=!!geometry.current&&opacity.current>.01
 },-.5)
 return <mesh ref={mesh} visible={false} material={material} receiveShadow userData={{noCameraCollision:true}}/>
}
