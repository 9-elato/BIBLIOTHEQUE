import {avatarActionState,foxSide,FOX_MOVING_PARTS} from './avatarActionState.js'
import AvatarCafeAccessories from './AvatarCafeAccessories'
import {useSyncExternalStore} from 'react'
import {subscribeDrink,drinkSnapshot} from './cafeDrink'
import React,{useEffect,useMemo,useRef} from 'react'
import {useLibraryModel} from './useLibraryModel'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import {FloatingBook} from './GhostGLB'
import {detailedAvatarMaterial} from './avatarSurface'
import {avatarEyeMaterial,eyeOpenness} from './avatarEyes.js'
const url=import.meta.env.BASE_URL+'models/fox_librarian.glb'
export default function FoxAvatar({moving,book,pose,player}){
 const drink=useSyncExternalStore(subscribeDrink,drinkSnapshot,drinkSnapshot)
 const {scene}=useLibraryModel(url),root=useRef()
 const model=useMemo(()=>{
  const copy=scene.clone(true),box=new THREE.Box3().setFromObject(copy),scale=1.7/(box.max.y-box.min.y)
  const parts=[],materials=new Map()
  copy.traverse(o=>{
   if(!o.isMesh)return
   o.castShadow=true
   const sources=Array.isArray(o.material)?o.material:[o.material]
   const refined=sources.map(source=>{
    const kind=/frames/i.test(source.name)?'metal':/black|Espresso|smile/i.test(source.name)?'leather':'fur'
    const key=o.name.startsWith('Eye')?'shared-eye':source
    if(!materials.has(key))materials.set(key,o.name.startsWith('Eye')?avatarEyeMaterial():detailedAvatarMaterial(source,'fox',kind))
    return materials.get(key)
   })
   o.material=Array.isArray(o.material)?refined:refined[0]

  })
  for(const name of FOX_MOVING_PARTS){const o=copy.getObjectByName(name);if(o)parts.push({o,p:o.position.clone(),r:o.rotation.clone(),s:o.scale.clone()})}
  copy.scale.set(scale,scale,scale*1.25);copy.position.y=-box.min.y*scale
  return {copy,parts,scale,materials,walk:0}
 },[scene])
 useEffect(()=>()=>model.materials.forEach(material=>material.dispose()),[model])
 useFrame(({clock},dt)=>{
  const t=clock.elapsedTime,a=pose?.current?.amount||0
  const walk=model.walk=THREE.MathUtils.damp(model.walk,moving.current?1:0,9,dt)
  root.current.position.y=.025+Math.sin(t*10)*.025*walk
  model.copy.scale.y=THREE.MathUtils.damp(model.copy.scale.y,model.scale*(1-a*.18),8,dt)
  for(const {o,p,r,s} of model.parts){
   const sign=foxSide(o.name)
   o.position.copy(p);o.rotation.copy(r);o.scale.copy(s)
   if(/Boot/.test(o.name)){const feet=pose?.current?.bathFeet||0;o.position.z+=Math.sin(t*10)*.15*walk*sign+a*.3*(1-feet);o.position.y+=Math.max(0,Math.cos(t*10)*sign)*.09*walk-.10*feet}

   if(o.name.startsWith('Plume')){o.rotation.y+=Math.sin(t*(2+walk))*(.07+.04*walk);o.scale.z=s.z*(1-a*.22)}
   if(o.name.startsWith('Sculpted_ear'))o.rotation.z+=sign*Math.sin(t*3+sign)*(.012+.018*walk)
   if(o.name.startsWith('Eye'))o.scale.y=s.y*eyeOpenness(t,avatarActionState(pose?.current).eyeRest)
  }
 },-2)
 return <group ref={root} rotation={[0,Math.PI,0]}><primitive object={model.copy}/><AvatarCafeAccessories model={model.copy} character="fox" player={player} pose={pose} book={book}/>{book&&<FloatingBook book={book} pose={pose} drink={drink}/>}</group>
}
