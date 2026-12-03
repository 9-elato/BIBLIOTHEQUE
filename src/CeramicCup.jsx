import React from 'react'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {miniatureMaterial} from './miniatureMaterials.js'

// Blender primitives share a glazed surface; the rolled lip gives the open cup thickness.
export default function CeramicCup({height=.23,radius=.13,color='#f1e7d4'}){
 const material=miniatureMaterial(color,'ceramic'),h=height,r=radius,t=r*.055
 const mat=<primitive object={material} attach="material" dispose={null}/>
 return <group>
  <mesh position={[0,h/2,0]}><BlenderPropGeometry kind="cylinder" args={[r,r*.82,h,24,1,true]}/>{mat}</mesh>
  <mesh position={[0,.012,0]}><BlenderPropGeometry kind="cylinder" args={[r*.82,r*.82,.024,24]}/>{mat}</mesh>
  <mesh position={[0,h,0]} rotation={[Math.PI/2,0,0]}><BlenderPropGeometry kind="torus" args={[r-t,t,8,24]}/>{mat}</mesh>
  <mesh position={[r+.02,h*.52,0]}><BlenderPropGeometry kind="torus" args={[h*.26,r*.12,8,20]}/>{mat}</mesh>
  {[-1,1].map(sign=><mesh key={sign} position={[r*.96,h*.52+sign*h*.23,0]} scale={[.024,.02,.02]}><BlenderPropGeometry kind="sphere" args={[1,10,6]}/>{mat}</mesh>)}
 </group>
}
