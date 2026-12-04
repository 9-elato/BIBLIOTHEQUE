import {stampPassport} from './passport.js'
import React,{useState} from 'react'
import {Text} from '@react-three/drei'
import {canReachEvent} from './interactionReach.js'
import {holdDrink} from './cafeDrink.js'
import {BOOK_COCKTAILS,bookCocktail} from './bookBarMenu.js'
import {BOOK_BAR} from './readingLoungeLayout.js'
export function BookBarMenu(){
 const [message,setMessage]=useState('코타츠에 기대어 천천히 즐길 한 잔을 골라주세요.')
 return <><h2>책 한 권, 칵테일 한 잔</h2><p>2층 북바 · 이야기에서 떠올린 향과 빛깔을 잔에 담았습니다.</p>{BOOK_COCKTAILS.map(item=><div className="bookbar-cocktail" key={item.name}><img className="bookbar-menu-image" src={(import.meta.env?.BASE_URL||'/')+'menu/cocktails/'+item.image} alt={item.name+' 칵테일 그림'} width="512" height="512" loading="lazy"/><strong>{item.name}</strong><p>{item.description}</p><p className="bookbar-glass-detail">{item.design}</p>{[false,true].map(zero=><button key={String(zero)} aria-label={`${item.name} ${zero?'무알코올로':'칵테일 선택'}`} onClick={()=>{holdDrink(bookCocktail(item,zero));stampPassport('bookbar:order');setMessage(`「${item.name}」 ${zero?'무알코올 칵테일':'칵테일'}을 준비했습니다. 코타츠에서 한 모금씩 즐겨보세요.`)}}>{zero?'무알코올로':'칵테일 선택'}</button>)}</div>)}<p role="status">{message}</p><button onClick={()=>{holdDrink(null);setMessage('잔을 반납했습니다.')}}>잔 반납</button></>
}
export default function BookBar(){return <group position={[BOOK_BAR.point.x,1.38,-5.375]} userData={{noBatch:true}} onClick={e=>{e.stopPropagation();if(canReachEvent(e))window.dispatchEvent(new Event('bookbar-open'))}}><mesh position={[0,0,.035]}><planeGeometry args={[.65,.36]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh><Text position={[0,0,.04]} fontSize={.095} color="#eddfc4">BOOK BAR</Text></group>}
