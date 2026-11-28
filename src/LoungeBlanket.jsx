import {propGeometry} from './propGeometry.js'
import React,{useMemo,useEffect,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'

// A single low-poly cloth mesh; no cloth physics, lights or external textures.
export default function LoungeBlanket({lap=false,pose,onClick}){
 const ref=useRef()
 const geometry=useMemo(()=>propGeometry(lap?'lap_blanket':'lounge_blanket'),[lap])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 useFrame((_,dt)=>{if(!lap||!ref.current)return;const amount=pose?.current?.amount||0;ref.current.scale.setScalar(THREE.MathUtils.damp(ref.current.scale.x,amount,10,dt));ref.current.visible=amount>.02})
 return <group ref={ref} position={lap?[0,0,0]:[-16.8,.24,-1.8]} rotation={lap?[0,0,0]:[-Math.PI/2,0,.36]} scale={lap?.001:1} onClick={onClick}>
  <mesh geometry={geometry}><meshStandardMaterial color="#815060" side={THREE.DoubleSide} roughness={1}/></mesh>

 </group>
}
