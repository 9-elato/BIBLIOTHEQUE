import {SheetHandle} from './mobile/SheetHandle.jsx'
import {stampPassport} from './passport.js'
import PanelMover from './PanelMover.jsx'
import React,{useEffect,useRef,useState} from 'react'
import {quietMotion} from './quietActivities.js'
import {springVisit,SPRING_HERB,springTea,springTeaAction,advanceSpringTea,restSpringCup,toggleSpringTowel} from './springRest.js'
import './quietActivities.css'
export default function SpringRestPanel({kind,onClose}){
 const tea=kind==='quiet-spring-tea',[stored,setStored]=useState(springVisit.stored),[stage,setStage]=useState('shelf'),close=useRef()
 useEffect(()=>{const previous=document.activeElement;close.current?.focus();restSpringCup();setStage('shelf');Object.assign(quietMotion,{kind,stage:tea?'shelf':'idle',color:SPRING_HERB.color});const timer=tea?setInterval(()=>{const before=springTea.stage,next=advanceSpringTea();if(before==='sipping'&&next==='ready')stampPassport('spring:sip');quietMotion.stage=next;setStage(next)},50):null;return()=>{clearInterval(timer);restSpringCup();Object.assign(quietMotion,{kind:null,stage:'idle'});previous?.focus()}},[kind,tea])
 const act=action=>{const next=springTeaAction(action);setStage(next);Object.assign(quietMotion,{stage:next,started:springTea.started})}
 const keys=e=>{if(e.key==='Escape'){e.stopPropagation();onClose()}if(e.key==='Tab'){const items=[...e.currentTarget.querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length),i=items.indexOf(document.activeElement);e.preventDefault();items[(i+(e.shiftKey?-1:1)+items.length)%items.length]?.focus()}}
 return <div className="quiet-backdrop"><section className="quiet-dialog" role="dialog" aria-modal="true" aria-label={tea?'온천 뒤 허브차':'온천 준비 공간'} onKeyDown={keys}><SheetHandle/>
 <button ref={close} className="quiet-close" onClick={onClose}>닫기 ×</button><PanelMover name={kind+" 창"}/><p className="eyebrow">FOREST BATH · REST</p><h2>{tea?SPRING_HERB.name:'수건을 챙기는 자리'}</h2>
 {tea?<><p>{SPRING_HERB.note}입니다. 몸을 말린 뒤 마른 바닥에서 쉬어가세요.</p><div className="quiet-choices"><button disabled={stage!=='shelf'} onClick={()=>act('lift')}>선반에서 잔 들기</button><button disabled={stage!=='ready'} onClick={()=>act('sip')}>허브차 한 모금</button><button disabled={stage!=='ready'} onClick={()=>act('place')}>선반에 잔 내려놓기</button></div><p role="status">{({shelf:'잔이 작은 선반에 놓여 있습니다.',lifting:'잔을 조심스럽게 들어 올립니다.',ready:'잔을 들고 있습니다.',sipping:'허브차를 천천히 마십니다.',placing:'선반 위에 잔을 내려놓습니다.'})[stage]}</p></>:<><p>수건은 입욕할 때 머리 위에 자동으로 놓입니다. 모자와 안경은 입욕 중 벗고, 나온 뒤 다시 착용합니다.</p><div className="quiet-choices"><button aria-pressed={stored} onClick={()=>{setStored(toggleSpringTowel());stampPassport('spring:towel')}}>{stored?'사용한 수건 반납하기':'깨끗한 수건 챙기기'}</button></div><p role="status">{stored?'수건 한 장을 챙겼습니다.':'깨끗한 수건은 왼쪽 밝은 트레이, 사용한 수건은 오른쪽 짙은 바구니입니다.'}</p><p>온천에서 완전히 나오면 수건으로 몸을 말리고 물방울이 점차 줄어듭니다. 반대편 가림막 옆 허브차 선반에서 쉬어갈 수 있습니다.</p></>}
 </section></div>
}
