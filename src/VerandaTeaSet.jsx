import React,{useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {Vector3} from 'three'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import CeramicCup from './CeramicCup.jsx'
import {miniatureMaterial} from './miniatureMaterials.js'
import {verandaPourMotion} from './verandaRitual.js'

// Dynamic props stay outside the room's static mesh batch.
export default function VerandaTeaSet(){
 const pot=useRef(),stream=useRef(),steam=useRef(),cup=useRef(),liquid=useRef(),state=useRef(null)
 const vectors=useMemo(()=>({start:new Vector3(),end:new Vector3(.4,.19,.18),up:new Vector3(0,1,0),direction:new Vector3()}),[])
 useEffect(()=>{const receive=e=>{state.current=e.detail};window.addEventListener('veranda-ritual-state',receive);return()=>window.removeEventListener('veranda-ritual-state',receive)},[])
 useFrame(({clock})=>{
  const tea=state.current?.kind==='tea'?state.current:null,m=verandaPourMotion(tea)
  pot.current.position.set(-.25+.26*m.lift,.16+.16*m.lift,-.1+.28*m.lift);pot.current.rotation.z=-.40*m.lift
  pot.current.updateMatrix()
  stream.current.visible=m.flow>0
  if(m.flow>0){vectors.start.set(.35,.13,0).applyMatrix4(pot.current.matrix);vectors.direction.copy(vectors.end).sub(vectors.start);stream.current.position.copy(vectors.start).add(vectors.end).multiplyScalar(.5);stream.current.quaternion.setFromUnitVectors(vectors.up,vectors.direction.clone().normalize());stream.current.scale.set(1,vectors.direction.length(),1);stream.current.material.opacity=.5*m.flow}
  cup.current.visible=!['ready','sipping'].includes(tea?.stage)
  liquid.current.visible=!!tea&&!['choose','empty'].includes(tea.stage)
  if(tea?.color)liquid.current.material.color.set(tea.color)
  liquid.current.position.y=.04+.15*m.fill
  steam.current.visible=tea?.stage==='steeping'
  steam.current.children.forEach((p,i)=>{const t=(clock.elapsedTime*.3+i*.33)%1;p.position.set(.4+Math.sin(t*5+i)*.025,.25+t*.26,.18);p.scale.setScalar(.6+t*.7);p.material.opacity=.12*Math.sin(t*Math.PI)})
 })
 const ceramic=<primitive object={miniatureMaterial('#a4bbb1','ceramic')} attach="material" dispose={null}/>
 return <group userData={{noBatch:true}}>
  <group ref={pot} position={[-.25,.16,-.1]}>
   <mesh scale={[1,.8,1]}><BlenderPropGeometry kind="sphere" args={[.19,16,10]}/>{ceramic}</mesh>
   <mesh position={[0,.14,0]}><BlenderPropGeometry kind="cylinder" args={[.115,.13,.035,20]}/>{ceramic}</mesh>
   <mesh position={[0,.18,0]}><BlenderPropGeometry kind="sphere" args={[.035,12,8]}/>{ceramic}</mesh>
   <mesh position={[-.19,.035,0]}><BlenderPropGeometry kind="torus" args={[.105,.024,8,20]}/>{ceramic}</mesh>
   <mesh position={[.245,.075,0]} rotation={[0,0,-Math.PI/3]}><BlenderPropGeometry kind="cylinder" args={[.035,.07,.23,16,1,true]}/>{ceramic}</mesh>
  </group>
  <group ref={cup} position={[.4,0,.18]}><CeramicCup/><mesh ref={liquid} position={[0,.19,0]} rotation={[-Math.PI/2,0,0]}><BlenderPropGeometry kind="circle" args={[.119,24]}/><meshStandardMaterial color="#9aaf63" roughness={.28}/></mesh></group>
  <group position={[-.65,0,.23]} rotation={[0,Math.PI,0]}><CeramicCup height={.16} radius={.09}/></group>
  <mesh ref={stream} visible={false}><BlenderPropGeometry kind="cylinder" args={[.009,.012,1,8]}/><meshBasicMaterial color="#d9e1c0" transparent opacity={.5} depthWrite={false}/></mesh>
  <group ref={steam} visible={false}>{[0,1,2].map(i=><mesh key={i}><BlenderPropGeometry kind="sphere" args={[.035,10,6]}/><meshBasicMaterial color="#e8e6dc" transparent depthWrite={false}/></mesh>)}</group>
 </group>
}
