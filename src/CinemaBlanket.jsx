import React,{useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Matrix4,MathUtils} from 'three'
import {upholstery} from './cafeUpholstery.js'
import {fitCinemaBlanket} from './cinemaBlanket.js'
import {cinemaSnackMotion} from './cinemaActions.js'
export default function CinemaBlanket({model,character,pose,enabled}){
 const mesh=useRef(),geometry=useRef(),fittedProfile=useRef(),fittedModel=useRef(),opacity=useRef(0),inverse=useMemo(()=>new Matrix4(),[])
 const folds=useRef(null)
 const material=useMemo(()=>{const m=upholstery('#815060','knit').clone();m.transparent=true;return m},[])
 useEffect(()=>()=>{geometry.current?.dispose();material.dispose()},[material])
 useFrame((_,dt)=>{
  if(!mesh.current)return
  // Fireplace seats use the same body-fitted knit cloth automatically.
  const active=((enabled&&pose.current.cinema)||(pose.current.bookbar&&!pose.current.bookbar.cafe)||pose.current.seatId?.startsWith('lounge-'))&&!pose.current.bathing&&(pose.current.amount||0)>.985
  const profile=pose.current.bookbar&&!pose.current.bookbar.cafe?'bookbar':pose.current.seatId?.startsWith('lounge-')?'lounge':'cinema'
  if(active&&(!geometry.current||fittedProfile.current!==profile||fittedModel.current!==model)){mesh.current.parent.updateWorldMatrix(true,false);inverse.copy(mesh.current.parent.matrixWorld).invert();geometry.current?.dispose();geometry.current=fitCinemaBlanket(model,inverse,character,profile);mesh.current.geometry=geometry.current;fittedProfile.current=profile;fittedModel.current=model;material.color.set(profile==='bookbar'?'#642b3b':'#815060')}
  if(active&&profile==='cinema'){
   if(folds.current?.source!==geometry.current){
    const lower=fitCinemaBlanket(model,inverse,character,'cinema-snack')
    folds.current={source:geometry.current,rest:geometry.current.attributes.position.array.slice(),lower:lower.attributes.position.array.slice(),blend:-1};lower.dispose()
   }
   const f=folds.current,blend=cinemaSnackMotion(pose.current.snack).upright
   if(Math.abs(f.blend-blend)>1e-5){
    const attr=geometry.current.attributes.position
    for(let i=0;i<attr.array.length;i++)attr.array[i]=f.rest[i]+(f.lower[i]-f.rest[i])*blend
    attr.needsUpdate=true;geometry.current.computeVertexNormals();geometry.current.computeBoundingSphere();f.blend=blend
   }
  }
  opacity.current=MathUtils.damp(opacity.current,active?1:0,12,dt);material.opacity=opacity.current;mesh.current.visible=!!geometry.current&&opacity.current>.01
 },-.5)
 return <mesh ref={mesh} visible={false} material={material} receiveShadow userData={{noCameraCollision:true}}/>
}
