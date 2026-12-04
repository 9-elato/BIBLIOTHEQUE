import PrivateSeatDetails from './PrivateSeatDetails.jsx'
import PrivateCurtain from './PrivateCurtain.jsx'
import PrivateRoomProps from './PrivateRoomProps.jsx'
import PrivatePantry from './PrivatePantry.jsx'
import ReadingLampGlow from './ReadingLampGlow.jsx'
import MiniatureSurface from './MiniatureSurface.jsx'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import React from 'react'
import {Box as B} from './GroundFloor'
import {SoftPad} from './CafeSoftSeat'
import {PRIVATE_ROOMS,CAFE_SCALE,PRIVATE_WALL_RECTS} from './cafeExpansion'
import {cafeLightProfile} from './cafeAtmosphere.js'
function WindowWall({x,z,width,turn=0}){return <group position={[x,0,z]} rotation={[0,turn,0]}>
 <B p={[0,.5,0]} s={[width,1,.16]} c="#233e34"/><B p={[0,5.55,0]} s={[width,1.7,.16]} c="#233e34"/>
 {[-1,1].map(a=><B key={a} p={[a*(width/2-.15),2.85,0]} s={[.3,3.7,.16]} c="#233e34"/>)}
 <mesh position={[0,2.85,0]}><BlenderPropGeometry kind="plane" args={[width-.6,3.7]}/><meshStandardMaterial color="#dbe8e4" transparent opacity={.05} depthWrite={false} side={2}/></mesh>
 <B p={[0,1.02,.03]} s={[width,.09,.3]} c="#a38c65"/>
 </group>}
export default function CafePrivateFloor({Sign,onOpen,time,weather}){const light=cafeLightProfile(time,weather);return <group position={[0,7.2,0]}>
 <B p={[-23.75,-.1,23]} s={[15.5,.2,16]} c="#78614c"/><B p={[-32.75,-.1,16.45]} s={[2.5,.2,2.7]} c="#78614c"/>
 <B p={[-25,6.5,23]} s={[18,.25,16]} c="#ece4d6"/>
 {/* The library-facing elevation is opaque; private views face away from it. */}
 <B p={[-25,3.2,15]} s={[18,6.4,.16]} c="#233e34"/>
 {[-34,-16].map(x=><group key={x}><B p={[x,3.2,19.5]} s={[.16,6.4,9]} c="#233e34"/><WindowWall x={x} z={27.5} width={7} turn={Math.PI/2}/></group>)}
 <B p={[-30.25,3.2,31]} s={[7.5,6.4,.16]} c="#233e34"/><B p={[-19.25,3.2,31]} s={[6.5,6.4,.16]} c="#233e34"/>
 <WindowWall x={-24.5} z={31} width={4}/>
 <B p={[-31.62,.55,24.2]} s={[.1,1.1,12.8]} c="#463d31"/>
 {PRIVATE_WALL_RECTS.map(([l,r,b,f],i)=>i===0?<group key={i}>
  {/* Opaque return hides the sea seat from the stair landing; lower glazing keeps the sea visible. */}
  <B p={[(l+r)/2,3.2,25.2]} s={[r-l,6.4,2.4]} c="#2d483b"/>
  <WindowWall x={(l+r)/2} z={28.7} width={4.6} turn={Math.PI/2}/>
 </group>:<B key={i} p={[(l+r)/2,3.2,(b+f)/2]} s={[r-l,6.4,f-b]} c="#2d483b"/>)}
 {/* Wall-mounted lighting keeps the stair landing and shared corridor readable. */}
 {[-30,-18].map(x=><group key={x} position={[x,2.5,15.24]}>
  <B p={[0,0,-.1]} s={[.24,.58,.12]} c="#a18a60"/>
  <B p={[0,0,.06]} s={[.26,.42,.20]} c="#ecdfc5" glow="#b89c71"/>
  <pointLight position={[0,.1,.3]} color="#ffe4bd" intensity={light.wall} distance={12} decay={2}/>
 </group>)}
 {PRIVATE_WALL_RECTS.slice(3).map(([l,r],i)=><B key={'skirting'+i} p={[(l+r)/2,.16,23.88]} s={[r-l,.24,.06]} c="#826b4b"/>)}
 <PrivatePantry onOpen={onOpen}/>
 {PRIVATE_ROOMS.map(r=><group key={r.id}>
  <PrivateCurtain room={r}/>
  <B p={[r.x,5.4,r.doorZ]} s={[1.4,2,.16]} c="#2d483b"/>
  <Sign text={r.name+'\n자유 이용 · 창가 소파'} position={[r.x+1.2,2,r.doorZ-.1]} rotation={[0,Math.PI,0]} size={[.9,.55]} compact dark action={{type:'cafe-sign',privateBooking:true,roomId:r.id}}/>
  <group position={[r.x,0,r.z]} rotation={[0,r.turn,0]} scale={[1/CAFE_SCALE,1,1/CAFE_SCALE]}>
   <mesh name={'Private rug '+r.id} position={[0,.012,.15]} rotation={[-Math.PI/2,0,0]} userData={{noCameraCollision:true}}><BlenderPropGeometry kind="plane" args={[3,3.4]}/><meshStandardMaterial color="#a5a18b" roughness={1}/></mesh>
   <B p={[0,.135,0]} s={[1.16,.27,1.18]} c="#292d27"/>
   <PrivateSeatDetails id={r.id}/><SoftPad p={[0,1.02,-.5]} s={[1.3,1,.3]} c="#3d5947" fabric="velvet"/>
   {[-.58,.58].map(x=><SoftPad key={x} p={[x,.7,0]} s={[.2,.45,1.3]} c="#344f3f" fabric="velvet" seam/>)}
   <SoftPad p={[-.55,.28,1.35]} s={[1,.56,.6]} c="#405b46" fabric="velvet" seam/>
   <MiniatureSurface p={[-1.5,.58,0]} s={[.8,.10,.8]} c="#73583e"/><B p={[-1.5,.28,0]} s={[.12,.56,.12]} c="#38352f"/>
   <PrivateRoomProps/>
   <group name={'Private lamp '+r.id} position={[-1.5,.63,-.24]}><ReadingLampGlow roomId={r.id}/><B p={[0,.015,0]} s={[.22,.03,.22]} c="#282b27"/><B p={[0,.22,0]} s={[.025,.4,.025]} c="#a38c65"/><mesh position={[0,.42,0]}><BlenderPropGeometry kind="cone" args={[.18,.22,16,1,true]}/><meshStandardMaterial color="#d7c8a7" emissive="#ad8952" emissiveIntensity={.3} roughness={1} side={2}/></mesh></group>
  </group>
 </group>)}
 <Sign text={'PRIVATE LOUNGE\n바다 · 숲 · 들판\n예약 없이 편안히 쉬세요'} position={[-28,2.4,15.15]} size={[1.8,.9]} dark compact action={{type:'cafe-sign',privateBooking:true}}/>
 </group>}
