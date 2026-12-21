import {prepareFoxAvatar,animateFoxAvatar,disposeFoxAvatar} from './foxAvatarMotion.js'
import AvatarCafeAccessories from './AvatarCafeAccessories'
import {useCarriedDrink} from './useCarriedItem.js'
import {companionMotion} from './companionMotion.js'
import React,{useEffect,useMemo,useRef} from 'react'
import {useLibraryModel} from './useLibraryModel'
import {useFrame} from '@react-three/fiber'
import {FloatingBook} from './GhostGLB'
import {characterProfile} from './avatarCharacters.js'
export default function FoxAvatar({moving,book,pose,player,character='fox'}){
 const carry=useCarriedDrink(),drink=carry.item,style=companionMotion(character)
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+characterProfile(character).model),root=useRef()
 const model=useMemo(()=>prepareFoxAvatar(scene,character),[scene,character])
 useEffect(()=>()=>disposeFoxAvatar(model),[model])
 useFrame(({clock},dt)=>{
  root.current.position.y=animateFoxAvatar(model,clock.elapsedTime,dt,moving.current,pose?.current)
  root.current.rotation.z=.023*model.walk*Math.sin(clock.elapsedTime*style.pace)+.042*(pose?.current?.arts?.step||0)*style.flair
 },-2)
 return <group ref={root} rotation={[0,Math.PI,0]}><primitive object={model.copy}/><AvatarCafeAccessories carry={carry} model={model.copy} character={character} player={player} pose={pose} book={book}/><FloatingBook book={book} pose={pose} drink={drink} model={model.copy} character={character}/></group>
}
