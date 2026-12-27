import React,{useLayoutEffect,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {MathUtils} from 'three'
import {pilotFlight} from './flightPath.js'
import {SKY_LEVEL} from './atlas.js'
import {Dragon} from './Guardians.jsx'

// Travel through the cloud layer between separately loaded islands. The
// walker stays on safe ground until the destination scene is ready.
export default function DragonFlight({ride,saddle}){
 const pivot=useRef(),mount=useRef(),camera=useThree(s=>s.camera),active=!!ride,guardian=ride?.pilot?.guardian||ride?.guardian
 useLayoutEffect(()=>{
  if(!active)return
  const fov=camera.fov
  if(saddle)saddle.current=mount.current.getObjectByName('Guardian')
  return()=>{if(saddle)saddle.current=null;camera.fov=fov;camera.updateProjectionMatrix()}
 },[active,camera,saddle,guardian])
 useFrame(({clock},dt)=>{
  const t=clock.elapsedTime,approach=ride?.arriving
  const u=ride?.started==null?0:MathUtils.smoothstep(performance.now()-ride.started,0,approach?2600:2400)
  const cloud=approach?1-u:u
  const a=t*.17+cloud*.24,r=18+cloud*7-(approach?u*12:0)
  const y=19+Math.sin(t*.72)*1.36+cloud*13-(approach?u*12:0)
  pivot.current.rotation.y=a
  pivot.current.position.y=y
  mount.current.position.x=-r
  mount.current.rotation.set(.13+(approach?.17:-.31)*cloud,approach?1.17*u:0,-.23+.14*cloud)
  if(!ride)return
  const fov=camera.aspect<1?86:80
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  const p=ride.pilot
  if(p){
   pilotFlight(p,dt,p.home)
   const h=p.y+(p.home?0:SKY_LEVEL)
   pivot.current.position.set(p.x,p.y+.2*Math.sin(2*t),p.z)
   pivot.current.rotation.y=p.yaw
   mount.current.position.x=0
   mount.current.rotation.set(0,0,(Number(!!p.keys.ArrowRight)-Number(!!p.keys.ArrowLeft))*.14)
   const back=camera.aspect<1?15:10
   camera.position.set(p.x-back*Math.sin(p.yaw),h+back*.77,p.z-back*Math.cos(p.yaw))
   camera.lookAt(p.x+4*Math.sin(p.yaw),h-2,p.z+4*Math.cos(p.yaw))
   return
  }
  pivot.current.position.x=pivot.current.position.z=0
  const distance=Math.min(25,Math.max(13.6,11.6/camera.aspect)),turn=approach?u*1.17:0
  const c=Math.cos(a),s=Math.sin(a),forward=a+turn
  const x=-r*c,z=r*s
  camera.position.set(x-distance*Math.sin(forward),SKY_LEVEL+y+8+distance*.24,z-distance*Math.cos(forward))
  camera.lookAt(x+Math.sin(forward)*4+c*2,SKY_LEVEL+y+.55,z+Math.cos(forward)*4-s*2)
 },-3.1)
 return <group ref={pivot} userData={{noCameraCollision:true}}><group ref={mount}><Dragon flying guardian={guardian}/></group></group>
}
