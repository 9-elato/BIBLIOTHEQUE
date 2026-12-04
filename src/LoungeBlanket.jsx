import {upholstery} from './cafeUpholstery.js'
import {propGeometry} from './propGeometry.js'
import {clothThickness} from './clothThickness.js'
import {PRIVATE_LAP_WIDTH_SCALE} from './privateCloth.js'
import {canReachEvent} from './interactionReach.js'
import {SoftPad} from './CafeSoftSeat.jsx'
import React,{useMemo,useEffect,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'

// A single low-poly cloth mesh; no cloth physics, lights or external textures.
export default function LoungeBlanket({lap=false,pose,onClick,privateOnly=false,enabled=true}){
 const ref=useRef()
 const geometry=useMemo(()=>{if(!lap)return null;const source=propGeometry('lap_blanket');if(privateOnly)source.scale(PRIVATE_LAP_WIDTH_SCALE,1,1);const thick=clothThickness(source,.022);source.dispose();return thick},[lap,privateOnly])
 useEffect(()=>()=>geometry?.dispose(),[geometry])
 useFrame((_,dt)=>{if(!lap||!ref.current)return;const p=pose?.current||{},allowed=!p.transport&&!p.cinema&&!p.bathing&&!p.climbing&&!p.bookbar&&(privateOnly?!!p.privateRoom:!p.privateRoom&&enabled&&!p.seatId?.startsWith('lounge-'));const amount=allowed?p.amount||0:0;ref.current.scale.setScalar(THREE.MathUtils.damp(ref.current.scale.x,amount,10,dt));ref.current.visible=ref.current.scale.x>.02})
 const material=useMemo(()=>{const m=upholstery(privateOnly?'#b6b09a':'#815060','knit').clone();m.side=THREE.DoubleSide;return m},[privateOnly]);useEffect(()=>()=>material.dispose(),[material])
 return <group ref={ref} position={lap?[0,0,0]:[-16.8,.025,-1.8]} rotation={lap?[0,0,0]:[0,.36,0]} scale={lap?.001:1} onClick={onClick?e=>{e.stopPropagation();if(canReachEvent(e))onClick(e)}:undefined}>
  {lap?<mesh geometry={geometry}><primitive object={material} attach="material" dispose={null}/></mesh>:[0,1].map(i=><SoftPad key={i} p={[0,.025+i*.046,0]} s={[.92,.05,.68]} c="#815060" fabric="knit" seam/>)}

 </group>
}
