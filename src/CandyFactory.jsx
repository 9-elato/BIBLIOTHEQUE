import React,{useRef,useMemo,useState} from 'react'
import {useFrame} from '@react-three/fiber'
import * as THREE from 'three'
import CandyGarden from './CandyGarden.jsx'
import CandyFactoryArchitecture from './CandyFactoryArchitecture.jsx'
import CandyFactoryMachines from './CandyFactoryMachines.jsx'
import CandyFactoryGarden from './CandyFactoryGarden.jsx'
import {FactoryLabel,SoftBlock} from './CandyFactoryPrimitives.jsx'
import {FACTORY_STATIONS,factoryZoneAt} from './candyFactoryLayout.js'
import useCandyProgress from './useCandyProgress.js'
import useCandyFactoryAudio from './useCandyFactoryAudio.js'
import {canReachEvent} from './interactionReach.js'

export default function CandyFactory({shop,time,season,onOpen=()=>{},exitView}){
 const ref=useRef(),poll=useRef(0),point=useMemo(()=>new THREE.Vector3(),[]),[zone,setZone]=useState('garden'),[progress]=useCandyProgress()
 useFrame(({camera},dt)=>{poll.current+=dt;if(poll.current<.5||!ref.current)return;poll.current=0;ref.current.worldToLocal(point.copy(camera.position));const next=factoryZoneAt(point.x,point.z);setZone(old=>old===next?old:next)})
 useCandyFactoryAudio(progress,zone)
 return <group ref={ref} name="bonbon-grand-factory">
  <CandyFactoryArchitecture shop={shop} time={time} season={season} ticket={progress.ticket}/>
  <CandyGarden/><CandyFactoryGarden/><CandyFactoryMachines/>{exitView}
  {FACTORY_STATIONS.map(s=><group key={s.id} name={'factory-station-'+s.id} position={[s.x,0,s.z]} userData={{noBatch:true,noCameraCollision:true}} onClick={e=>{e.stopPropagation();if(canReachEvent(e))onOpen('candy-factory-'+s.id)}}>
   <SoftBlock p={[0,.55,0]} s={[.08,1.1,.08]} c="#b69759"/>
   <FactoryLabel text={s.title} sub={s.detail} p={[0,1.45,0]} w={s.id==='welcome'?3.8:2.6} h={.65}/>
  </group>)}
 </group>
}
