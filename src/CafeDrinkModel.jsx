import {useFrame} from '@react-three/fiber'
import CeramicCup from './CeramicCup.jsx'
import BookCocktailModel from './BookCocktailModel.jsx'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import React,{useMemo,useEffect} from 'react'
import {CatmullRomCurve3,Vector3,TubeGeometry} from 'three'
import {SodaLid} from './CinemaSnacks.jsx'
import {CINEMA_STRAW_TIP} from './cinemaActions.js'
function CinemaStraw({tip=CINEMA_STRAW_TIP}){
 const geometry=useMemo(()=>new TubeGeometry(new CatmullRomCurve3([new Vector3(0,.18,0),new Vector3(0,.43,0),new Vector3(0,.49,-.06),new Vector3(...tip)]),16,.009,6,false),[tip])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 return <mesh geometry={geometry}><meshStandardMaterial color="#e6d9c3" roughness={.65}/></mesh>
}
function CocoaSteam(){
 const wisps=React.useRef()
 useFrame(({clock})=>{
  if(!wisps.current)return
  wisps.current.children.forEach((p,i)=>{
   const t=(clock.elapsedTime*.51+i*.31)%1
   p.position.set(.045*Math.sin(3*t+2*i),.24+t*.24,.045*Math.cos(i*2))
   p.material.opacity=.21*Math.sin(Math.PI*t)
  })
 })
 return <group ref={wisps}>{[0,1,2].map(i=><mesh key={i} scale={[.026,.067,.026]}><sphereGeometry args={[1,7,5]}/><meshBasicMaterial transparent depthWrite={false} color="#faf7ed"/></mesh>)}</group>
}
export default function CafeDrinkModel({drink}){
 if(drink.vessel==='egg')return <mesh position={[0,.117,0]} scale={[.087,.117,.09]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color={drink.color} roughness={.88}/></mesh>
 if(drink.vessel==='bottle')return <group>
  <mesh position={[0,.11,0]}><cylinderGeometry args={[.096,.082,.22,24]}/><meshStandardMaterial color={drink.color}/></mesh>
  <mesh position={[0,.25,0]}><cylinderGeometry args={[.039,.096,.065,24]}/><meshStandardMaterial color={drink.color}/></mesh>
  <mesh position={[0,.30,0]}><cylinderGeometry args={[.042,.042,.043,20]}/><meshStandardMaterial color="#eee8d2"/></mesh>
  <mesh position={[0,.133,0]}><cylinderGeometry args={[.095,.091,.071,24]}/><meshStandardMaterial color={drink.name==='요구르트'?'#bf6e51':'#fff4db'}/></mesh>
 </group>
 if(drink.cocktailId)return <BookCocktailModel drink={drink}/>
 const iced=drink.vessel==='glass',h=iced?(drink.zeroProof?.32:.38):drink.vessel==='cup'?.182:.23,r=iced?(drink.zeroProof?.123:.105):drink.vessel==='cup'?.146:.13
 return <group>
 {drink.steam&&<CocoaSteam/>}
 {drink.garnish&&<group position={[0,h*.92,0]}>
  {drink.garnish==='시나몬'?<mesh rotation={[-Math.PI/2,0,0]}><torusGeometry args={[r*.48,.009,6,20]}/><meshStandardMaterial color="#f5debb"/></mesh>:
   [0,1,2].map(i=><mesh key={i} position={[(i-1)*.026,.006,r*.79]} rotation={[0,i*.69,.45]} scale={drink.garnish==='민트'?[.023,.011,.057]:[.024,.024,.024]}><sphereGeometry args={[1,10,7]}/><meshStandardMaterial color={drink.garnish==='민트'?'#699952':drink.garnish==='살구'?'#e9a15a':'#463965'}/></mesh>)}
 </group>}
 {iced?<><mesh position={[0,h/2,0]}><BlenderPropGeometry kind="cylinder" args={[r,r*.82,h,24,1,true]}/><meshStandardMaterial color={iced?'#d4e7e0':'#f1e7d4'} transparent={iced} opacity={iced?.28:1} depthWrite={!iced} roughness={iced?.13:.35} side={2}/></mesh>
 <mesh position={[0,.015,0]}><BlenderPropGeometry kind="cylinder" args={[r*.82,r*.82,.03,24]}/><meshStandardMaterial color={iced?'#c9dcd6':'#e2d6bf'} roughness={.3}/></mesh>
 </>:<CeramicCup height={h} radius={r}/>}
 <mesh name="drink-liquid" position={[0,h*.45,0]}><BlenderPropGeometry kind="cylinder" args={[r*.9,r*.76,h*.8,24]}/><meshStandardMaterial color={drink.color} roughness={.35}/></mesh>
 {iced&&<>{[0,1,2].map(i=><mesh key={i} position={[Math.cos(i*2.1)*.045,h*.86,Math.sin(i*2.1)*.045]} rotation={[.2,i,.3]}><BlenderPropGeometry kind="box" args={[.07,.06,.07]}/><meshStandardMaterial color="#e1f1e6" transparent opacity={.65} roughness={.12}/></mesh>)}{drink.straw==='cinema'?<><SodaLid/><CinemaStraw tip={drink.strawTip}/></>:drink.straw!==false&&<mesh position={[.055,h*.85,0]} rotation={[0,0,-.13]}><BlenderPropGeometry kind="cylinder" args={[.009,.009,h*.7,8]}/><meshStandardMaterial color="#393d35"/></mesh>}</>}
 </group>
}
