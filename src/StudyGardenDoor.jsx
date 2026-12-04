import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {CarvedBox as B} from './StorybookDecor.jsx'
import {STUDY_EXIT} from './eastMeadowLayout.js'
import {STUDY_GARDEN_DOOR as D,studyGardenLeafZ,advanceStudyGardenDoor} from './studyGardenDoor.js'
export default function StudyGardenDoor({door,playerPosition,unlocked}){
 const leaf=useRef()
 useFrame((_,dt)=>{if(door&&leaf.current)leaf.current.position.z=studyGardenLeafZ(advanceStudyGardenDoor(door,dt,playerPosition?.current,unlocked))})
 return <group>
  <B p={[D.x,3.06,STUDY_EXIT.z+1.05]} s={[.18,.12,4.35]} c="#544333"/>
  {[-1,1].map(side=><B key={side} p={[7.22,1.5,STUDY_EXIT.z+side*1.04]} s={[.22,3,.08]} c="#816b4d"/>)}
  <B p={[7.23,.015,STUDY_EXIT.z]} s={[.65,.03,2]} c="#a99b80"/>
  <group ref={leaf} position={[D.x,0,studyGardenLeafZ(door?.amount||0)]}>
   {[-1,1].map(side=><B key={side} p={[0,D.height/2,side*(D.width/2-.05)]} s={[.1,D.height,.1]} c="#425248"/>)}
   {[.12,.8,D.height-.06].map(y=><B key={y} p={[0,y,0]} s={[.1,y===.12?.24:.12,D.width]} c="#425248"/>)}
   <B p={[0,.46,0]} s={[.08,.56,D.width-.16]} c="#6d5843"/>
   <mesh position={[0,1.84,0]}><boxGeometry args={[.028,2.02,D.width-.18]}/><meshPhysicalMaterial color="#c6d9cf" transparent opacity={.13} roughness={.18} depthWrite={false}/></mesh>
   {[-1,1].map(side=><B key={side} p={[side*.105,1.18,-.76]} s={[.06,.27,.04]} c="#b39760" metal={.65}/>)}
  </group>
 </group>
}
