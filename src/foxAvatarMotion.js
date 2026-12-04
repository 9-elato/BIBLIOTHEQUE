import {Box3,MathUtils} from 'three'
import {avatarActionState,foxSide,FOX_MOVING_PARTS,RABBIT_MOVING_PARTS} from './avatarActionState.js'
import {detailedAvatarMaterial} from './avatarSurface.js'
import {avatarEyeMaterial,eyeOpenness} from './avatarEyes.js'

// The rabbit keeps the fox's body scale: long ears add height rather than
// shrinking its hands and seated pelvis away from their interaction points.
export function prepareFoxAvatar(scene,character='fox'){
 const copy=scene.clone(true),box=new Box3().setFromObject(copy)
 const reference=character==='rabbit'?copy.getObjectByName('RABBIT_ROOT')?.userData.avatarReferenceHeight:null
 const scale=1.7/(reference||box.max.y-box.min.y),parts=[],materials=new Map()
 copy.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=!o.userData.rabbitFur&&!o.userData.rabbitSunglassLens
  const sources=Array.isArray(o.material)?o.material:[o.material]
  const refined=sources.map(source=>{
   const kind=/frames/i.test(source.name)?'metal':/black|Espresso|smile|nose/i.test(source.name)?'leather':'fur'
   const key=o.name.startsWith('Eye')?'shared-eye':source
   if(!materials.has(key)){
    // Rabbit fibres retain their exported unlit material. PBR back-face
    // lighting and the fox grain shader would turn white fluff into stubble.
    const material=o.name.startsWith('Eye')?avatarEyeMaterial():character==='rabbit'?source.clone():detailedAvatarMaterial(source,'fox',kind)
    if(character==='rabbit'&&o.userData.rabbitFur){
     material.toneMapped=false
    }else if(character==='rabbit'&&kind==='fur'){
     material.roughness=.92
     if(material.isMeshPhysicalMaterial){material.sheen=.6;material.sheenRoughness=.9;material.specularIntensity=.25}
    }
    materials.set(key,material)
   }
   return materials.get(key)
  })
  o.material=Array.isArray(o.material)?refined:refined[0]
 })
 for(const name of character==='rabbit'?RABBIT_MOVING_PARTS:FOX_MOVING_PARTS){
  const o=copy.getObjectByName(name)
  if(o)parts.push({o,p:o.position.clone(),r:o.rotation.clone(),s:o.scale.clone()})
 }
 copy.scale.set(scale,scale,scale*1.25);copy.position.y=-box.min.y*scale
 return {copy,parts,scale,materials,walk:0}
}

export function animateFoxAvatar(model,t,dt,moving,pose={}){
 const a=pose.amount||0,walk=model.walk=MathUtils.damp(model.walk,moving?1:0,9,dt)
 model.copy.scale.y=MathUtils.damp(model.copy.scale.y,model.scale*(1-a*.18),8,dt)
 for(const {o,p,r,s} of model.parts){
  const sign=foxSide(o.name)
  o.position.copy(p);o.rotation.copy(r);o.scale.copy(s)
  if(o.name.startsWith('Boot')){
   const feet=pose.bathFeet||0
   o.position.z+=Math.sin(t*10)*.15*walk*sign+a*.3*(1-feet)
   o.position.y+=Math.max(0,Math.cos(t*10)*sign)*.09*walk-.10*feet
  }
  if(o.name.startsWith('Plume')){o.rotation.y+=Math.sin(t*(2+walk))*(.07+.04*walk);o.scale.z=s.z*(1-a*.22)}
  if(o.name==='Rabbit_tail')o.rotation.y+=Math.sin(t*3)*.045
  if(o.name.startsWith('Sculpted_ear'))o.rotation.z+=sign*Math.sin(t*3+sign)*(.012+.018*walk)
  if(o.name.startsWith('Eye'))o.scale.y=s.y*eyeOpenness(t,avatarActionState(pose).eyeRest)
 }
 return .025+Math.sin(t*10)*.025*walk
}

export function disposeFoxAvatar(model){model.materials.forEach(material=>material.dispose())}
