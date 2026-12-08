import CafeExhibition from './CafeExhibition.jsx'
import {UPPER_GUARDS} from './cafeUpperLayout.js'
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
export default function CafePrivateFloor({Sign,onOpen,time,weather,config={}}){const light=cafeLightProfile(time,weather);return <group position={[0,7.2,0]} name="BOOk expanded upper floor">
 {[[-48,-34.25,15,40.5],[-31.5,-16,15,40.5],[-34.25,-31.5,15,17.8],[-34.25,-31.5,30.8,40.5]].map(([l,r,n,s],i)=><B key={'floor'+i} p={[(l+r)/2,-.1,(n+s)/2]} s={[r-l,.2,s-n]} c="#78614c"/>)}
 <B p={[-39.75,6.5,27.75]} s={[16.5,.25,25.5]} c="#ece4d6"/>
 {[[15,32],[40.5,32]].map(([z,w])=><B key={z} p={[-32,3.2,z]} s={[w,6.4,.16]} c="#233e34"/>)}
 <B p={[-16,3.2,27.75]} s={[.16,6.4,25.5]} c="#233e34"/>
 {PRIVATE_ROOMS.map(r=><WindowWall key={r.id} x={-48} z={r.z} width={8.5} turn={Math.PI/2}/>)}
 {PRIVATE_WALL_RECTS.map(([l,r,n,s],i)=><B key={'wall'+i} p={[(l+r)/2,3.2,(n+s)/2]} s={[r-l,6.4,s-n]} c="#2d483b"/>)}
 {UPPER_GUARDS.map(([l,r,n,s],i)=><B key={'guard'+i} p={[(l+r)/2,.6,(n+s)/2]} s={[r-l,1.2,s-n]} c="#463d31"/>)}
 {PRIVATE_ROOMS.map(r=><group key={'light'+r.id} position={[-37.75,2.5,r.z+2]} rotation={[0,Math.PI/2,0]}><B p={[0,0,-.1]} s={[.24,.58,.12]} c="#a18a60"/><B p={[0,0,.06]} s={[.26,.42,.2]} c="#ecdfc5" glow="#b89c71"/><pointLight position={[0,.1,.3]} color="#ffe4bd" intensity={light.wall} distance={10} decay={2}/></group>)}
 <CafeExhibition config={config} Sign={Sign} onOpen={onOpen}/>
 <PrivatePantry onOpen={onOpen}/>
 {PRIVATE_ROOMS.map(r=><group key={r.id}>
  <PrivateCurtain room={r}/>
  <B p={[r.doorX,5.4,r.doorZ]} s={[.16,2,2.1]} c="#2d483b"/>
  <Sign text={r.name+'\n자유 이용 · 창가 소파'} position={[r.doorX+.1,2,r.doorZ+1.8]} rotation={[0,Math.PI/2,0]} size={[.9,.55]} compact dark action={{type:'cafe-sign',privateBooking:true,roomId:r.id}}/>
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
 <Sign text={'PRIVATE LOUNGE\n바다 · 숲 · 들판\n예약 없이 편안히 쉬세요'} position={[-36.5,2.4,15.15]} size={[1.8,.9]} dark compact action={{type:'cafe-sign',privateBooking:true}}/>
 </group>}
