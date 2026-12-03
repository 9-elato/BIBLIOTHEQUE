import CeramicCup from './CeramicCup.jsx'
import {miniatureMaterial} from './miniatureMaterials.js'
import {miniatureModel} from './miniatureModel.js'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {VERANDA_FLOORS,slab} from './floorSurfaces.js'
import {canReachEvent} from './interactionReach.js'
import {useLibraryModel} from './useLibraryModel'
import React,{useRef,useMemo,Suspense,useState,useEffect} from 'react'
import {useFrame} from '@react-three/fiber'
import StaticBatch from './StaticBatch'
import {Text} from '@react-three/drei'
import {CarvedBox as B} from './StorybookDecor'
import {advanceGuardedDoor,verandaDoorBlocks,toggleVerandaDoor} from './doorMotion'
export default function SeaVeranda({door,time,weather,onExperience,playerPosition}){
 const slider=useRef(),[message,setMessage]=useState('차 마시기')
 useEffect(()=>{const receive=e=>setMessage(e.detail);window.addEventListener('veranda-message',receive);return()=>window.removeEventListener('veranda-message',receive)},[])
 useFrame((_,dt)=>{advanceGuardedDoor(door,dt,playerPosition?.current,verandaDoorBlocks);if(slider.current)slider.current.position.x=-10.2-door.amount*1.9})
 const toggle=e=>{e.stopPropagation();if(!canReachEvent(e))return;toggleVerandaDoor(door,playerPosition?.current)}
 return <group><Suspense fallback={null}><VerandaFurniture/></Suspense><StaticBatch revision={time+weather}>
  {VERANDA_FLOORS.map((rect,i)=><B key={'floor-'+i} {...slab(rect,0,.26)} c="#83634b"/>)}
  {Array.from({length:21},(_,i)=><B key={i} p={[-14.7,.004,-6.85-i*.35]} s={[11.7,.012,.016]} c="#4b392e"/>)}
  <B p={[-14.7,6.3,-10.4]} s={[11.8,.2,7.5]} c="#584132"/>
  {[-20.5,-8.9].map(x=><B key={x} p={[x,3.1,-10.4]} s={[.2,6.2,7.5]} c="#b2a28b"/>)}
  {/* Open to the shared world sea and sky; no vertical scenery panel. */}
  <B p={[-14.7,.08,-13.85]} s={[11.6,.16,.22]} c="#5d4736"/>

  {[-20.2,-9.2].map(x=><group key={x}>
   <B p={[x,3.1,-13.8]} s={[.18,6.2,.22]} c="#554031"/>

  </group>)}
  {[-11.17,-9.23].map(x=><B key={x} p={[x,2.65,-6.65]} s={[.13,5.3,.3]} c="#50372b"/>)}
  <B p={[-10.2,5.3,-6.65]} s={[2.1,.16,.3]} c="#50372b"/>
  <group ref={slider} position={[-10.2,0,-6.7]} onClick={toggle} userData={{noBatch:true}}>
   <B p={[0,2.6,0]} s={[1.8,5.2,.12]} c="#654d3b"/>
   <B p={[0,2.7,.075]} s={[1.55,4.75,.025]} c="#b3bba8"/>
   <B p={[.65,1.15,.12]} s={[.05,.3,.07]} c="#bba16c"/>
  </group>
  <Text position={[-10.2,3.45,-6.48]} fontSize={.16} color="#f0dfbb">바다 마루</Text>
  <group userData={{noBatch:true}} onClick={e=>{e.stopPropagation();if(!canReachEvent(e))return;window.dispatchEvent(new CustomEvent('veranda-start',{detail:'tea'}))}} position={[-15,.6,-11]}>
   <mesh><BlenderPropGeometry kind="sphere" args={[.19,16,10]}/><primitive object={miniatureMaterial('#a4bbb1','ceramic')} attach="material" dispose={null}/></mesh>
   {[-.45,.45].map(x=><group key={x} position={[x,-.09,.16]}><CeramicCup height={.14} radius={.1} color="#e4d6be"/></group>)}
   <Text position={[0,.35,0]} fontSize={.12} color="#f5e5c4">{message}</Text>
  </group>
  <group userData={{noBatch:true}} position={[-19,.5,-12.8]} onClick={e=>{e.stopPropagation();if(!canReachEvent(e))return;window.dispatchEvent(new CustomEvent('veranda-start',{detail:'meditation'}))}}>
   <B s={[.38,.8,.38]} c="#4c3a2c"/><B s={[.31,.65,.4]} c="#f4d9a2"/>
   <pointLight color="#ffce8b" intensity={2.2} distance={5}/>
   <Text position={[0,.65,0]} fontSize={.13} color="#f5e5c4">바다 명상</Text>
  </group>
 </StaticBatch></group>
}

function VerandaFurniture(){
 const {scene}=useLibraryModel(`${import.meta.env.BASE_URL}models/veranda_furniture.glb`)
 const model=useMemo(()=>miniatureModel(scene),[scene])
 return <primitive object={model} dispose={null}/>
}
