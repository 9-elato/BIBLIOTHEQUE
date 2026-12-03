import {miniatureMaterial} from './miniatureMaterials.js'
import {propGeometry} from './propGeometry.js'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import React,{useMemo,useEffect} from 'react'
import * as THREE from 'three'
import {upholstery} from './cafeUpholstery'
import {SoftPad} from './CafeSoftSeat'

// A continuous horseshoe back encloses a deep oval seat, on a dark swivel plinth.
export default function CafeLoungeChair(){
 const back=useMemo(()=>propGeometry('chair_back'),[]);useEffect(()=>()=>back.dispose(),[back])
 return <group>
  <mesh position={[0,.17,0]}><BlenderPropGeometry kind="cylinder" args={[.38,.43,.30,24]}/><meshStandardMaterial color="#282725" roughness={.72}/></mesh>
  <SoftPad p={[0,.45,0]} s={[1.16,.38,.96]} c="#e8dfcf" seam dimple={.018}/>
  <mesh geometry={back}><primitive object={upholstery('#ded3c0')} attach="material" dispose={null}/></mesh>
  <mesh position={[0,.93,.27]} scale={[.34,.24,.12]} rotation={[-.12,0,0]}><BlenderPropGeometry kind="sphere" args={[1,20,12]}/><primitive object={upholstery('#f1e9da')} attach="material" dispose={null}/></mesh>
 </group>
}
export function CafeSideTable({p,s}){
 const [w,h,d]=s
 const top=useMemo(()=>{const g=propGeometry('side_table_top');g.scale(w,1,d);return g},[w,d]);useEffect(()=>()=>top.dispose(),[top])
 return <group position={p}>
 <mesh geometry={top} position={[0,h/2-.012,0]}><primitive object={miniatureMaterial('#a68b65')} attach="material" dispose={null}/></mesh>
 <mesh position={[w*.12,-.02,0]} rotation={[0,0,-.12]}><BlenderPropGeometry kind="cylinder" args={[w*.13,w*.22,h-.10,16]}/><meshStandardMaterial color="#292826" roughness={.7}/></mesh>
 <mesh position={[0,-h/2+.035,0]} scale={[1,1,d/w]}><BlenderPropGeometry kind="cylinder" args={[w*.34,w*.37,.07,24]}/><meshStandardMaterial color="#292826" roughness={.7}/></mesh>
 </group>
}
