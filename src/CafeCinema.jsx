import {CINEMA_ROOM} from './cinemaRoomLayout.js'
import CinemaSpeakers from './CinemaSpeakers.jsx'
import CinemaLobbyDetails from './CinemaLobbyDetails.jsx'
import CinemaCurtain from './CinemaCurtain.jsx'
import CinemaPoster from './CinemaPoster.jsx'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import CinemaRecliner from './CinemaRecliner'
import {Text} from '@react-three/drei'
import React,{useContext,useMemo} from 'react'
import {CafeSignContext} from './cafeSignContext'
import {Box as B} from './GroundFloor'
import {CAFE_SCALE,CINEMA_LOCAL_CHAIRS} from './cafeExpansion'
import {upcomingScreenings} from './cafeData'
import {cafeFilmPosters} from './cinemaMedia.js'
import CafeCinemaScreen from './CafeCinemaScreen.jsx'
export function CinemaRoomShell(){
 const depth=CINEMA_ROOM.front-CINEMA_ROOM.back,center=(CINEMA_ROOM.front+CINEMA_ROOM.back)/2
 return <group> <B p={[-25,-.1,center]} s={[18,.2,depth]} c="#b2a087"/>
  <B p={[-30,6.5,14.5]} s={[2,.2,1.1]} c="#302d2a"/>
 <B p={[-25,6.5,center]} s={[18,.25,depth+.4]} c="#171a1e"/>
 {[-34,-16].map(x=><B key={x} p={[x,3.2,center]} s={[.15,6.4,depth]} c="#302d2a"/>)}
 {[CINEMA_ROOM.front].map(z=><B key={z} p={[-25,3.2,z]} s={[18,6.4,.15]} c="#302d2a"/>)}
 <B p={[-32.5,3.2,15]} s={[3,6.4,.2]} c="#302d2a"/><B p={[-22.5,3.2,15]} s={[13,6.4,.2]} c="#302d2a"/><B p={[-30,5.6,15]} s={[2,1.6,.2]} c="#302d2a"/>
</group>
}
export default function CafeCinema({config,Sign}){
 const open=useContext(CafeSignContext)
 const stars=useMemo(()=>new Float32Array(Array.from({length:78},(_,i)=>[-33+(i*73%137)/137*16,6.3,22.5+(i*37%113)/113*(CINEMA_ROOM.front-23)]).flat()),[])
 return <group position={[0,0,22.25]} scale={[1,1,.65]}>
 {Sign&&<Sign action="cafe-posters" text={'CINEMA · 상영표\n'+config.filmTitle+'\n'+upcomingScreenings(config.startTime)[0]+' · '+(config.startTime||'시작 시각 미정')+'\n클릭하여 상영 안내'} position={[-30,3,21.64]} rotation={[0,Math.PI,0]} size={[1.7,1.3]} dark compact/>}
 <Text position={[-23,5.8,21.64]} rotation={[0,Math.PI,0]} fontSize={.24} color="#f2e3ca">커튼을 열고 입장하세요</Text>
 <CinemaRoomShell/>
 <B p={[-29.5,3.2,21.85]} s={[9,6.4,.3]} c="#282625"/><B p={[-18.5,3.2,21.85]} s={[5,6.4,.3]} c="#282625"/>
 <B p={[-23,5.65,21.85]} s={[4,1.5,.3]} c="#282625"/>
 <CinemaCurtain/>
 <CinemaLobbyDetails onPrepare={open}/>
 {cafeFilmPosters(config).slice(0,6).map(({url,title},i)=><group key={url} position={[-27.4+i*2,4.65,15.12]} scale={[1/CAFE_SCALE,1,1]}><CinemaPoster url={url} title={title} onOpen={open}/></group>)}
 <B p={[-23,3.25,CINEMA_ROOM.screen+.1]} s={[CINEMA_ROOM.screenWidth+.36,CINEMA_ROOM.screenWidth*9/16+.36,.12]} c="#111111"/>
 {[-1,1].map(side=><group key={side}>
  {[23.1,26.8,32.3,37.83].map(z=><group key={z} position={[-25+side*8.86,3.14,z]}>
   <B s={[.09,5.34,1.72]} c="#493c3a"/>
   <B p={[-side*.055,0,0]} s={[.024,5.34,.046]} c="#b79661"/>
  </group>)}
  <B p={[-25+side*8.77,.33,30.6]} s={[.15,.11,16.5]} c="#9b815b"/>
 </group>)}
 <CafeCinemaScreen config={config}/><CinemaSpeakers/>
 {CINEMA_LOCAL_CHAIRS.map(([x,z,y],i)=><group key={i} position={[x,y,z]} scale={[1/CAFE_SCALE,1,1/(CAFE_SCALE*.65)]}>
 <CinemaRecliner id={`cinema-recliner-${i}`}/>
 </group>)}
 <mesh receiveShadow><bufferGeometry><bufferAttribute attach="attributes-position" args={[new Float32Array([-33.6,0,22.2,-16.4,0,22.2,-33.6,.36,23,-16.4,0,22.2,-16.4,.36,23,-33.6,.36,23,-33.6,.36,23,-16.4,.36,23,-33.6,.36,27,-16.4,.36,23,-16.4,.36,27,-33.6,.36,27,-33.6,.36,27,-16.4,.36,27,-33.6,0,27.8,-16.4,.36,27,-16.4,0,27.8,-33.6,0,27.8]),3]}/><bufferAttribute attach="attributes-normal" args={[new Float32Array(Array.from({length:18},()=>[0,1,0]).flat()),3]}/></bufferGeometry><meshStandardMaterial color="#66564b" roughness={1} side={2}/></mesh>
 <points userData={{noCameraCollision:true}}><bufferGeometry><bufferAttribute attach="attributes-position" args={[stars,3]}/></bufferGeometry><pointsMaterial color="#f1d8a5" size={.035} sizeAttenuation depthWrite={false}/></points>
 {[-30.8,-16.5].map(x=><mesh key={x} position={[x,.025,33.35]} rotation={[-Math.PI/2,0,0]} userData={{noCameraCollision:true}}><BlenderPropGeometry kind="plane" args={[.035,10.75]}/><meshBasicMaterial color="#bd965b"/></mesh>)}
 </group>
}
