import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Vector3} from 'three'
import {SKY_LEVEL} from './atlas.js'
import {driveTrip} from './routes.js'
import {Ball,Box,Post,Ring,Rod} from './Workshop.jsx'

export function Rover({wheels}){
 return <group rotation={[0,Math.PI,0]}>
  <Box p={[0,.86,0]} s={[2.04,.78,3.23]} c="#e0c7a1"/>
  <Box p={[0,1.54,.51]} s={[1.88,1.16,1.94]} c="#e4dacc"/>
  <Box p={[0,1.67,.55]} s={[1.94,.55,2.04]} c="#293649"/>
  <Box p={[0,2.13,.5]} s={[2,.12,2.04]} c="#b97041"/>
  <Box p={[0,.67,-1.65]} s={[1.96,.19,.21]} c="#5a4e47"/>
  <Box p={[0,1.04,-1.64]} s={[.74,.23,.06]} c="#bc532c"/>
  {[-1,1].map(k=><group key={k}>
   <Box p={[.83*k,1.06,-1.64]} s={[.24,.12,.053]} c="#ff6945" m="lit"/>
   <Box p={[.94*k,1.67,.49]} s={[.09,.62,.097]} c="#e0d1bc"/>
   <Rod a={[k*.91,1.38,.88]} b={[k*1.28,1.69,.91]} r={.038} c="#806157"/>
   <Box p={[k*1.28,1.74,.91]} s={[.17,.23,.11]} c="#424653"/>
   <Box p={[k*.79,1.34,-1.1]} s={[.08,.18,.97]} c="#574c48"/>
  </group>)}
  {[-1.43,-1.19,-.95,-.71].map(z=><Box key={z} p={[0,1.28,z]} s={[1.41,.085,.12]} c="#9e6943"/>)}
  <Post p={[-.74,2.71,.23]}  r={.032} h={1.15} c="#6a5854"/>
  <Ball p={[-.74,3.32,.23]} r={.085} m="lit" c="#ffc464"/>
  {[-1,1].map(side=><group key={side}>
   <Ball p={[side*.67,1,1.59]} r={.14} m="lit" c="#fff1bf"/>
   {[-1.12,0,1.12].map(z=><group key={z} position={[side*1.06,.47,z]} rotation={[0,0,1.57]}>
    <group ref={el=>{if(wheels)wheels.current[side*3+z]=el}}>
    <Box s={[.77,.52,.06]} c="#9d7152"/>
    <Post h={.48} r={.47} c="#403537"/><Post h={.51} r={.23} c="#c3976b"/></group>
   </group>)}
  </group>)}
 </group>
}

export function Skiff({oars}){
 return <group>
  {[-1,1].map(k=><group key={k}>
   {Array.from({length:12},(_,i)=>{
    const z=i*.38-2.09,q=z/2.42,w=.86*(1-q*q)
    return <group key={i}>
     <Box p={[0,.117,z]} s={[w*2,.18,.4]} c={i%2?'#75492f':'#89654b'}/>
     <group position={[k*w,.22+q*q*.14,z]} rotation={[0,-.67*k*q,-.19*k]}>
      <Box s={[.092,.61,.51]} c={i%2?'#975b39':'#945837'}/>
      <Box p={[0,.15,0]} s={[.103,.125,.51]} c="#66978c"/>
      <Box p={[0,.32,0]} s={[.135,.076,.51]} c="#e1bb83"/>
     </group>
    </group>
   })}
   <group ref={oars?el=>{oars.current[k]=el}:undefined} position={[k*.88,.5,-.19]} rotation={[0,k*1.53,0]}>
    <Rod a={[-k*.51,.14,0]} b={[k*1.51,-.59,0]} r={.048} c="#c49a67"/>
    <Box p={[k*1.48,-.57,0]} s={[.72,.078,.29]} rot={[0,0,-k*.31]} c="#9c7149"/>
   </group>
  </group>)}
  {[-1.24,0,1.24].map(z=><Box key={z} p={[0,.38,z]} s={[1.68-.3*Math.abs(z),.093,.41]} c="#a07049"/>)}
  {[-1,1].map(k=><Post key={k} p={[0,.41,2.28*k]} r={.104} h={.69} c="#65452d"/>)}
  <Post p={[.25,.24,1.71]} r={.2} b={.17} h={.46} c="#788984"/>
  {[0,1,2].map(n=><Ring key={n} p={[0,.19+.064*n,-1.65]} r={.31} w={.046} c="#c5a571"/>)}
 </group>
}

const up=new Vector3(0,1,0)
export default function Expedition({action,avatar,pose,moving,playerPosition}){
 const vehicle=useRef(),wheels=useRef({}),oars=useRef({})
 const rover=action.kind==='rover'
 useFrame(({camera,clock},dt)=>{
  if(!avatar.current)return
  const {pilot:p,keys}=action
  driveTrip(p,keys,action.kind,dt)
  const t=clock.elapsedTime,dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw)
  const y=SKY_LEVEL+(rover?0:-.26+.064*Math.sin(t*1.2+p.x*.39))
  const roll=rover?0:Math.sin(t*1.7)*.039
  vehicle.current.position.set(p.x,y,p.z)
  vehicle.current.rotation.set(rover?0:.027*Math.cos(t),-p.yaw,roll,'YXZ')
  if(rover)Object.values(wheels.current).forEach(w=>{if(w)w.rotation.y=p.travel/.47})
  else for(const k of [-1,1])oars.current[k]?.rotation.set(.03,k*(p.z> -14.8&&Math.abs(p.x)<4?1.53:Math.sin(p.travel*1.61)*.5),k*.19*Math.cos(p.travel*1.61))
  avatar.current.position.set(p.x,y+(rover?.85:.41),p.z)
  avatar.current.rotation.set(0,-p.yaw,roll)
  avatar.current.visible=!rover&&!action.view
  moving.current=false;pose.current={amount:1}
  Object.assign(playerPosition.current,{x:p.x,z:p.z,level:SKY_LEVEL})
  const offset=action.view?(rover?1.76:.62):rover?-6.2:-6.9
  camera.position.set(p.x+dx*offset,y+(action.view?(rover?1.94:1.65):rover?4.4:3.82),p.z+dz*offset)
  camera.lookAt(p.x+dx*8,y+(action.view?1.24:.04),p.z+dz*8)
  camera.rotateOnWorldAxis(up,keys.pan||0);camera.rotateX(keys.tilt||0)
 },-2.8)
 return <group ref={vehicle} name={rover?'Mars expedition':'Fishing expedition'}>
  {rover?<Rover wheels={wheels}/>:<Skiff oars={oars}/>}
 </group>
}
