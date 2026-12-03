import {propGeometry} from './propGeometry.js'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import React,{useMemo,useEffect} from 'react'
import BlenderShell from './BlenderShell.jsx'
import * as THREE from 'three'
import {upholstery} from './cafeUpholstery'
function Piping({s,color}){
 const geometry=useMemo(()=>{const g=propGeometry('seat_piping'),pos=g.attributes.position,[w,h,d]=s,r=Math.min(w,d)*.12;for(let i=0;i<pos.count;i++){const morph=(v,size)=>Math.sign(v)*(size/2-r)+(v-Math.sign(v)*.38)*r/.12;pos.setXYZ(i,morph(pos.getX(i),w),pos.getY(i)+h*.34,morph(pos.getZ(i),d))}g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g},[...s]);useEffect(()=>()=>geometry.dispose(),[geometry]);return <mesh geometry={geometry}><meshStandardMaterial color={color} roughness={1}/></mesh>
}
export function SoftPad({p,s,c='#ddd1bc',fabric='linen',seam=false,dimple=0}){return <group position={p}><mesh><BlenderShell size={s} radius={Math.min(...s)*.3} soft dimple={dimple}/><primitive object={upholstery(c,fabric)} attach="material" dispose={null}/></mesh>{seam&&<Piping s={s} color={new THREE.Color(c).multiplyScalar(.78)}/>}</group>}
export default function CafeSoftSeat({floor=false,dark=false,privateBack=false}){const c=dark?'#66564c':'#e8dfcf';return <group><mesh position={[0,floor?.025:.115,0]}><BlenderPropGeometry kind="box" args={[1.06,floor?.05:.23,.82]}/><meshStandardMaterial color="#252724" roughness={.8}/></mesh><SoftPad p={[0,floor?.15:.43,0]} s={[1.2,floor?.2:.4,.96]} c={c} seam dimple={.018}/><SoftPad p={[0,floor?.38:privateBack?1.13:.95,.35]} s={[1.2,floor?.3:privateBack?1.16:.8,.27]} c={c}/>{!floor&&[-.49,.49].map(x=><SoftPad key={x} p={[x,.70,0]} s={[.22,.35,.9]} c={c}/>)}<SoftPad p={[.19,floor?.33:.85,.17]} s={[.37,.31,.15]} c={dark?'#a18d77':'#eee4d3'}/></group>}
