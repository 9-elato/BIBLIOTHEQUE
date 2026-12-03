import {SHELF_GOODS} from './cafeGoodsDisplay.js'
import {upholstery} from './cafeUpholstery.js'
import React,{useMemo} from 'react'
import {useLibraryModel} from './useLibraryModel'
import {canReachEvent} from './interactionReach.js'
export default function CafeReferenceGoods({onSelect}){
 const {scene}=useLibraryModel(`${import.meta.env.BASE_URL}models/cafe_reference_goods.glb`)
 const items=useMemo(()=>SHELF_GOODS.map(([node,name,p,scale])=>{const object=scene.getObjectByName(node).clone(true);if(node==='ScarfSnowman')object.traverse(o=>{if(o.isMesh&&o.material?.name==='Warm cream fabric')o.material=upholstery('#eee3cf','velvet');else if(o.isMesh&&o.material?.name==='Olive knit')o.material=upholstery('#687247')});return {name,p,scale,object}}),[scene])
 return <group>{items.map(({name,p,scale,object})=><group key={name} position={p} scale={scale} onClick={e=>{e.stopPropagation();if(canReachEvent(e))onSelect(name)}}><primitive object={object} dispose={null}/></group>)}</group>
}
