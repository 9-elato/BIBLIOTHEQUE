import React,{useEffect,useState,useSyncExternalStore} from 'react'
import {COURSES} from './plan.js'
import {EXERCISES,artsSnapshot} from './collection.js'
import {subscribePerformance,performanceSnapshot,seconds,finishIfDue,playAction,stopPerformance} from './performance.js'
export default function StudioSession({close,rest}){
 const session=useSyncExternalStore(subscribePerformance,performanceSnapshot,performanceSnapshot)
 const [elapsed,setElapsed]=useState(0)
 useEffect(()=>{
  const timer=setInterval(()=>{
   const s=performanceSnapshot()
   if(s&&!s.finished){setElapsed(seconds(s));finishIfDue()}
  },48)
  const key=e=>{
   if(e.repeat||e.target.closest?.('button,input,select'))return
   if(e.code==='Space'){e.preventDefault();playAction()}
   if(['Digit1','Digit2','Digit3'].includes(e.code))playAction(Number(e.code.slice(5))-1)
  }
  window.addEventListener('keydown',key)
  return()=>{clearInterval(timer);window.removeEventListener('keydown',key);stopPerformance()}
 },[])
 if(!session)return null
 const {kind,finished,course,step,feedback,score,beat,duration}=session,beats=elapsed/beat,route=COURSES[course].route
 return <div className="arts-live">
  <b>{EXERCISES[kind]} · {finished?'마침':kind==='climb'?step+' / '+route.length:Math.max(0,Math.ceil(duration-elapsed))+'초'}</b>
  {finished?<><p role="status">{feedback} · {artsSnapshot().error||'운동 달력에 기록했습니다.'}</p>{!['dance','barre'].includes(kind)&&<button onClick={rest}>휴식 벤치로 걷기</button>}</>:
   kind==='climb'?<><p>{feedback||'다음 돌의 방향을 누르세요.'}</p>
    <div className="arts-options">{['왼쪽','가운데','오른쪽'].map((label,lane)=><button key={label} aria-pressed={lane===route[step]} onClick={()=>playAction(lane)}>{lane+1} · {label}</button>)}</div></>:
   kind==='barre'?<><p>{['플리에','탄뒤','소테','회전'][Math.min(3,Math.floor(beats/4))]} · {score}/16박</p>
    <button className="arts-tap" aria-pressed={Math.abs(beats-Math.round(beats))<.3} onClick={()=>playAction()}>박자 맞추기 · 스페이스</button></>:
   <progress max={duration} value={elapsed}/>}
  <button onClick={close}>{finished?'돌아가기':'동작 멈추기'}</button>
 </div>
}
