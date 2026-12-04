import React from 'react'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {atticRoofY} from './atticLayout.js'
export default function AtticSpaceDetails({time}){const glow=['night','evening'].includes(time)?.7:.16;return <group userData={{noCameraCollision:true}}>
 {[-1.1,-.4,.4,1.1].map((x,i)=>{const y=3.65+(i%2)*.32,top=atticRoofY(x)-.1;return <group key={x}>
 <mesh position={[x,(y+top)/2,2.15]}><BlenderPropGeometry kind="cylinder" args={[.007,.007,top-y,8]}/><meshStandardMaterial color="#aa9875"/></mesh>
 <mesh position={[x,y,2.15]}><BlenderPropGeometry kind="sphere" args={[i===2?.19:.13,20,12]}/><meshStandardMaterial color={['#dfcfaa','#789aab','#c7af7d','#938ca3'][i]} roughness={.7} emissive="#b9c5df" emissiveIntensity={glow}/></mesh>
 {i===2&&<mesh position={[x,y,2.15]} rotation={[1.2,.2,.2]}><BlenderPropGeometry kind="torus" args={[.28,.012,8,32]}/><meshStandardMaterial color="#dbc28e" roughness={.6}/></mesh>}
 </group>})}
 {Array.from({length:9},(_,i)=><mesh key={i} position={[4.045,1.75+(i%3)*.16,-.2+i*.2]} rotation={[0,Math.PI/2,0]}><BlenderPropGeometry kind="sphere" args={[.018,8,6]}/><meshStandardMaterial color="#eee2bb" emissive="#ecd7a3" emissiveIntensity={glow}/></mesh>)}
 </group>}
