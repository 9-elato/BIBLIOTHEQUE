import {maruZ} from '../seaWalk.js'
import React,{useSyncExternalStore} from 'react'
import {journal,subscribeJournal,observe} from './journal.js'
import {present,byId,twinSea} from './plan.js'
import {Rooms} from './Rooms.jsx'
import {Grounds} from './Grounds.jsx'
import Thresholds from './Thresholds.jsx'

// Called at the existing walking checkpoint. No position polling while flying or touring.
export function noticeGround(s,zone,world){
 const found=journal().found
 if(journal().error||Math.abs(s.level)>.12)return
 const near=(x,z,r)=>Math.hypot(s.x-x,s.z-z)<r
 if(zone==='정거장 대합실')observe('shelter',world.weather==='fog'?'fog':null)
 if(zone==='담쟁이 골목')observe('lane')
 if(zone==='정거장 정원')observe('court')
 if(near(-12.76,36.7,2.12))observe('arrow')
 if(zone==='중앙 홀'&&near(-4.62,-6.53,2.82))observe('gaze')
 if(zone==='벽난로 라운지'&&near(-13.8,-5.48,2.19))observe('stars')
 if(zone==='바다 마루'&&near(-15,maruZ(-13.69),2.7)&&twinSea(world))observe('sea')
 if(zone==='향과 차의 방'&&found.violet)observe('teaPrint')
}
export default function BetweenWorld(props){
 const d=useSyncExternalStore(subscribeJournal,journal,journal)
 const visible=id=>present(byId[id],props,d.found)
 if(props.pocket)return <Thresholds souvenir={d.returns[props.pocket]} key={props.pocket} {...props}/>
 return <><Rooms {...props} d={d} visible={visible}/><Grounds {...props} d={d} visible={visible}/></>
}
