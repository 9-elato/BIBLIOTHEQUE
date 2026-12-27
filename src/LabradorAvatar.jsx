import {avatarActionState} from './avatarActionState.js'
import AvatarCafeAccessories from './AvatarCafeAccessories'
import {useCarriedDrink} from './useCarriedItem.js'
import {companionMotion} from './companionMotion.js'
import React,{useEffect,useMemo,useRef} from 'react'
import {Vector3} from 'three'
import {useFrame} from '@react-three/fiber'
import {useLibraryModel} from './useLibraryModel'
import {FloatingBook} from './GhostGLB'
import {prepareLabrador,animateLabrador,disposeLabrador} from './labradorMotion'
import {characterProfile} from './avatarCharacters.js'
import {updateDogGarments} from './dogGarments.js'

// A single transparent receiver under the paws fills in the fine contact
// shadow lost at the resolution of the estate-wide directional shadow map.
function PawContact({model,pose}){
 const contact=useRef()
 const uniforms=useMemo(()=>({left:{value:new Vector3()},right:{value:new Vector3()}}),[])
 useFrame(()=>{
  const p=pose?.current
  contact.current.visible=!(p?.amount>.01||p?.transport||p?.climbing||p?.bathing||p?.arts)
  if(!contact.current.visible)return
  for(const [foot,uniform] of [[model.parts.LegL,uniforms.left],[model.parts.LegR,uniforms.right]]){
   const offset=foot.node.position.z-foot.position.z,height=foot.node.position.y-foot.position.y
   uniform.value.set(foot.node.position.x*model.scale,(offset+.095)*model.scale,1-Math.min(1,height*3.8))
  }
 },-.45)
 // Keep both puppies' soft contact shadows above the raised hall inlay.
 return <mesh ref={contact} position={[0,.018,0]} rotation={[-Math.PI/2,0,0]} raycast={()=>null} userData={{noCameraCollision:true}}>
  <planeGeometry args={[1.26,1.26]}/>
  <shaderMaterial transparent depthWrite={false} uniforms={uniforms} vertexShader={`
   varying vec2 p;
   void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `} fragmentShader={`
   varying vec2 p;
   uniform vec3 left,right;
   float pad(vec3 c){vec2 q=(p-c.xy)/vec2(.148,.19);return c.z*exp(-dot(q,q));}
   void main(){gl_FragColor=vec4(.11,.059,.029,.19*exp(-dot(p,p)*12.)+.48*(pad(left)+pad(right)));}
  `}/>
 </mesh>
}
export default function LabradorAvatar({moving,book,pose,player,character='labrador'}){
 const carry=useCarriedDrink(),drink=carry.item,style=companionMotion(character)
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+characterProfile(character).model),root=useRef()
 const model=useMemo(()=>prepareLabrador(scene,character),[scene,character])
 useEffect(()=>()=>disposeLabrador(model),[model])
 useFrame(({clock,camera},dt)=>{
  const sit=pose?.current?.amount||0,t=clock.elapsedTime
  animateLabrador(model,t,dt,moving.current,avatarActionState(pose?.current).carry&&Boolean(book||drink),sit,avatarActionState(pose?.current).eyeRest,pose?.current?.bathFeet||0,pose?.current?.arts,player?.current,pose?.current)
  if(!avatarActionState(pose?.current).carry&&model.parts.Football)model.parts.Football.node.visible=false
  if(pose?.current?.climbing)for(const key of ['ArmL','ArmR']){const part=model.parts[key];if(part)part.node.rotation.x-=1.2}
  if(model.siru){
   const {tufts,world}=model.siru
   const near=camera.position.distanceToSquared(world.setFromMatrixPosition(root.current.matrixWorld))<44
   for(const tuft of tufts)tuft.visible=near
  }
  root.current.position.y=model.siru ? .02*sit : model.retriever?.floor??(.02+style.bounce*Math.cos(t*style.pace*2)*model.walk)
  root.current.rotation.z=(model.siru||model.retriever?0:.027*model.walk*Math.sin(t*style.pace))+.045*(pose?.current?.arts?.step||0)*style.flair
 },-2)
 // Hand IK runs at -1; cloth uses its final reach before the frame is drawn.
 useFrame(({clock},dt)=>updateDogGarments(model,clock.elapsedTime,dt,pose?.current,moving.current),-.5)
 return <group ref={root} rotation={[0,Math.PI,0]}>
  <primitive object={model.copy}/>
  {(model.siru||model.retriever)&&<PawContact model={model} pose={pose}/>}
  <AvatarCafeAccessories carry={carry} model={model.copy} character={character} player={player} pose={pose} book={book}/>
  <FloatingBook book={book} pose={pose} drink={drink} model={model.copy} character={character}/>
 </group>
}
