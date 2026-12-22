import React,{useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {MathUtils} from 'three'
import {createShoreMotion,ferryPose,boardFerry,campPose,driveVan} from './shoreMotion.js'
import {SHORE_STOPS,BEACH} from './seaWalk.js'
import Rowboat from './Rowboat.jsx'
import BeachCamp from './BeachCamp.jsx'

export default function ShoreRetreat({action,avatar,pose,player,moving,character}){
 const vehicle=useRef(),vessel=useRef(),oars=useRef([]),wake=useRef(),motion=useMemo(createShoreMotion,[])
 useFrame(({camera,clock},dt)=>{
  const aboard=action?.kind==='rowboat',boat=vessel.current
  const frame=ferryPose(motion,dt,clock.elapsedTime,aboard,aboard&&action.rowing,aboard&&action.manual?action.keys:null)
  const {x,y,z,pitch,yaw,roll,sweep,dip}=frame
  boat.position.set(x,y,z)
  boat.rotation.set(pitch,yaw,roll,'YXZ')
  oars.current.forEach((o,i)=>{
   const side=i?1:-1
   o.rotation.set(0,side*sweep,-side*dip,'YXZ')
  })
  wake.current.visible=aboard&&motion.row>.04
  if(wake.current.visible)wake.current.children.forEach((ring,i)=>{
   const a=(motion.stroke*.21+Math.floor(i/2)/4)%1
   ring.position.set((i%2?1:-1)*(1.03+a*.81),.108,1.21+a*3.66)
   ring.scale.set(.14+a*.62,.22+a*.71,1)
   ring.material.opacity=(1-a)*motion.row*.54
  })
  const van=SHORE_STOPS[2],driving=action?.kind==='camper'&&action.manual
  if(!motion.car||!driving)motion.car={x:van.tx,z:van.tz,yaw:0}
  if(driving)motion.car=driveVan(motion.car,action.keys,dt)
  const car=motion.car
  vehicle.current.position.set(car.x,0,car.z)
  vehicle.current.rotation.y=car.yaw
  if(driving&&avatar.current){
   avatar.current.visible=false
   camera.position.set(car.x-12*Math.sin(car.yaw),BEACH.y+12,car.z-12*Math.cos(car.yaw))
   camera.lookAt(car.x,BEACH.y+1,car.z)
   return
  }
  if(!action||!avatar.current){motion.sight=motion.recline=0;return}
  moving.current=false;player.current.firstCameraVisible=false;avatar.current.visible=true
  motion.recline=MathUtils.damp(motion.recline,action.rest?1:0,5,dt)
  motion.sight=MathUtils.damp(motion.sight,action.view?1:0,7,dt)
  if(aboard)boardFerry(motion,{...frame,rotation:boat.rotation,position:boat.position},avatar.current,pose,camera)
  else campPose(motion,action.kind==='camper',avatar.current,pose,camera)
 },-2.8)
 return <><Rowboat vessel={vessel} oars={oars} wake={wake}/><BeachCamp character={character} vehicle={vehicle} action={action}/></>
}
