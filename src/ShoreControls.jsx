import {isExpedition,startTrip,vehicleNames} from './dream/routes.js'
import Steering from './Steering.jsx'
import React,{useEffect,useRef} from 'react'
import {startWorm,stopWorm,dismountSpot,topSpeed} from './filmAlley/wormPath.js'
import './shore.css'

export const startShore=kind=>({kind,...(isExpedition(kind)?{pilot:startTrip(kind)}:kind.startsWith('worm-')?{pilot:startWorm(Number(kind.slice(-1)))}:{}),light:true,rest:false,view:false,rowing:true,keys:{}})
export default function ShoreControls({state,change,leave}){
 const boat=state.kind==='rowboat',van=state.kind==='camper'
 const toggle=key=>change(old=>({...old,[key]:!old[key]}))
 if(isExpedition(state.kind)||state.kind==='chocolate'||state.kind.startsWith('worm-'))return <CruiseControls {...{state,toggle,leave}}/>
 return <div className="shore-controls" role="group" aria-label={boat?'나룻배':van?'차박':'해변 캠핑'}>
  <div>
   {(boat||van)&&<button onClick={()=>change(s=>({...s,manual:!s.manual,rest:false,view:false}))}>{state.manual?(van?'원위치 주차':'자동 항로'):(boat?'직접 노 젓기':'모래사장 운전')}</button>}
   {state.manual?<Steering keys={state.keys}/>:boat?<button onClick={()=>toggle('rowing')}>{state.rowing?'노 젓기 멈춤':'노 젓기'}</button>:<>
    <button onClick={()=>toggle('rest')}>{state.rest?'일어나 앉기':'눕기'}</button>
    <button onClick={()=>toggle('light')}>{van?'실내등':'모닥불'} {state.light?'끄기':'켜기'}</button>
   </>}
   {!(state.manual&&van)&&<button onClick={()=>toggle('view')}>{state.view?'돌아보기':'바다 보기'}</button>}
   <button onClick={leave}>{boat?'선착장에 내리기':'해변으로'}</button>
  </div>
 </div>
}

const tilt=value=>Math.min(1.12,Math.max(-.78,value))
function Helm({state,leave}){
 const label=vehicleNames[state.kind]||'모래벌레'
 const {keys,pilot}=state,slider=useRef(),speed=useRef()
 useEffect(()=>{
  const update=()=>{
   slider.current.value=pilot.target
   speed.current.textContent=pilot.speed.toFixed(1)+' m/s'
  }
  const stop=()=>stopWorm(pilot)
  update()
  const timer=setInterval(update,120)
  window.addEventListener('blur',stop)
  return()=>{clearInterval(timer);window.removeEventListener('blur',stop)}
 },[pilot])
 return <>
  <div className="worm-speed"><Steering keys={keys} drive/>
   <input type="range" ref={slider} min="0" max={pilot.max||topSpeed} step=".1" defaultValue="0" aria-label={label+' 속도'} onInput={e=>{pilot.target=Number(e.target.value)}}/>
   <output ref={speed} aria-live="off"/><button onClick={()=>stopWorm(pilot)}>정지</button>
  </div>
  {!isExpedition(state.kind)&&<button onClick={()=>leave(dismountSpot(pilot))}>여기서 내리기</button>}
 </>
}
function CruiseControls({state,toggle,leave}){
 const worm=state.kind.startsWith('worm-'),rover=state.kind==='rover',drive=worm||isExpedition(state.kind)
 const drag=useRef(null),keys=state.keys
 const reset=()=>{keys.pan=0;keys.tilt=0}
 useEffect(()=>{
  const key=e=>{
   if(e.key==='Escape')leave()
   if(drive){
    if(e.code==='Space'&&e.target===document.body){e.preventDefault();keys.brake=true}
    return
   }
   if(e.key==='ArrowUp'||e.key==='ArrowDown')keys.tilt=tilt((keys.tilt||0)+(e.key==='ArrowUp'?.09:-.09))
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')keys.pan=(keys.pan||0)+(e.key==='ArrowLeft'?.12:-.12)
  }
  window.addEventListener('keydown',key)
  return()=>window.removeEventListener('keydown',key)
 },[keys,leave,drive])
 return <div className="shore-controls" style={{touchAction:'none'}} role="group" aria-label={drive?(vehicleNames[state.kind]||'모래벌레')+' 탑승':'초콜릿 강 유람선'}
  onPointerDown={e=>{
   if(e.target!==e.currentTarget)return
   e.currentTarget.setPointerCapture(e.pointerId)
   drag.current={x:e.clientX,y:e.clientY,angle:keys.pan||0,pitch:keys.tilt||0}
  }}
  onPointerMove={e=>{
   if(!drag.current)return
   keys.pan=drag.current.angle+(e.clientX-drag.current.x)*.009
   keys.tilt=tilt(drag.current.pitch+(e.clientY-drag.current.y)*.006)
  }}
  onLostPointerCapture={()=>{drag.current=null}}>
  <div>
   {drive?<Helm state={state} leave={leave}/>:<button onClick={()=>toggle('rowing')}>{state.rowing?'멈추기':'출발'}</button>}
   <button onClick={()=>{reset();toggle('view')}}>{rover?(state.view?'차량 뒤에서':'운전석 시야'):worm?(state.view?'뒤에서 보기':'등 위에서 보기'):state.view?'배 뒤에서':'뱃머리에서'}</button>
   <button onClick={reset}>정면 보기</button>
   <button onClick={()=>leave()}>{rover?'기지로 돌아가기':worm?'덤퍼로':'선착장에 내리기'}</button>
  </div>
 </div>
}
