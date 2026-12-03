import React,{useEffect,useRef,useState} from 'react'
import {quietMotion} from './quietActivities.js'
import {springVisit} from './springRest.js'
import './quietActivities.css'
export default function SpringRestPanel({kind,onClose}){
 const tea=kind==='quiet-spring-tea',[stored,setStored]=useState(springVisit.stored),[sipping,setSipping]=useState(false),close=useRef(),timer=useRef()
 useEffect(()=>{const previous=document.activeElement;close.current?.focus();Object.assign(quietMotion,{kind,stage:tea?'ready':'idle',color:'#b49c69'});return()=>{clearTimeout(timer.current);Object.assign(quietMotion,{kind:null,stage:'idle'});previous?.focus()}},[kind,tea])
 const sip=()=>{if(sipping)return;setSipping(true);Object.assign(quietMotion,{stage:'sipping',started:Date.now()});timer.current=setTimeout(()=>{setSipping(false);quietMotion.stage='ready'},2400)}
 const keys=e=>{if(e.key==='Escape'){e.stopPropagation();onClose()}if(e.key==='Tab'){const items=[...e.currentTarget.querySelectorAll('button')].filter(b=>!b.disabled),i=items.indexOf(document.activeElement);e.preventDefault();items[(i+(e.shiftKey?-1:1)+items.length)%items.length]?.focus()}}
 return <div className="quiet-backdrop"><section className="quiet-dialog" role="dialog" aria-modal="true" aria-label={tea?'온천 뒤 차 한 잔':'온천 준비 공간'} onKeyDown={keys}>
 <button ref={close} className="quiet-close" onClick={onClose}>닫기 ×</button><p className="eyebrow">FOREST BATH · REST</p><h2>{tea?'온천 뒤 차 한 잔':'수건을 챙기는 자리'}</h2>
 {tea?<><p>몸을 말린 뒤 라운지의 마른 바닥에서 따뜻한 차를 천천히 마셔보세요.</p><div className="quiet-choices"><button disabled={sipping} onClick={sip}>{sipping?'한 모금 마시는 중…':'따뜻한 차 한 모금'}</button></div><p role="status">{sipping?'잔을 들어 천천히 마십니다.':'잔이 준비되어 있습니다.'}</p></>:<><p>수건은 입욕할 때 머리 위에 자동으로 놓입니다. 모자와 안경은 입욕 중 벗고, 나온 뒤 다시 착용합니다.</p><div className="quiet-choices"><button aria-pressed={stored} onClick={()=>{springVisit.stored=!stored;springVisit.returned=stored;setStored(!stored)}}>{stored?'사용한 수건 반납하기':'깨끗한 수건 챙기기'}</button></div><p role="status">{stored?'수건 한 장을 챙겼습니다.':'깨끗한 수건은 왼쪽, 반납 바구니는 오른쪽입니다.'}</p><p>온천에서 완전히 나오면 수건으로 몸을 말리는 동작이 자동으로 이어집니다. 반대편 낮은 가림막 옆 차 준비대에서 쉬어갈 수 있습니다.</p></>}
 </section></div>
}
