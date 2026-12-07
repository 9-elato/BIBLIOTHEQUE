import React,{createContext,useContext} from 'react'
import * as THREE from 'three'

export const AlleyMaterials=createContext({})
export function Box({p=[0,0,0],s,c='#87745d',rot=[0,0,0],glow,finish='wood',metal=0,name,userData}){
 const maps=useContext(AlleyMaterials)
 return <mesh name={name} userData={userData} position={p} rotation={rot} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c} bumpMap={metal?undefined:maps[finish]} bumpScale={finish==='plaster'?.018:.009} roughness={metal?.34:finish==='fabric'?.98:.84} metalness={metal} emissive={glow||'#000'} emissiveIntensity={glow?.7:0}/></mesh>
}
export const Ball=({p=[0,0,0],s=[1,1,1],c='#c4b49b',metal=0})=><mesh position={p} scale={s} castShadow><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color={c} roughness={metal?.3:.62} metalness={metal}/></mesh>
export const Tube=({p=[0,0,0],r,h,c='#c4b49b',top=r,rot=[0,0,0],metal=0,roughness=metal?.3:.65})=><mesh position={p} rotation={rot} castShadow receiveShadow><cylinderGeometry args={[top,r,h,18]}/><meshStandardMaterial color={c} roughness={roughness} metalness={metal}/></mesh>
export const Ring=({p=[0,0,0],r=.2,t=.025,c='#b69b68',rot=[0,0,0]})=><mesh position={p} rotation={rot}><torusGeometry args={[r,t,6,24]}/><meshStandardMaterial color={c} metalness={.5} roughness={.4}/></mesh>
export function Mug({color='#eee6d6'}){return <group><mesh position={[0,.13,0]}><cylinderGeometry args={[.13,.105,.26,16,1,true]}/><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={.3}/></mesh><Tube p={[0,.018,0]} r={.106} h={.035} c={color}/><Ring p={[.145,.14,0]} r={.075} t={.022} c={color}/></group>}
export function Pendant({p,color='#3a3834',suspension=.6}){return <group position={p} userData={{noCameraCollision:true}}><Tube p={[0,suspension/2,0]} r={.012} h={suspension} c={color}/><mesh><coneGeometry args={[.29,.24,20,1,true]}/><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={.55}/></mesh><Ball p={[0,-.07,0]} s={[.08,.08,.08]} c="#f3dbb1"/></group>}
