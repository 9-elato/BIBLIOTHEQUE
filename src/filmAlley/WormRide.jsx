import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Vector3} from 'three'
import {Tube,Ring,Mist,sides,pi,repeat} from './Kit.jsx'
import {WormMouth} from './WormMouth.jsx'
import {byFilm,roomZ} from './places.js'
import {advanceWorm,seat,stride} from './wormPath.js'
import {sandFloor} from './terrain.js'

const up=new Vector3(0,1,0)
export default function WormRide({action,avatar,pose,moving,playerPosition}){
 const body=useRef(),dust=useRef(),view=useRef({yaw:0,pitch:0})
 const pilot=action.pilot
 const cx=byFilm.sirocco.cx
 useFrame(({camera},dt)=>{
  if(!avatar.current||!body.current)return
  const {x,z,yaw,travel,segments,speed}=advanceWorm(pilot,action.keys,dt)
  let y=0
  body.current.children.forEach((segment,i)=>{
   const p=segments[i],dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw)
   const ahead=sandFloor(p.x+dx,p.z+dz),behind=sandFloor(p.x-dx,p.z-dz)
   const h=.45+.23*Math.sin((travel-i*stride)*.51)+(sandFloor(p.x,p.z)*2+ahead+behind)/4-Math.max(0,i-7)*.49
   segment.position.set(p.x,h,p.z)
   segment.rotation.set(Math.atan2(ahead-behind,2)*.65,-p.yaw,0,'YXZ')
   if(i===seat)y=h
  })
  moving.current=false
  pose.current={amount:.87}
  avatar.current.rotation.set(0,-yaw,0)
  avatar.current.position.set(cx+x,y+2.48,roomZ+z)
  Object.assign(playerPosition.current,{x:cx+x,level:y+2.48,z:roomZ+z})
  dust.current.position.set(x,y,z)
  dust.current.rotation.y=-yaw
  dust.current.visible=speed>.4
  const dx=Math.sin(yaw),dz=-Math.cos(yaw),offset=action.view?2.5:-8
  const ex=x+dx*offset,ez=z+dz*offset,look=action.view?13:3
  const altitude=Math.max(y+(action.view?4.18:6.9),sandFloor(ex,ez)+5.2,sandFloor(x+dx*offset*.5,z+dz*offset*.5)+4.95)
  camera.position.set(cx+ex,altitude,roomZ+ez)
  camera.lookAt(cx+x+dx*look,action.view?Math.max(sandFloor(x+dx*look,z+dz*look)+2.4,altitude-2.9):y+2.26,roomZ+z+dz*look)
  const ease=1-Math.exp(-9*dt)
  view.current.yaw+=((action.keys.pan||0)-view.current.yaw)*ease
  view.current.pitch+=((action.keys.tilt||0)-view.current.pitch)*ease
  camera.rotateOnWorldAxis(up,view.current.yaw)
  camera.rotateX(view.current.pitch)
 },-2.8)
 return <group name="sandworm-expedition" position={[cx,0,roomZ]} userData={{noCameraCollision:true}}>
  <group ref={body}>
   {repeat(pilot.segments.length,i=>{
    const r=2.62-.047*i
    return <group key={i}>
     <Tube h={1.82} r={r} top={r+.07} rot={[pi/2,0,0]} c={i%2?'#91563a':'#804629'}/>
     <Ring r={r+.06} t={.138} c="#bd7b49"/>
     {i===0&&<group rotation={[0,pi,0]} scale={.81}><WormMouth/></group>}
    </group>
   })}
  </group>
  <group ref={dust}>{sides.map(a=><Mist key={a} p={[a*2,-.62,0]} width={2.4} depth={5} count={18} rise={2.8} size={3.7} speed={.57} color="#ffcf89" opacity={.42}/>)}</group>
 </group>
}
