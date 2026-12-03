import MiniatureSurface from './MiniatureSurface.jsx'
import React from 'react'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {Box as B} from './GroundFloor'
import {upholstery} from './cafeUpholstery.js'
import {KEYRING_DISPLAY} from './cafeGoodsDisplay.js'
import {canReachEvent} from './interactionReach.js'
function Ring({p,r,rotation=[0,0,0]}){return <mesh position={p} rotation={rotation}><BlenderPropGeometry kind="torus" args={[r,.008,6,16]}/><meshStandardMaterial color="#a58a55" metalness={.65} roughness={.38}/></mesh>}
export default function CafeKeyringDisplay({onSelect}){
 return <group position={KEYRING_DISPLAY.position} onClick={e=>{e.stopPropagation();if(canReachEvent(e))onSelect(KEYRING_DISPLAY.name)}}>
 {/* A freestanding walnut hanger: its base rests on the counter, not in mid-air. */}
 <MiniatureSurface p={[0,-1.17,-.72]} s={[.58,.06,.24]} c="#69503a"/>
 <B p={[0,-.40,-.72]} s={[.035,1.48,.035]} c="#a58a55"/>
 <B p={[0,.34,-.34]} s={[.035,.035,.76]} c="#a58a55"/>
 <Ring p={[0,.275,0]} r={.065}/>
 {[0,1,2].map(i=><Ring key={i} p={[0,.19-i*.032,0]} r={.022} rotation={[0,i%2*Math.PI/2,0]}/>)}
 <mesh position={[0,-.015,0]} scale={[.13,.16,.085]}><BlenderPropGeometry kind="sphere" args={[1,16,10]}/><primitive object={upholstery('#f1e7d5','plush')} attach="material" dispose={null}/></mesh>
 <mesh position={[0,-.14,0]}><BlenderPropGeometry kind="cone" args={[.19,.25,16]}/><primitive object={upholstery('#f1e7d5','plush')} attach="material" dispose={null}/></mesh>
 {[-2,-1,0,1,2].map(i=><mesh key={i} position={[i*.067,-.255,.008]} scale={[.058,.035,.075]}><BlenderPropGeometry kind="sphere" args={[1,10,6]}/><primitive object={upholstery('#f1e7d5','plush')} attach="material" dispose={null}/></mesh>)}
 {[-1,1].map(i=><mesh key={i} position={[i*.042,.016,.083]} scale={[.014,.023,.009]}><BlenderPropGeometry kind="sphere" args={[1,8,6]}/><meshStandardMaterial color="#292724" roughness={.9}/></mesh>)}
 </group>
}
