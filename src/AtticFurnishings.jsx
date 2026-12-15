import React,{useMemo,useRef} from 'react'
import {canReachEvent} from './interactionReach.js'
import bounds from './generated/atticFurnishingBounds.json'
import {useLibraryModel} from './useLibraryModel'
import {miniatureModel} from './miniatureModel.js'
export default function AtticFurnishings({onExperience}){
 const root=useRef(),telescope=bounds.find(s=>s.id==='attic-telescope')
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/attic_furnishings.glb')
 const model=useMemo(()=>{
  const copy=miniatureModel(scene)
  copy.traverse(o=>{
   if(!o.isMesh||!/tent.*cream.linen/i.test(o.name))return
   o.material=o.material.clone()
   o.material.transparent=true;o.material.depthWrite=false
   // Fade the linen when the trailing camera peers through the canopy.
   // In the passage itself, keep the illuminated roof and sheer side curtains.
   o.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying float clothHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nclothHeight=(modelMatrix*vec4(position,1.)).y-10.6;')
    shader.fragmentShader='varying float clothHeight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=mix(.08,.69,smoothstep(2.45,2.95,clothHeight))*(1.-smoothstep(12.95,14.1,cameraPosition.y));\n#include <opaque_fragment>')
   }
  })
  return copy
 },[scene])
 React.useEffect(()=>()=>model.traverse(o=>{if(o.isMesh&&/tent.*cream.linen/i.test(o.name))o.material.dispose()}),[model])
 return <group ref={root} onClick={e=>{
  const p=root.current.worldToLocal(e.point.clone()),[l,r,b,f]=telescope.rect
  if(p.x<l||p.x>r||p.z<b||p.z>f||p.y<.4||p.y>telescope.height[1]+.01)return
  e.stopPropagation();if(canReachEvent(e))onExperience?.('telescope')
 }}><primitive object={model} dispose={null}/></group>
}
