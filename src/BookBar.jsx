import React,{useState} from 'react'
import {Box as B} from './GroundFloor'
import {Text} from '@react-three/drei'
import {canReachEvent} from './interactionReach.js'
import {drinkRecipe,holdDrink} from './cafeDrink.js'
import {BOOK_BAR} from './readingLoungeLayout.js'
const menu=[{name:'북바 커피',description:'커피'},{name:'얼그레이',description:'얼그레이 홍차'},{name:'말차 라테',description:'말차 라테'}]
export function BookBarMenu(){
 const [message,setMessage]=useState('책과 함께할 음료를 골라주세요.')
 return <><h2>2층 북바</h2><p>버건디 소파에서 책과 함께 쉬어가는 시간.</p>{menu.map(item=><div key={item.name}><strong>{item.name}</strong>{['hot','iced'].map(t=><button key={t} onClick={()=>{holdDrink(drinkRecipe(item,t));setMessage(`${item.name} · ${t==='hot'?'따뜻한 머그':'차가운 잔'}을 준비했습니다. 창을 닫고 소파에 앉아보세요.`)}}>{t==='hot'?'따뜻하게':'차갑게'}</button>)}</div>)}<p role="status">{message}</p><button onClick={()=>{holdDrink(null);setMessage('잔을 반납했습니다.')}}>잔 반납</button></>
}
export default function BookBar(){return <group position={[BOOK_BAR.point.x,1.38,-4.05]} userData={{noBatch:true}} onClick={e=>{e.stopPropagation();if(canReachEvent(e))window.dispatchEvent(new Event('bookbar-open'))}}><mesh position={[0,0,.035]}><planeGeometry args={[.65,.36]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh><Text position={[0,0,.04]} fontSize={.095} color="#eddfc4">BOOK BAR</Text></group>}
