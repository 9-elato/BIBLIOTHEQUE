import {Shape,Path} from 'three'
import {Text} from '@react-three/drei'
import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Box as B} from './GroundFloor'
import {SoftPad} from './CafeSoftSeat'
import {cinemaSeatMotion,POPCORN_PARK,POPCORN_TILT,COLA_PARK} from './cinemaActions.js'
// Open, lined wells. The bases line up with the props at the avatar's .65 m seat anchor.
function Armrest({side,code}){
 const tub=side>0,[x,base,z]=tub?POPCORN_PARK:COLA_PARK
 const y=base+.65,r=tub?.181:.11,depth=tub?.146:.107
 const plate=React.useMemo(()=>{
  const shape=new Shape(),hole=new Path()
  const left=tub?.54:-.93,right=tub?.984:-.545
  shape.moveTo(left,-.82);shape.lineTo(right,-.82);shape.lineTo(right,-.075);shape.lineTo(left,-.075);shape.closePath()
  hole.absarc(x,-z,r,0,Math.PI*2,true);shape.holes.push(hole)
  return shape
 },[tub,x,z,r])
 return <group>
  <SoftPad p={[side*.78,tub?.719:.794,0]} s={[.30,.36,1.68]} c="#403532"/>
  <SoftPad p={[side*.78,tub?.96:1.007,-.36]} s={[.31,tub?.26:.19,.88]} c="#594942"/>
  <mesh position={[0,y+.067-depth,0]} rotation={[-Math.PI/2,0,0]}>
   <extrudeGeometry args={[plate,{depth,bevelEnabled:false,curveSegments:20}]}/><meshStandardMaterial color="#382e2b"/>
  </mesh>
  <group position={[x,y,z]} name={tub?'popcorn-well':'cola-well'}>
   <mesh position={[0,-.012,0]} rotation={tub?POPCORN_TILT:[0,0,0]}><cylinderGeometry args={[r,r,.024,32]}/><meshStandardMaterial color="#0f1011"/></mesh>
   <mesh position={[0,.067-depth/2,0]}><cylinderGeometry args={[r-.002,r-.004,depth,32,1,true]}/><meshStandardMaterial side={2} color="#151719"/></mesh>
   <mesh position={[0,.067,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[r,.01,6,32]}/><meshStandardMaterial color="#c39962" metalness={.48}/></mesh>
  </group>
  {!tub&&code&&<group position={[-.74,1.024,.829]}>
   <B s={[.285,.123,.019]} c="#141412"/>
   <Text fontSize={.087} position={[0,0,.011]} color="#ffe3ae">{code}</Text>
  </group>}
 </group>
}
export default function CinemaRecliner({id,code}){
 const back=useRef(),foot=useRef()
 useFrame((_,dt)=>{const angle=cinemaSeatMotion.get(id)||0,k=1-Math.exp(-7*Math.min(dt,.1));back.current.rotation.x+=(-angle-back.current.rotation.x)*k;foot.current.position.y+=(.27+angle*.35-foot.current.position.y)*k;foot.current.position.z+=(.96+angle*.12-foot.current.position.z)*k})
 return <group><B p={[0,.115,0]} s={[1.4,.23,1.5]} c="#222323"/>
 <SoftPad p={[0,.48,0]} s={[1.6,.5,1.7]} c="#55483f" fabric="velvet" seam/>
 <group ref={back} position={[0,.65,-.58]}><SoftPad p={[0,.4,0]} s={[1.5,1.25,.4]} c="#66574b" fabric="velvet"/></group>
 <group ref={foot} position={[0,.27,.96]}><SoftPad p={[0,0,0]} s={[1.3,.24,.6]} c="#66574b" fabric="velvet"/></group>
 {[-1,1].map(side=><Armrest key={side} side={side} code={code}/>)}
 </group>
}
