import AvatarCafeAccessories from './AvatarCafeAccessories'
import {useSyncExternalStore} from 'react'
import {subscribeDrink,drinkSnapshot} from './cafeDrink'
import React,{useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {useLibraryModel} from './useLibraryModel'
import {FloatingBook} from './GhostGLB'
import {prepareLabrador,animateLabrador,disposeLabrador} from './labradorMotion'
const url=import.meta.env.BASE_URL+'models/labrador_arsenal.glb'
export default function LabradorAvatar({moving,book,pose,player}){
 const drink=useSyncExternalStore(subscribeDrink,drinkSnapshot,drinkSnapshot)
 const {scene}=useLibraryModel(url),root=useRef()
 const model=useMemo(()=>prepareLabrador(scene),[scene])
 useEffect(()=>()=>disposeLabrador(model),[model])
 useFrame(({clock},dt)=>{
  const sit=pose?.current?.amount||0,t=clock.elapsedTime
  animateLabrador(model,t,dt,moving.current,!pose?.current?.cinema&&Boolean(book||drink),sit,pose?.current?.privateRelax||0)
  if(pose?.current?.quiet?.stage==='writing'&&model.parts.ArmL){const q=(Date.now()-pose.current.quiet.started)/1000;model.parts.ArmL.node.rotation.x-=.25+.02*Math.sin(q*13);model.parts.ArmL.node.position.x+=.008*Math.sin(q*11)}
  if(pose?.current?.quiet&&model.parts.Football)model.parts.Football.node.visible=false
  if(pose?.current?.cinema&&model.parts.Football)model.parts.Football.node.visible=false
  if(pose?.current?.climbing){for(const key of ['ArmL','ArmR']){const part=model.parts[key];if(part){part.node.rotation.x-=1.2;part.node.position.y+=.15}}if(model.parts.Football)model.parts.Football.node.visible=false}
  if((pose?.current?.bathing||pose?.current?.ritual)&&model.parts.Football)model.parts.Football.node.visible=false
  if(pose?.current?.ritual?.stage==='sipping'&&model.parts.ArmL)model.parts.ArmL.node.rotation.x-=.7*Math.sin(Math.PI*pose.current.ritual.elapsed/2.4)
  root.current.position.y=.02+Math.sin(t*9)*.018*(moving.current?1:0)*(1-sit)
 },-2)
 return <group ref={root} rotation={[0,Math.PI,0]}><primitive object={model.copy}/><AvatarCafeAccessories model={model.copy} character="labrador" player={player} pose={pose}/>{book&&!drink&&<FloatingBook key={book.id} book={book} pose={pose}/>}</group>
}
