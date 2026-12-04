import React,{useMemo,useRef} from 'react'
import {canReachEvent} from './interactionReach.js'
import bounds from './generated/atticFurnishingBounds.json'
import {useLibraryModel} from './useLibraryModel'
import {miniatureModel} from './miniatureModel.js'
export default function AtticFurnishings({onExperience}){
 const root=useRef(),telescope=bounds.find(s=>s.id==='attic-telescope')
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/attic_furnishings.glb')
 const model=useMemo(()=>miniatureModel(scene),[scene])
 return <group ref={root} onClick={e=>{
  const p=root.current.worldToLocal(e.point.clone()),[l,r,b,f]=telescope.rect
  if(p.x<l||p.x>r||p.z<b||p.z>f||p.y<.4||p.y>telescope.height[1]+.01)return
  e.stopPropagation();if(canReachEvent(e))onExperience?.('telescope')
 }}><primitive object={model} dispose={null}/></group>
}
