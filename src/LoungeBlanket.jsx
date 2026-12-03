import {upholstery} from './cafeUpholstery.js'
import {propGeometry} from './propGeometry.js'
import {clothThickness} from './clothThickness.js'
import React,{useMemo,useEffect,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'

// A single low-poly cloth mesh; no cloth physics, lights or external textures.
export default function LoungeBlanket({lap=false,pose,onClick,privateOnly=false}){
 const ref=useRef()
 const geometry=useMemo(()=>{const source=propGeometry(lap?'lap_blanket':'lounge_blanket');if(!privateOnly)return source;const thick=clothThickness(source,.022);source.dispose();return thick},[lap,privateOnly])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 useFrame((_,dt)=>{if(!lap||!ref.current)return;const amount=pose?.current?.cinema?0:(privateOnly?!pose?.current?.privateRoom:!!pose?.current?.privateRoom)?0:pose?.current?.amount||0;ref.current.scale.setScalar(THREE.MathUtils.damp(ref.current.scale.x,amount,10,dt));ref.current.visible=amount>.02})
 const material=useMemo(()=>{const m=upholstery(privateOnly?'#b6b09a':'#815060','knit').clone();m.side=THREE.DoubleSide;return m},[privateOnly]);useEffect(()=>()=>material.dispose(),[material])
 return <group ref={ref} position={lap?[0,0,0]:[-16.8,.24,-1.8]} rotation={lap?[0,0,0]:[-Math.PI/2,0,.36]} scale={lap?.001:1} onClick={onClick}>
  <mesh geometry={geometry}><primitive object={material} attach="material" dispose={null}/></mesh>

 </group>
}
