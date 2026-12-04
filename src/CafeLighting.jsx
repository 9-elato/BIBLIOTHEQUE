import {GOODS_MOVE} from './cafeZoning.js'
import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {CAFE_LIGHTS,cafeLightProfile} from './cafeAtmosphere.js'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {Box as B} from './GroundFloor'

function SoftLight({fixture,profile}){
 const ref=useRef(),initialIntensity=useRef(profile[fixture.kind])
 // Time/weather changes fade instead of flashing across the room.
 useFrame((_,dt)=>{if(ref.current)ref.current.intensity+=(profile[fixture.kind]-ref.current.intensity)*(1-Math.exp(-Math.min(dt,.1)*3))})
 return <pointLight ref={ref} position={fixture.position} color={fixture.kind==='daylight'?profile.windowColor:'#ffe2b5'} intensity={initialIntensity.current} distance={fixture.distance} decay={2}/>
}
export default function CafeLighting({time,weather}){
 const profile=cafeLightProfile(time,weather)
 return <group>{CAFE_LIGHTS.map(f=><React.Fragment key={f.id}>
  <SoftLight fixture={f} profile={profile}/>
  {['wall','table'].includes(f.kind)&&<group position={f.position} rotation={[0,f.rotation||0,0]}>
   {f.kind==='wall'?<><B p={[0,0,-.26]} s={[.25,.55,.12]} c="#252a28"/><B p={[0,-.16,-.12]} s={[.06,.06,.3]} c="#a18b62"/></>:<><B p={[0,-.45,0]} s={[.23,.035,.23]} c="#292b29"/><B p={[0,-.24,0]} s={[.028,.42,.028]} c="#a18b62"/></>}
   <mesh><BlenderPropGeometry kind="cylinder" args={[.16,.20,.32,16,1,true]}/><meshStandardMaterial color="#f3e7d2" roughness={.94} emissive="#ffd7a0" emissiveIntensity={profile.practicalGlow} side={2}/></mesh>
  </group>}
 </React.Fragment>)}
 {/* Continuous undershelf diffuser, attached to the display's upper rail. */}
 <group position={GOODS_MOVE}><B p={[-22.75,3.07,15.88]} s={[4.7,.10,.24]} c="#3b3026"/>
 <B p={[-22.75,3.01,15.92]} s={[4.5,.025,.14]} c="#fff1d9" glow="#bca581"/>
 {[-25.05,-20.45].map(x=><B key={x} p={[x,2.21,15.75]} s={[.06,1.66,.09]} c="#69503a"/>)}
 </group></group>
}
