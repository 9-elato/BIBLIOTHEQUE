import React,{useRef,useMemo,useEffect,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {TAVERN_BRICKS,TAVERN_RUNES,tavernBrickPose} from './tavernLayout.js'
import {tavernMotion,pressTavernBrick,openTavernDoor,subscribeTavern,tavernSnapshot} from './tavernState.js'
import {canReachEvent} from './interactionReach.js'
import {Box,Ring} from './AlleyPrimitives.jsx'
import {Sign} from './AlleySigns.jsx'

export function TavernGate({depth=22}){
 const state=useSyncExternalStore(subscribeTavern,tavernSnapshot,tavernSnapshot)
 const refs=useRef([]),light=useRef(),previous=useRef(-1)
 const resources=useMemo(()=>({geometry:new THREE.BoxGeometry(...TAVERN_BRICKS[0].size),materials:['#694534','#714936','#63412f','#78513b'].map(color=>new THREE.MeshStandardMaterial({color,roughness:.96}))}),[])
 useEffect(()=>()=>{resources.geometry.dispose();resources.materials.forEach(m=>m.dispose())},[resources])
 useFrame(()=>{const p=tavernMotion.gate;if(previous.current===p)return;previous.current=p;TAVERN_BRICKS.forEach((b,i)=>refs.current[i]?.position.set(...tavernBrickPose(b,p)));if(light.current)light.current.intensity=18*Math.min(1,p*5)})
 return <group name="tavern-secret-brick-wall" position={[0,0,-depth/2+.25]} userData={{noBatch:true}}>
  {TAVERN_BRICKS.map((b,i)=><mesh key={b.id} ref={r=>refs.current[i]=r} name={b.id} position={tavernBrickPose(b,tavernMotion.gate)} geometry={resources.geometry} material={resources.materials[(b.row+b.col)%4]} dispose={null} castShadow receiveShadow onClick={b.rune?e=>{e.stopPropagation();if(canReachEvent(e))pressTavernBrick(b.rune)}:undefined}>
   {b.rune&&<Sign text={TAVERN_RUNES.find(r=>r.id===b.rune).symbol} position={[0,0,.123]} width={.16} height={.14} plain ink={state.pressed.includes(b.rune)?'#ffe0a3':'#ad8f61'}/>}
  </mesh>)}
  <pointLight ref={light} position={[0,1.8,-.7]} color="#ffc36d" intensity={0} distance={6} decay={2}/>
 </group>
}
export function TavernDoor(){const ref=useRef();useFrame(()=>{if(ref.current)ref.current.rotation.y=tavernMotion.door*1.48});return <group name="tavern-hinged-walnut-door" ref={ref} position={[-1.5,0,5]} rotation={[0,tavernMotion.door*1.48,0]} userData={{noBatch:true}} onClick={e=>{e.stopPropagation();if(canReachEvent(e))openTavernDoor()}}>
 <Box p={[1.5,1.48,0]} s={[2.98,2.96,.13]} c="#38291e"/>{[.7,2.1].flatMap(y=>[.75,2.25].map(x=><Box key={x+':'+y} p={[x,y,.075]} s={[1.25,1.1,.045]} c="#4f3726"/>))}
 <Ring p={[2.65,1.22,.15]} r={.10} t={.022} c="#a08247"/>{[.35,2.45].map(y=><Box key={y} p={[.22,y,.085]} s={[.42,.09,.04]} c="#24211c" metal={.5}/>)}
 </group>}
