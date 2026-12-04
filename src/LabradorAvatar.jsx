import {avatarActionState} from './avatarActionState.js'
import AvatarCafeAccessories from './AvatarCafeAccessories'
import {useSyncExternalStore} from 'react'
import {subscribeDrink,drinkSnapshot} from './cafeDrink'
import React,{useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {useLibraryModel} from './useLibraryModel'
import {FloatingBook} from './GhostGLB'
import {prepareLabrador,animateLabrador,disposeLabrador} from './labradorMotion'
import {characterProfile} from './avatarCharacters.js'
import {updateDogGarments} from './dogGarments.js'
export default function LabradorAvatar({moving,book,pose,player,character='labrador'}){
 const drink=useSyncExternalStore(subscribeDrink,drinkSnapshot,drinkSnapshot)
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+characterProfile(character).model),root=useRef()
 const model=useMemo(()=>prepareLabrador(scene,character),[scene,character])
 useEffect(()=>()=>disposeLabrador(model),[model])
 useFrame(({clock},dt)=>{
  const sit=pose?.current?.amount||0,t=clock.elapsedTime
  animateLabrador(model,t,dt,moving.current,avatarActionState(pose?.current).carry&&Boolean(book||drink),sit,avatarActionState(pose?.current).eyeRest,pose?.current?.bathFeet||0)
  if(pose?.current?.quiet&&model.parts.Football)model.parts.Football.node.visible=false
  if(pose?.current?.cinema&&model.parts.Football)model.parts.Football.node.visible=false
  if(pose?.current?.transport&&model.parts.Football)model.parts.Football.node.visible=false
  if(pose?.current?.climbing){for(const key of ['ArmL','ArmR']){const part=model.parts[key];if(part){part.node.rotation.x-=1.2;}}if(model.parts.Football)model.parts.Football.node.visible=false}
  if((pose?.current?.bathing||pose?.current?.ritual||pose?.current?.bookbar)&&model.parts.Football)model.parts.Football.node.visible=false
  root.current.position.y=.02+Math.sin(t*9)*.018*(moving.current?1:0)*(1-sit)
 },-2)
 // Hand IK runs at -1; cloth uses its final reach before the frame is drawn.
 useFrame(({clock},dt)=>updateDogGarments(model,clock.elapsedTime,dt,pose?.current,moving.current),-.5)
 return <group ref={root} rotation={[0,Math.PI,0]}><primitive object={model.copy}/><AvatarCafeAccessories model={model.copy} character={character} player={player} pose={pose} book={book}/>{book&&<FloatingBook key={book.id} book={book} pose={pose} drink={drink} model={model.copy} character={character}/>}</group>
}
