import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import CandyFactoryMachines from './CandyFactoryMachines.jsx'
import FactoryStaff from './FactoryStaff.jsx'
import FactoryVault from './FactoryVault.jsx'
import CandyGarden from './CandyGarden.jsx'
import CandyFactoryArchitecture from './CandyFactoryArchitecture.jsx'
import {localShopPoint} from './alleyInteriorLayout.js'
import useCandyProgress from './useCandyProgress.js'
import {canReachEvent} from './interactionReach.js'

export default function CandyFactory({shop,time,season,onOpen=()=>{},exitView,player}){
 const [progress]=useCandyProgress(),focus=useRef({x:0,z:32})
 useFrame(()=>{
  if(!player?.current)return
  const [x,z]=localShopPoint(shop,player.current.x,player.current.z)
  focus.current.x=x
  focus.current.z=z
 })
 const action=id=>e=>{
  e.stopPropagation()
  if(id==='lookout'&&player?.current.level<4.57)return
  if(canReachEvent(e,3.65))onOpen('candy-factory-'+id)
 }
 return <group name="bonbon-grand-factory">
  <CandyFactoryArchitecture shop={shop} time={time}/>
  <CandyGarden focus={focus}/>
  <CandyFactoryMachines time={time} progress={progress}/>
  <FactoryVault action={action} time={time} progress={progress}/>
  <FactoryStaff {...{time,progress,focus,action,onOpen}}/>
  {exitView}
 </group>
}
