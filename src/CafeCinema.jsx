import {CINEMA_ROOM,CINEMA_SEATS,cinemaHeight} from './cinemaRoomLayout.js'
import CinemaCarpet from './CinemaCarpet.jsx'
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
 return <group> <CinemaCarpet/>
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
 <B p={[CINEMA_ROOM.centerX,CINEMA_ROOM.screenY,CINEMA_ROOM.screen+.1]} s={[CINEMA_ROOM.screenWidth+.36,CINEMA_ROOM.screenWidth*9/16+.36,.12]} c="#111111"/>
 {[-1,1].map(side=><group key={side}>
  {[23.5,29,33.5,39,43,48.5].map(z=><group key={z} position={[-25+side*8.86,3.14,z]}>
   <B s={[.09,5.34,1.72]} c="#493c3a"/>
   <B p={[-side*.055,0,0]} s={[.024,5.34,.046]} c="#b79661"/>
  </group>)}
  <B p={[-25+side*8.77,.33,42]} s={[.15,.11,17]} c="#9b815b"/>
 </group>)}
 <CafeCinemaScreen config={config}/><CinemaSpeakers/>
 {CINEMA_LOCAL_CHAIRS.map(([x,z,y],i)=><group key={i} position={[x,y,z]} scale={[1/CAFE_SCALE,1,1/(CAFE_SCALE*.65)]}>
 <CinemaRecliner code={CINEMA_SEATS[i][0]} id={`cinema-recliner-${i}`}/>
 </group>)}
 <points userData={{noCameraCollision:true}}><bufferGeometry><bufferAttribute attach="attributes-position" args={[stars,3]}/></bufferGeometry><pointsMaterial color="#f1d8a5" size={.035} sizeAttenuation depthWrite={false}/></points>
 {[-32.3,-17.7].map(x=><group key={x} userData={{noCameraCollision:true}}>
  {Array.from({length:18},(_,i)=>{const z=22.6+i*1.55
   return <mesh key={i} position={[x,cinemaHeight(z)+.018,z]}>
    <BlenderPropGeometry kind="box" args={[.18,.026,.065]}/><meshBasicMaterial color="#ebc589"/>
   </mesh>})}
 </group>)}
 </group>
}
