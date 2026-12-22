import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Hull} from './Rowboat.jsx'
import {factoryRoom,shopPoint} from './villageLayout.js'
import {CHOCOLATE_DOCK as dock} from './candyFactoryLayout.js'
import {CHOCOLATE_RIVER as river} from './alleyInteriorLayout.js'
import {cruisePoint,cruisePose,cruiseSpeed,VOYAGE_LENGTH} from './chocolateVoyage.js'
import {canReachEvent} from './interactionReach.js'
import {Box,Tube,Ring,StaticBatch,Sign,Lit,repeat,sides,pi} from './filmAlley/Kit.jsx'
import {gold,cream,ink} from './CandyFactoryPrimitives.jsx'

function Landing(){
 return <group position={[dock.x,0,0]} name="bonbon-landing">
  <StaticBatch>
   {repeat(11,i=><Box key={i} p={[0,-.055-i*.169,6.44-i*.255]} s={[2.61,.16,.28]} c={i%2?'#854836':'#af6541'}/>)}
   <Box p={[0,-1.76,3.96]} s={[4.97,.28,.64]} c={ink}/>
   {sides.map(a=><group key={a}>
    <Tube p={[a*2.19,-1.74,4.06]} r={.11} h={1.89} c={gold}/>
    <Lit p={[a*2.19,-.78,4.06]} s={[.14,.21,.14]} c="#ffcc79"/>
    <Tube p={[a*1.24,.51,6.37]} r={.084} h={1.18} c={gold}/>
   </group>)}
   <Sign position={[1.24,1.64,6.37]} text="초콜릿 강 유람선" sub="선착장  ·  BONBON EXPRESS" width={2.79} height={.87} color={ink} ink={cream}/>
  </StaticBatch>
 </group>
}
function Paddle({wheel}){
 return <group ref={wheel} position={[0,.39,.49]}>
  <StaticBatch>{sides.map(a=><group key={a} position={[a*1.08,0,0]}>
   <Tube h={.17} r={.42} c="#a33246" rot={[0,0,pi/2]}/>
   <Ring r={.4} t={.04} c={gold} rot={[0,pi/2,0]} p={[a*.1,0,0]}/>
   {repeat(10,i=><group key={i} rotation={[i*pi/5,0,0]}>
    <Box p={[0,.45,0]} s={[.27,.155,.06]} c={gold}/>
    <Box p={[a*.094,.25,0]} s={[.03,.29,.054]} c={cream}/>
   </group>)}
  </group>)}</StaticBatch>
 </group>
}
export default function ChocolateVoyage({action,avatar,pose,moving,playerPosition,onOpen}){
 const boat=useRef(),wheel=useRef(),wake=useRef(),distance=useRef(0),look=useRef(0),pitch=useRef(0)
 const board=e=>{
  e.stopPropagation()
  if(!action&&canReachEvent(e,3.65))onOpen('shore:chocolate')
 }
 // Keep the walk controller's saved position on dry ground. Only the avatar,
 // listener and camera travel with the vessel, after the walk update (-3).
 useFrame(({camera,clock},dt)=>{
  const t=clock.elapsedTime,sailing=action?.rowing
  if(!action){distance.current=0;look.current=0;pitch.current=0}
  else if(sailing)distance.current=(distance.current+Math.min(dt,.09)*cruiseSpeed(distance.current))%VOYAGE_LENGTH
  const u=distance.current,p=cruisePose(u),[x,z]=shopPoint(factoryRoom,p.x,p.z)
  const yaw=p.heading+factoryRoom.turn,y=river.level+.09+.038*Math.sin(2.3*t)
  boat.current.position.set(x,y,z)
  boat.current.rotation.set(.012*Math.cos(1.53*t),yaw,.021*Math.cos(t),'YXZ')
  wheel.current.rotation.x=-u*1.8
  wake.current.visible=!!sailing
  wake.current.children.forEach((o,i)=>{
   const f=(i*.33+u*.35)%1
   o.position.z=1.3+f*2.2
   o.scale.set(.55+.83*f,1,.49+.5*f)
  })
  if(!action||!avatar.current)return
  moving.current=false
  avatar.current.position.set(0,.337,.14).applyEuler(boat.current.rotation).add(boat.current.position)
  avatar.current.rotation.set(0,yaw,0)
  pose.current={amount:.86}
  Object.assign(playerPosition.current,{x,z,level:y})
  if(action.view){
   const dx=Math.sin(yaw),dz=Math.cos(yaw)
   camera.position.set(x-dx*1.35,y+1.93,z-dz*1.35)
   camera.lookAt(x-dx*3,y+2.02,z-dz*3)
  }else{
   const eye=cruisePoint(u-3.97),[ex,ez]=shopPoint(factoryRoom,eye.x,eye.z)
   const aim=cruisePoint(u+1.22),[tx,tz]=shopPoint(factoryRoom,aim.x,aim.z)
   camera.position.set(ex,y+2.39,ez)
   camera.lookAt(tx,y+1.11,tz)
  }
  const ease=1-Math.exp(-10*dt)
  look.current+=((action.keys.pan||0)-look.current)*ease
  pitch.current+=((action.keys.tilt||0)-pitch.current)*ease
  camera.rotateOnWorldAxis(camera.up,look.current)
  camera.rotateX(pitch.current)
 },-2.8)
 return <group onClick={board} userData={{noCameraCollision:true}}>
  <group position={[factoryRoom.x,0,factoryRoom.z]} rotation={[0,factoryRoom.turn,0]}><Landing/></group>
  <group name="bonbon-paddleboat" ref={boat}>
   <Hull/><Paddle wheel={wheel}/>
   <Tube p={[0,1.074,-2.21]} h={.16} r={.095} c={gold}/>
   <Lit p={[0,1.18,-2.21]} s={[.085,.099,.085]} c="#ffe3a6"/>
   <group ref={wake} position={[0,-.016,0]}>{repeat(3,i=><group key={i}><Ring r={1} t={.026} c="#d48750" rot={[pi/2,0,0]}/></group>)}</group>
  </group>
 </group>
}
