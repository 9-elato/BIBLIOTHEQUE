import React from 'react'
import {Box as B} from './GroundFloor.jsx'
import {canReachEvent} from './interactionReach.js'
import CafeGoodsThumbnail from './CafeGoodsThumbnail.jsx'
export default function CafeCatalogDisplay({items,Sign,onOpen}){
 return <group name="Editable cafe goods display" position={[-26.5,0,19.5]}>
  {[-2.55,2.55].map(x=><B key={x} p={[x,1.95,-.1]} s={[.06,1.9,.12]} c="#69503a"/>)}
  {[1.18,2.13].map(y=><B key={y} p={[0,y,-.03]} s={[5.2,.055,.4]} c="#927354"/>)}
  {items.slice(0,8).map((item,i)=><group key={item.id} position={[-2.05+(i%4)*1.35,1.3+Math.floor(i/4)*.95,0]}>
   <group onClick={e=>{e.stopPropagation();if(canReachEvent(e))onOpen({type:'cafe-sign',goodsName:item.id})}}><B p={[0,.32,0]} s={[1.05,.76,.055]} c="#e8dcc3"/><CafeGoodsThumbnail item={item} position={[0,.32,.035]} size={[.97,.69]}/></group>
   <Sign text={item.name} position={[0,-.17,.03]} size={[1.14,.25]} compact action={{type:'cafe-sign',goodsName:item.id}}/>
  </group>)}
  <Sign text={items.length?'굿즈 전체 보기 · '+items.length+'점':'새 굿즈 준비 중'} position={[0,1.04,.51]} size={[2.7,.26]} compact action={{type:'cafe-sign',goodsZone:true}}/>
 </group>
}
