import {stampPassport} from './passport.js'
import React,{useState,useEffect,useRef} from 'react'
import {Box as B} from './GroundFloor.jsx'
import MiniatureSurface from './MiniatureSurface.jsx'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {PRIVATE_PANTRY} from './cafeExpansion.js'
import {canReachEvent} from './interactionReach.js'
import {holdDrink,drinkRecipe} from './cafeDrink.js'
export function PrivatePantryMenu(){
 const [stage,setStage]=useState('ready'),[snack,setSnack]=useState(false),timer=useRef()
 useEffect(()=>()=>clearTimeout(timer.current),[])
 return <><h2>2층 작은 다과대</h2><p>커피를 천천히 내리거나 준비된 허브차를 챙겨 창가로 돌아가세요.</p><button disabled={stage==='brewing'} onClick={()=>{setStage('brewing');timer.current=setTimeout(()=>{holdDrink(drinkRecipe({name:'2층 드립 커피'}));setStage('coffee');stampPassport('pantry:coffee')},2400)}}>{stage==='brewing'?'물을 붓고 커피를 내리는 중…':'커피 내리기 · 머그에 받기'}</button><button disabled={stage==='brewing'} onClick={()=>{holdDrink({name:'따뜻한 허브차',temperature:'hot',color:'#b6ac63',vessel:'mug'});setStage('tea');stampPassport('pantry:tea')}}>허브차 챙기기</button><button onClick={()=>{if(!snack)stampPassport('pantry:snack');setSnack(v=>!v)}}>{snack?'다과 접시 내려놓기':'비스킷과 말린 과일 챙기기'}</button><p role="status">{stage==='coffee'?'커피 머그를 들었습니다.':stage==='tea'?'따뜻한 허브차를 들었습니다.':''}{snack?' 비스킷과 말린 과일을 작은 접시에 준비했습니다.':''}</p>{snack&&<svg viewBox="0 0 240 100" width="240" style={{maxWidth:'100%'}} role="img" aria-label="접시에 담은 비스킷 두 개와 말린 과일"><ellipse cx="120" cy="55" rx="105" ry="35" fill="#e9dec7" stroke="#b8a47b"/>{[70,112].map(x=><g key={x}><circle cx={x} cy="50" r="22" fill="#ba8c4c"/>{[-6,6].map(d=><circle key={d} cx={x+d} cy="50" r="2" fill="#6e4a27"/>)}</g>)}{[160,179,169].map((x,i)=><ellipse key={i} cx={x} cy={43+i*12} rx="10" ry="6" fill="#886047"/>)}</svg>}</>
}
export default function PrivatePantry({onOpen}){return <group position={[PRIVATE_PANTRY.x,0,PRIVATE_PANTRY.z]} rotation={[0,Math.PI,0]} onClick={e=>{e.stopPropagation();if(canReachEvent(e))onOpen('private-pantry')}}>
 <B p={[0,.5,0]} s={[5,1,1.2]} c="#243b32"/><MiniatureSurface p={[0,1.05,0]} s={[5,.10,1.2]} c="#9a8060"/>
 <B p={[-1.6,1.35,-.15]} s={[.45,.5,.4]} c="#292c2b"/><B p={[-1.6,1.12,.1]} s={[.6,.04,.5]} c="#92754c"/>
 <B p={[-1.6,1.73,-.15]} s={[.30,.25,.30]} c="#736752"/>
 {/* The drippers rest on a bridge, with space for the cups below. */}
 {[-.85,.7].map(x=><B key={x} p={[x,1.285,-.15]} s={[.035,.37,.035]} c="#9e8056"/>)}
 <B p={[-.075,1.465,-.15]} s={[1.6,.035,.45]} c="#9e8056"/>
 {[-.55,.4].map(x=><group key={x}><mesh position={[x,1.2,0]}><BlenderPropGeometry kind="cylinder" args={[.12,.09,.2,20,1,true]}/><meshStandardMaterial color="#ede3cd" side={2} roughness={.3}/></mesh><mesh position={[x+.13,1.21,0]}><BlenderPropGeometry kind="torus" args={[.055,.012,8,16]}/><meshStandardMaterial color="#ede3cd" roughness={.3}/></mesh><mesh position={[x,1.585,0]}><BlenderPropGeometry kind="cylinder" args={[.16,.045,.2,20,1,true]}/><meshStandardMaterial color="#c9b48e" side={2}/></mesh></group>)}
 <MiniatureSurface p={[1.6,1.13,0]} s={[.85,.04,.7]} c="#d6c6a9" kind="ceramic"/>
 {[-.22,0,.22].map(x=><mesh key={x} position={[1.6+x,1.17,0]}><BlenderPropGeometry kind="cylinder" args={[.1,.1,.04,16]}/><meshStandardMaterial color="#bd9859" roughness={.9}/></mesh>)}
 </group>}
