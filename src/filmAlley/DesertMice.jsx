import React,{useMemo} from 'react'
import {useFrame} from '@react-three/fiber'
import {useLibraryModel} from '../useLibraryModel.js'
import {dens,mouseAt,moveMouse} from './jerboa.js'

export default function DesertMice({player}){
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/story_characters.glb')
 const animals=useMemo(()=>dens.map(den=>{
  const root=scene.getObjectByName('MuadDib').clone(true),parts={}
  root.traverse(o=>{parts[o.name]=o})
  return {root,parts,m:mouseAt(den)}
 }),[scene])
 useFrame(({clock},dt)=>animals.forEach(({root,parts,m},i)=>{
  const t=clock.elapsedTime+7.3*i
  moveMouse(m,dt,player?.current)
  root.position.set(m.x,m.y+.025+m.hop*.225,m.z)
  root.rotation.y=m.yaw
  parts.Hopper.rotation.x=.16*m.hop
  parts.Tassel.rotation.y=.48*Math.sin(t*3)
  parts.Tassel.rotation.x=.31*m.hop+.18
  parts.Snout.rotation.y=.61*Math.sin(t*2)*(m.remaining?0:1)
  parts.Snout.rotation.x=.091*Math.cos(t*7)
  parts.EarWest.rotation.z=.18*Math.sin(t*2.7)+.17*m.hop
  parts.EarEast.rotation.z=.12*Math.cos(t*4.3)-.17*m.hop
 }))
 return animals.map(({root},i)=><primitive key={i} object={root} dispose={null}/>)
}
