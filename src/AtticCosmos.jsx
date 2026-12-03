import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {atticRoofY} from './atticLayout'
import React,{useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {CarvedBox as B,Folios} from './StorybookDecor'
export function cometSuspension(curve){
 const anchor=curve.getPoint(.55).applyAxisAngle(new THREE.Vector3(0,0,1),.15).add(new THREE.Vector3(.4,4.7,1.3))
 const top=atticRoofY(anchor.x)
 return {anchor,top,position:[anchor.x,(anchor.y+top)/2,anchor.z],size:[.012,top-anchor.y,.012]}
}
function Orb({p,r=.05,c='#c5a468'}){return <mesh position={p}><BlenderPropGeometry kind="sphere" args={[r,12,8]}/><meshStandardMaterial color={c} roughness={.65}/></mesh>}
export default function AtticCosmos({time,textures}){
 const night=['night','evening'].includes(time),moon=useRef(),light=useRef()
 const tail=useMemo(()=>new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(.45,.07,0),new THREE.Vector3(.9,.36,0),new THREE.Vector3(1.3,.42,0)]),[])
 const suspension=useMemo(()=>cometSuspension(tail),[tail])
 useFrame(({clock})=>{moon.current.rotation.z=.14+Math.sin(clock.elapsedTime*.3)*.05;light.current.intensity=(night?4:1.2)*(1+Math.sin(clock.elapsedTime*.15)*.12)})
 return <group>
  {[[2.85,5.45,-3.9]].map(([x,bottom,z])=>{const top=atticRoofY(x)-.08;return <B key={z} p={[x,(bottom+top)/2,z]} s={[.014,top-bottom,.014]} c="#ac9161"/>})}

  <B p={suspension.position} s={suspension.size} c="#ac9161"/>
  {/* All additions sit on existing furniture or above walking headroom. */}
  <mesh position={[0,1.10,-6.475]}><BlenderPropGeometry kind="plane" args={[7.7,2.0]}/><meshStandardMaterial map={textures.wallpaper} roughness={1}/></mesh>

  <group position={[2.85,3.95,-3.9]} rotation={[0,-.4,0]}><B p={[0,.75,0]} s={[.016,1.5,.016]} c="#9a8050"/><group ref={moon}><mesh rotation={[0,0,.85]}><BlenderPropGeometry kind="torus" args={[.34,.075,12,40,4.5]}/><meshStandardMaterial color="#f5d89a" emissive="#ffcc77" emissiveIntensity={night?1.6:.6}/></mesh><Orb p={[.12,-.05,0]} r={.035}/></group><pointLight ref={light} position={[0,-.1,.15]} color="#ffd396" distance={6}/></group>
  <group position={[.4,4.7,1.3]} rotation={[0,0,.15]}><mesh><BlenderPropGeometry kind="sphere" args={[.1,16,12]}/><meshStandardMaterial color="#dceaff" emissive="#94bfff" emissiveIntensity={night?2:.7}/></mesh><mesh><BlenderPropGeometry kind="comet_tail"/><meshStandardMaterial color="#c1d4f0" emissive="#9fb8e5" emissiveIntensity={.6}/></mesh></group>
 </group>
}
