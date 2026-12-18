import React,{Suspense,useEffect,useRef,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import {useLibraryModel} from '../useLibraryModel.js'
import StaticBatch from '../StaticBatch.jsx'
import {artsSnapshot,subscribeArts,saveArts,recordExhibit} from '../arts/collection.js'
import {B,Orb,Rod,Hoop,click,gold,ivory,seq,wood} from '../arts/Decor.jsx'
import {FLOOR,gateInBloom} from './plan.js'
import {catalog,closestExhibit} from './catalog.js'
import {House} from './Glasshouse.jsx'
import {Flora} from './Flora.jsx'
import {Wildlife} from './Wildlife.jsx'
import Daylight from './Daylight.jsx'
import Furnishings from './Furnishings.jsx'

function Stonework({night,visits,season}){
 const {scene}=useLibraryModel(import.meta.env.BASE_URL+'models/conservatory.glb')
 const sculpture=name=><mesh geometry={scene.getObjectByName(name).geometry} receiveShadow>
  <meshStandardMaterial vertexColors roughness={.86} side={2}/>
 </mesh>
 return <>
  {catalog.filter(o=>o.kind==='석상'&&o.key!=='silence').map(({x,z,key,id,at})=>{
   const queen=key==='gorgon',scale=queen?1.72:1.08
   return <group key={key} position={[x,0,z]} scale={scale} rotation={[0,Math.atan2(at.x-x,at.z-z),0]} onClick={click(id)}>
    <StaticBatch>
     <Rod p={[0,.072,0]} w={.796} h={.144} c="#999485"/>
     <Rod p={[0,.236,0]} w={.66} top={.604} h={.19} c="#bdbba5"/>
     <Rod p={[0,.378,0]} w={.673} h={.114} c="#d2cebc"/>
     <B p={[0,.24,.641]} s={[.32,.12,.025]} c={gold}/>
     {seq(9,i=><Orb key={i} p={[.65*Math.cos(i*.82),.08,.73*Math.sin(i*.82)]} s={[.137,.122,.156]} c={i%2?'#808459':'#647551'}/>)}
    </StaticBatch>
    <group position={[0,.438,0]}>
     {sculpture(key)}
     {key==='walker'&&<group position={[0,1.56,0]} rotation={[0,.36*Math.sin(visits*1.71),0]}>{sculpture('listening')}</group>}
     {queen&&night&&<>
      <Hoop p={[0,1.183,.22]} w={.077} t={.013} c="#bfcecf"/>
      <Orb p={[0,1.18,.228]} s={[.028,.044,.024]} c="#87afb7" lit/>
     </>}
     {key==='reach'&&season==='spring'&&seq(5,i=><Orb key={i} p={[.51+.049*Math.cos(i*1.256),1.61+.049*Math.sin(i*1.256),.497]} s={[.039,.038,.029]} c="#e9babe"/>)}
    </group>
   </group>
  })}
  <group position={[24.5,0,-48.45]} onClick={click('garden-rib')}>
   <B p={[0,.21,0]} s={[6.85,.42,2.04]} c={wood}/>
   <B p={[0,.444,0]} s={[6.96,.072,2.09]} c={gold}/>
   <B p={[0,.512,0]} s={[6.84,.067,2.01]} c="#49574d"/>
   <group position={[0,.55,0]}>{sculpture('skeleton')}</group>
   <B p={[0,1.72,0]} s={[6.8,2.94,2]} c="#cdede4" alpha={.1}/>
  </group>
  <group position={[28.47,0,-46.27]} rotation={[0,-Math.PI/2,0]} onClick={click('garden-shell')}>
   <StaticBatch>
    <B p={[0,.48,0]} s={[1.37,.96,1.98]}/>
    <B p={[0,1.56,0]} s={[1.38,1.2,2]} c="#aed6d5" alpha={.21}/>
    {seq(38,i=>{
     const a=i*.35,r=.414*Math.exp(-i*.055)
     return <Orb key={i} p={[r*Math.cos(a),1.58+r*Math.sin(a),.36]} s={[r*.47,r*.249,r*.284]} c={i%2?ivory:'#c4ab82'} r={[0,0,a]}/>
    })}
   </StaticBatch>
  </group>
 </>
}

export default function ConservatoryWing({player,zone,time,weather,season}){
 const d=useSyncExternalStore(subscribeArts,artsSnapshot)
 const night=time==='night',open=d.vault||gateInBloom(time,season)
 const lastZone=useRef(),lastSeen=useRef(),check=useRef(0),light=useRef()
 useEffect(()=>{
  if(lastZone.current===zone)return
  lastZone.current=zone
  if(zone==='메두사의 정원')saveArts({medusaVisits:artsSnapshot().medusaVisits+1})
  if(zone==='비밀 종자실'&&!artsSnapshot().vault)saveArts({vault:true})
 },[zone])
 useFrame(({clock})=>{
  const p=player.current
  light.current.position.set(p.x+1,p.level-FLOOR+4,p.z-.86)
  if(clock.elapsedTime<check.current)return
  check.current=clock.elapsedTime+.27
  const item=closestExhibit(p,time,.86)
  if(item&&item.id!==lastSeen.current&&!artsSnapshot().fieldBook[item.id])recordExhibit(item.id)
  lastSeen.current=item?.id
 })
 return <group position={[0,FLOOR,0]}>
  <pointLight ref={light} color={night?'#fad49e':time==='evening'?'#ffd1a3':'#fff6df'} intensity={night?10:14} distance={14} decay={1.7}/>
  <House {...{time,weather,season,open}}/>
  <Daylight time={time} weather={weather}/>
  <Flora {...{player,night,time,season,weather,open}} music={d.musicBox&&!d.muted}/>
  <Wildlife {...{player,night}}/>
  <Furnishings/>
  <Suspense fallback={null}><Stonework visits={d.medusaVisits} {...{night,season}}/></Suspense>
 </group>
}
