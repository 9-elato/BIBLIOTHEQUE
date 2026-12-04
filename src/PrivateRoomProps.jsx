import React from 'react'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import MiniatureSurface from './MiniatureSurface.jsx'
import {miniatureMaterial} from './miniatureMaterials.js'

// All tabletop pieces stay within the existing .8 m table; no aisle blockers.
export default function PrivateRoomProps(){return <group userData={{noCameraCollision:true}}>
 <MiniatureSurface p={[-1.66,.647,.06]} s={[.22,.034,.30]} c="#354d40"/>
 <MiniatureSurface p={[-1.66,.667,.06]} s={[.20,.008,.28]} c="#eee5cf" kind="paper"/>
 <mesh position={[-1.48,.648,.06]} rotation={[Math.PI/2,0,.12]}><BlenderPropGeometry kind="cylinder" args={[.009,.009,.24,8]}/><meshStandardMaterial color="#bda06a" roughness={.7}/></mesh>
 <mesh position={[-1.29,.639,.16]}><BlenderPropGeometry kind="cylinder" args={[.115,.115,.018,24]}/><primitive object={miniatureMaterial('#957356','wood')} attach="material" dispose={null}/></mesh>
 <group position={[-1.29,.648,.16]}>
  <mesh position={[0,.065,0]}><BlenderPropGeometry kind="cylinder" args={[.074,.055,.13,24,1,true]}/><primitive object={miniatureMaterial('#eee5d3','ceramic')} attach="material" dispose={null}/></mesh>
  <mesh position={[0,.13,0]} rotation={[Math.PI/2,0,0]}><BlenderPropGeometry kind="torus" args={[.074,.006,8,24]}/><primitive object={miniatureMaterial('#eee5d3','ceramic')} attach="material" dispose={null}/></mesh>
  <mesh position={[.082,.07,0]}><BlenderPropGeometry kind="torus" args={[.031,.009,8,16]}/><primitive object={miniatureMaterial('#eee5d3','ceramic')} attach="material" dispose={null}/></mesh>
  <mesh position={[0,.115,0]} rotation={[-Math.PI/2,0,0]}><BlenderPropGeometry kind="circle" args={[.068,24]}/><meshStandardMaterial color="#745128" roughness={.35}/></mesh>
 </group>
 </group>}
