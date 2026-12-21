import React,{useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {useLibraryModel} from '../useLibraryModel.js'
import {prepareGuardian,animateGuardian} from './guardianMotion.js'
import {Ball,Post,Ring,Rod,Star,Sparkles,ink,gold,wood} from './Workshop.jsx'

export function Wizard(){
 const head=useRef(),wand=useRef()
 useFrame(({clock})=>{
  const t=clock.elapsedTime;head.current.rotation.y=.32*Math.sin(t*.75);head.current.rotation.x=.1*Math.sin(t*1.25)
  wand.current.rotation.z=-.12+.18*Math.sin(t*.93)
 })
 return <group>
 <Post p={[0,.74,0]} r={.315} b={.58} h={1.4} c="#494061" m="velvet"/>
 {[.13,.21,1.05].map((y,i)=><Ring key={y} p={[0,y,0]} r={[.565,.548,.411][i]} w={.024}/>)}
 <group ref={head} position={[0,1.66,0]}>
 <Ball r={.355} c="#cd986b"/><Post p={[0,-.341,.215]} r={.32} b={.042} h={.66} c="#d9ccaf" rot={[-.3,0,0]}/>
 {[-1,1].map(k=><group key={k} position={[k*.128,.02,.322]}><Ball r={.033} c={ink}/><Ring p={[0,0,.034]} r={.104} w={.014} rot={[0,0,0]}/></group>)}
 <Ball p={[0,-.05,.364]} r={.083} c="#cd8759"/><Post p={[0,.249,0]} r={.601} h={.077} c={ink}/>
 <Post p={[-.092,.633,0]} r={.056} b={.423} h={.883} rot={[0,0,.23]} c={ink} m="velvet"/>
 <Ring p={[-.027,.339,0]} r={.373} w={.039}/><Star p={[-.206,1.055,0]} r={.081}/>
 </group>
 <group ref={wand} position={[.4,1.17,.04]}><Rod a={[0,0,0]} b={[.32,-.04,.27]} r={.145} c="#67557b"/>
 <Post p={[.34,-.09,.28]} r={.034} h={1.84} c={wood}/><Ball p={[.34,.87,.28]} r={.115} c="#cce7ff" m="lit"/>
 <Sparkles p={[.34,.89,.28]} span={[.54,.7,.52]} count={15} size={.025}/></group>
 </group>
}

export function Dragon({small=false,flying=false,player,item}){
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/valley_guardian.glb')
 const rig=useMemo(()=>prepareGuardian(scene,small,flying),[scene,small,flying])
 useFrame(({clock},dt)=>animateGuardian(rig,clock.elapsedTime,dt,player?.current,item),flying?-3.2:0)
 return <group scale={small?.51:flying?2.75:1.82}>
  {!flying&&<mesh position={[0,.009,0]} rotation={[-Math.PI/2,0,0]} raycast={()=>null}>
   <planeGeometry args={[2.32,3.1]}/>
   <shaderMaterial transparent depthWrite={false}
    vertexShader="varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
    fragmentShader="varying vec2 v;void main(){gl_FragColor=vec4(.04,.044,.085,.48*(1.-smoothstep(.14,1.,length(v))));}"/>
  </mesh>}
  <primitive object={rig.root} dispose={null}/>
 </group>
}
