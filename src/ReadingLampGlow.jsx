import {useFrame} from '@react-three/fiber'
import {privateLight} from './privateRest.js'
import React,{useMemo,useRef} from 'react'
import {Object3D} from 'three'

// Three private-room lamps only: short-range, soft cones, no shadow-map passes.
export default function ReadingLampGlow({roomId}){
 const light=useRef();useFrame((_,dt)=>{if(light.current)light.current.intensity+=( (privateLight(roomId)==='rest'?.75:1.4)-light.current.intensity)*(1-Math.exp(-Math.min(dt,.1)*5))})
 const target=useMemo(()=>{const t=new Object3D();t.position.set(0,-.04,.24);return t},[])
 return <group><primitive object={target}/><spotLight ref={light} position={[0,.32,0]} target={target} color="#ffe4b5" intensity={1.4} distance={2} decay={2} angle={.72} penumbra={.85} castShadow={false}/></group>
}
