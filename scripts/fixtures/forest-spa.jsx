// Render actual spa components in isolation without loading a user's records.
import React,{Suspense,useEffect,useState} from 'react'
import {Box3} from 'three'
import {createRoot} from 'react-dom/client'
import {Canvas,useThree} from '@react-three/fiber'
import Basement from '../../src/Basement.jsx'
import ForestSpaPanel from '../../src/ForestSpaPanel.jsx'
import AvatarModels from '../../src/AvatarModels.jsx'
import {SPA_SEATS} from '../../src/forestSpaLayout.js'
import {advanceSeating,startSitting} from '../../src/seating.js'
import {SeasonContext} from '../../src/SeasonContext.js'
import {changeSpaOutfit,spaVisitSnapshot,spaOutfit,updateSpaVisit} from '../../src/forestSpaState.js'
import {changeRobe,SPA_MENU} from '../../src/spaRest.js'
import {drinkSnapshot,holdDrink} from '../../src/cafeDrink.js'
import '../../src/style.css'
import '../../src/mobile/sheets.css'
import '../../src/quietActivities.css'
import '../../src/responsiveInterface.css'
import '../../src/inkPaper.css'
import '../../src/controls.css'

const player={current:{x:14,z:0,level:-5.2}},moving={current:false},pose={current:{amount:0}}
function Probe(){
 const {camera,scene}=useThree()
 useEffect(()=>{
  window.look=(from,to)=>{
   camera.position.set(...from);camera.lookAt(...to)
   camera.updateMatrixWorld()
  }
  window.look([15.5,7,23.9],[16,-5.2,35.6])
  window.measure=()=>{
   const robe=scene.getObjectByName('Spa cotton robe')
   const root=robe.parent.parent.parent,local=robe.parent.matrixWorld.clone().invert()
   const parts={}
   root.traverse(node=>{
    if(!node.isMesh||!node.name||!/body|eye|boot|arm|head|sheet|forepaw|bib|bell|pear|fur|leg|garment/i.test(node.name))return
    const box=new Box3().setFromObject(node,true).applyMatrix4(local)
    parts[node.name]=[...box.min,...box.max].map(x=>Math.round(x*100))
   })
   return parts
  }
  window.spaSceneReady=()=>!!scene.getObjectByName('Spa cotton robe')&&!!scene.getObjectByName('Pool_herb')
 },[camera,scene])
 return null
}
function Test(){
 const [station,setStation]=useState(null),[character,setCharacter]=useState('saha')
 const [time,setTime]=useState('noon'),[season,setSeason]=useState('spring')
 const [location,place]=useState({position:[14,-5.2,-2.5]})
 const [weather,setWeather]=useState('sunny')
 useEffect(()=>{
  Object.assign(window,{showStation:setStation,kit:()=>spaOutfit(character),drink:drinkSnapshot,visit:spaVisitSnapshot,
   showAvatar:id=>{setCharacter(id);changeRobe(id,'mint');changeSpaOutfit(id,{towel:'horns'});holdDrink(SPA_MENU.fridge[0])},
   testPack:()=>{
    const seat=SPA_SEATS.find(s=>s.id==='spa-clay-mat')
    let sitting=startSitting({...seat.entry,level:seat.level,character,yaw:0},seat)
    sitting.posture='lying'
    for(let i=0;i<250;i++){
     const step=advanceSeating(sitting,1/60)
     sitting=step.seating;pose.current=step.pose
    }
    const p=pose.current
    place({position:[p.x,p.y,p.z],rotation:[p.recline,p.rotation,0,'YXZ']})
    updateSpaVisit({pack:true});holdDrink(null)
    window.look([5.25,-1.79,17.38],[4.52,-4.42,18.13])
   },
   testMirror:()=>{
    place({position:[15.85,-5.2,-1.7],rotation:[0,-Math.PI/2,0]})
    updateSpaVisit({pack:false,mirror:true});pose.current={amount:0}
    window.look([14.26,-3.72,-1.10],[17.64,-4.05,-1.68])
   },
   setSeason,setWeather,setTime})
 },[character])
 return <div className="app">
  <div style={{position:'fixed',inset:0}}>
   <Canvas camera={{fov:58,near:.05,far:130}} dpr={1}>
    <color attach="background" args={['#c8dbe0']}/>
    <ambientLight intensity={1.2}/><hemisphereLight args={['#fff5e9','#776750',1.1]}/>
    <directionalLight intensity={1.3} position={[18,10,15]}/>
    <SeasonContext.Provider value={season}>
     <Suspense fallback={null}>
      <Basement occupied visible time={time} weather={weather}/>
      <group {...location}>
       <AvatarModels player={player} pose={pose} character={character} moving={moving}/>
      </group><Probe/>
     </Suspense>
    </SeasonContext.Provider>
   </Canvas>
  </div>
  {station&&<ForestSpaPanel key={station} character={character} station={station} season={season} time={time} weather={weather}
   onWeather={setWeather} onTime={setTime} onSeason={setSeason} onClose={()=>setStation(null)}/>}
 </div>
}
createRoot(document.getElementById('root')).render(<Test/>)
