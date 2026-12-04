import {prepareFoxAvatar,animateFoxAvatar,disposeFoxAvatar} from './foxAvatarMotion.js'
import AvatarCafeAccessories from './AvatarCafeAccessories'
import {useSyncExternalStore} from 'react'
import {subscribeDrink,drinkSnapshot} from './cafeDrink'
import React,{useEffect,useMemo,useRef} from 'react'
import {useLibraryModel} from './useLibraryModel'
import {useFrame} from '@react-three/fiber'
import {FloatingBook} from './GhostGLB'
const urls={fox:import.meta.env.BASE_URL+'models/fox_librarian.glb',rabbit:import.meta.env.BASE_URL+'models/rabbit_librarian.glb'}
export default function FoxAvatar({moving,book,pose,player,character='fox'}){
 const drink=useSyncExternalStore(subscribeDrink,drinkSnapshot,drinkSnapshot)
 const {scene}=useLibraryModel(urls[character]),root=useRef()
 const model=useMemo(()=>prepareFoxAvatar(scene,character),[scene,character])
 useEffect(()=>()=>disposeFoxAvatar(model),[model])
 useFrame(({clock},dt)=>{
  root.current.position.y=animateFoxAvatar(model,clock.elapsedTime,dt,moving.current,pose?.current)
 },-2)
 return <group ref={root} rotation={[0,Math.PI,0]}><primitive object={model.copy}/><AvatarCafeAccessories model={model.copy} character={character} player={player} pose={pose} book={book}/>{book&&<FloatingBook book={book} pose={pose} drink={drink} model={model.copy} character={character}/>}</group>
}
