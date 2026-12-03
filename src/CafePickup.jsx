import React,{useSyncExternalStore} from 'react'
import {subscribeOrder,orderSnapshot,collectDrink} from './cafeDrink.js'
import {CAFE_SERVICE} from './cafeLayout.js'
import {canReachEvent} from './interactionReach.js'
import CafeDrinkModel from './CafeDrinkModel.jsx'
import MiniatureSurface from './MiniatureSurface.jsx'
export default function CafePickup({onOpen}){
 const drink=useSyncExternalStore(subscribeOrder,orderSnapshot,orderSnapshot)
 return <group position={CAFE_SERVICE.pickup} userData={{noBatch:true}} onClick={e=>{
  e.stopPropagation();if(!canReachEvent(e))return
  if(!collectDrink())onOpen({type:'cafe-sign',text:'PICK UP · 음료 수령\n작은 메뉴판에서 음료를 골라주세요. 준비된 잔을 클릭하면 손에 들 수 있어요.'})
 }}>
  <MiniatureSurface p={[0,.018,0]} s={[.54,.036,.43]} c="#75533a"/>
  <MiniatureSurface p={[0,.043,0]} s={[.32,.014,.31]} c="#ddd0b4" kind="leather"/>
  {drink&&<group position={[0,.05,0]}><CafeDrinkModel drink={drink}/></group>}
 </group>
}
