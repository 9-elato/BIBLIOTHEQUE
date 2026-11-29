import {upholstery} from './cafeUpholstery.js'
import React,{useMemo} from 'react'
import {useLibraryModel} from './useLibraryModel'
import {canReachEvent} from './interactionReach.js'
export default function CafeReferenceGoods({onSelect}){
 const {scene}=useLibraryModel(`${import.meta.env.BASE_URL}models/cafe_reference_goods.glb`)
 const items=useMemo(()=>[['ReadingGhost','독서하는 유령 소형 조각상',[-22.4,1.42,15.86],.65],['ScarfSnowman','눈사람 인형',[-24.1,1.42,15.86],.68],['MeltedMagnet','녹은 눈사람 모양 냉장고 마그넷',[-22.85,1.44,16],.6]].map(([node,name,p,scale])=>{const object=scene.getObjectByName(node).clone(true);if(node==='ScarfSnowman')object.traverse(o=>{if(o.isMesh&&o.material?.name==='Warm cream fabric')o.material=upholstery('#eee3cf','velvet');else if(o.isMesh&&o.material?.name==='Olive knit')o.material=upholstery('#687247')});return {name,p,scale,object}}),[scene])
 return <group>{items.map(({name,p,scale,object})=><group key={name} position={p} scale={scale} onClick={e=>{e.stopPropagation();if(canReachEvent(e))onSelect(name)}}><primitive object={object} dispose={null}/></group>)}</group>
}
