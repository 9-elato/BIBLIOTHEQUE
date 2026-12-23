import React,{useEffect,useMemo} from 'react'
import {useFrame} from '@react-three/fiber'
import {Float32BufferAttribute,MathUtils} from 'three'
import {useLibraryModel} from './useLibraryModel.js'

const {sin,cos,atan2}=Math
const {damp}=MathUtils

// Feather the footprint into the ground even with real-time shadows off.
function shade(rings){
 const p=rings.attributes.position,colors=[]
 for(let i=0;i<p.count;i++){
  const r=Math.hypot(p.getX(i),p.getY(i))
  colors.push(.009,.006,.019,.57*(1-r*r)**3)
 }
 rings.setAttribute('color',new Float32BufferAttribute(colors,4))
}

function poseRocky(parts,t,near,beat){
 // The four supporting legs stay planted while the fifth limb answers.
 parts.Carapace.position.y=1.15+.022*sin(t*1.84)+beat*.047
 parts.Carapace.rotation.y=.058*sin(t*.92)
 parts.RockyArm.rotation.x=.58-.47*near+.076*cos(t*1.97)-.41*beat
 parts.RockyArm.rotation.z=.08*sin(t*2.4)+.15*beat
 parts.RockyClaw.rotation.x=.21+.19*sin(t*1.45)-.59*beat
 parts.RockyClaw.rotation.y=.34*near*sin(3*t)
}

function poseJack(parts,t,near,lit){
 parts.JackCoat.rotation.x=.025+.15*near+.03*sin(t*1.8)
 parts.JackCoat.rotation.z=.044*sin(t*1.78)
 parts.JackSkull.rotation.x=.027+.095*near+.067*cos(t*2.2)
 parts.JackSkull.rotation.y=.28*(1-near)*sin(t*.92)
 parts.JackSkull.rotation.z=.164+.072*sin(t*1.7)
 parts.JackSleeve.rotation.z=.035+.059*sin(t*2.1)
 parts.JackHand.rotation.z=.14+.4*near*sin(t*4.28)
 parts.JackHand.rotation.y=.25*cos(t*2.14)
 parts.JackArm.rotation.z=.031+.081*sin(t*1.78)+(lit?.29:0)*near
}

function poseEmily(parts,t,near,lit){
 parts.Emily.position.y=.136+.07*sin(t*1.43)
 parts.EmilyFace.rotation.x=.055+.087*near+.033*cos(t*2.2)
 parts.EmilyFace.rotation.z=-.088+.044*sin(t*1.29)
 parts.EmilyFace.rotation.y=.15*(1-near)*sin(t*.85)
 parts.EmilyEyes.scale.y=1-.98*Math.pow(Math.max(0,cos(t*1.45)),145)
 parts.EmilyPupils.position.x=.032*(1-near)*sin(t*1.69)
 parts.EmilyVeil.rotation.x=.053*sin(t*1.43-.73)
 parts.EmilyVeil.rotation.z=.068*sin(t*1.29+.7)
 parts.EmilyGown.rotation.z=.03*sin(t*1.43-1)
 parts.EmilyGown.rotation.y=.096*sin(t*.93)
 parts.EmilyBoneArm.rotation.z=-.057+.069*sin(t*1.87)-.195*near
 parts.EmilyBouquet.rotation.x=-.064-.054*sin(t*1.88)-near*(lit?.58:.29)
}

export default function StoryCharacter({name,player,x,z,yaw,lit=false}){
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/story_characters.glb')
 const rig=useMemo(()=>{
  // Keep geometry and pigments shared, but never pose the cached Blender scene.
  const root=scene.getObjectByName(name).clone(true),parts={}
  root.position.set(0,0,0)
  root.rotation.y=yaw
  root.traverse(node=>{parts[node.name]=node})
  return {parts,root,near:0,notes:[],elapsed:0}
 },[scene,name,yaw])
 useEffect(()=>{
  if(name!=='Rocky')return
  function answer({detail}){
   rig.notes=detail
   rig.elapsed=0
  }
  window.addEventListener('library-chime',answer)
  return ()=>window.removeEventListener('library-chime',answer)
 },[rig,name])
 useFrame(({clock},dt)=>{
  const t=clock.elapsedTime,p=player?.current
  const dx=p?p.x-x:0,dz=p?p.z-z:0,dist=Math.hypot(dx,dz)
  const {root,parts}=rig
  rig.near=damp(rig.near,dist>0&&dist<3.8?1:0,4,dt)
  const target=dist>0&&dist<5.5?atan2(dx,dz):yaw
  const delta=target-root.rotation.y
  root.rotation.y+=damp(0,atan2(sin(delta),cos(delta)),3.5,dt)
  if(name==='Jack')poseJack(parts,t,rig.near,lit)
  else if(name==='Emily')poseEmily(parts,t,rig.near,lit)
  else{
   // Match the onset spacing used in environmentAudio.
   const phase=rig.elapsed/.26,hz=rig.notes[Math.floor(phase)]
   const beat=hz?sin(Math.PI*(phase%1))*hz/587:0
   rig.elapsed+=dt
   poseRocky(parts,t,rig.near,beat)
  }
 })
 const radius=name==='Rocky'?1.49:name==='Emily'?1.02:.76
 return <>
  <mesh position={[0,.023,0]} rotation={[-Math.PI/2,0,0]} scale={radius} raycast={()=>null}>
   <ringGeometry args={[0,1,30,7]} onUpdate={shade}/>
   <meshBasicMaterial transparent vertexColors depthWrite={false}/>
  </mesh>
  <primitive object={rig.root} dispose={null}/>
 </>
}
