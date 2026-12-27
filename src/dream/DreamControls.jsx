import React,{useEffect,useState,useSyncExternalStore} from 'react'
import {subscribeDream,dreamSnapshot,loadDream,FLIGHT_REALMS,flightLanding,crossing,chartReturn,saveDream,brightNight,collect,passage} from './discoveries.js'
import {drinkRecipe,drinkSnapshot,holdDrink} from '../cafeDrink.js'
import Steering from '../Steering.jsx'
import {landingSpot} from './flightPath.js'
import {REALMS} from './atlas.js'
import './dream.css'

export const useDream=()=>useSyncExternalStore(subscribeDream,dreamSnapshot)
export function useDreamPassage({teleport,experience,setTeleport,setExperience,setMode,stopJoy}){
 const [pilot,control]=useState(null)
 useEffect(()=>{if(experience!=='dream:flight')control(null)},[experience])
 const start=(home,guardian=dreamSnapshot().guardian)=>{
  stopJoy();setMode('third');setExperience('dream:flight')
  if(home)setTeleport(t=>({room:'estate',seq:t.seq+1}))
  control({keys:{},x:0,z:home?23:3,y:home?25:14,yaw:Math.PI,home,guardian})
 }
 const touchDown=()=>{
  const spot=landingSpot(teleport.realm,pilot)
  if(!spot)return false
  setTeleport(t=>({...t,spot,seq:t.seq+1}))
  setExperience(null)
  return true
 }
 const [pending,travel]=useState(null)
 useEffect(()=>{
  const refresh=()=>loadDream()
  refresh()
  window.addEventListener('library-records-updated',refresh)
  return()=>window.removeEventListener('library-records-updated',refresh)
 },[])
 useEffect(()=>{
  if(!pending)return
  if(pending.id==='flight'&&experience!=='dream:flight'){travel(null);return}
  if(pending.arriving){
   const timer=setTimeout(()=>{travel(null);setExperience(null)},2600)
   return()=>clearTimeout(timer)
  }
  passage.opening=pending.id
  let cancelled=false
  const {dest}=pending
  // Fetch just the next map while the door is opening. A failed download
  // leaves the visitor at the original door with the route still available.
  const ready=dest.realm?import('./DreamStage.jsx').then(m=>m.loadScene(dest.realm)):Promise.resolve()
  let finish
  const animation=new Promise(resolve=>{finish=setTimeout(resolve,pending.id==='flight'?2400:650)})
  Promise.all([ready,animation]).then(()=>{
   if(cancelled)return
   const s=dreamSnapshot()
   if(dest.realm)saveDream({visited:[...s.visited,dest.realm],bridge:!!s.bridge||dest.realm==='bridge'})
   setTeleport(t=>({...dest,seq:t.seq+1}))
   travel(pending.id==='flight'?{...pending,arriving:true,started:performance.now()}:null)
  },()=>{if(!cancelled){travel(null);setExperience('dream:retry')}})
  return()=>{cancelled=true;clearTimeout(finish);passage.opening=null}
 },[pending,setTeleport,setExperience,experience])
 function enter(id,to){
  const dest=crossing(teleport.realm,id,to,teleport.origin)
  if(!dest||pending)return
  stopJoy();setExperience(null);setMode('third');travel({id,dest})
 }
 function revisit(id){
  const dest=chartReturn(id,teleport.origin)
  if(!dest||pending)return
  stopJoy();setExperience(null);setMode('third');travel({id:'chart',dest})
 }
 function flyTo(to){
  const dest=flightLanding(teleport.realm,to,teleport.origin)
  if(dest&&!pending)travel({id:'flight',guardian:dreamSnapshot().guardian,dest,started:performance.now()})
 }
 const flight=pending?.id==='flight'?pending:null
 return {enter,revisit,flyTo,flight,pilot,start,touchDown,cancel:()=>travel(null),transition:pending&&!flight&&<div role="status" className="dream-crossing">✧　{REALMS[pending.dest.realm]?.name||({snowWardrobe:'탈의실로 돌아가는 길',literaryShelf:'문학과 여행 서가로 돌아가는 길'}[pending.dest.room]||'다락으로 돌아가는 길')}</div>}
}
export function FlightControls({realm,dream,land}){
 const {flight,flyTo,cancel,pilot,start,touchDown}=dream
 const [hint,tell]=useState('')
 useEffect(()=>{
  const back=e=>{if(e.key==='Escape'){cancel();land()}}
  window.addEventListener('keydown',back)
  return()=>window.removeEventListener('keydown',back)
 },[cancel,land])
 return <div className="dream-flight">
  {pilot?<><Steering keys={pilot.keys} air/><small>{hint||(realm?REALMS[realm].name:'저택 정원 · 들판 · 조개 해변')}</small><button onClick={()=>{if(!touchDown())tell(realm?'섬의 빈 바닥 위로 이동하세요.':'정원과 들판, 해안의 빈 땅 위로 이동하세요.')}}>아래에 착륙</button></>:!flight&&<><button onClick={()=>start(false)}>섬 자유 비행</button><button onClick={()=>start(true)}>저택 상공</button></>}
  {pilot?null:flight?<span role="status">{REALMS[flight.dest.realm].name} {flight.arriving?'착륙 중':'비행 중'}</span>:
  <select aria-label="비행 목적지" value="" onChange={e=>flyTo(e.target.value)}>
   <option disabled value="">다른 섬으로 비행</option>
   {FLIGHT_REALMS.filter(id=>id!==realm).map(id=><option key={id} value={id}>{REALMS[id].name}</option>)}
  </select>}
  <button onClick={()=>{cancel();land()}}>{pilot?.home?'정원으로':pilot?'출발점으로':flight&&!flight.arriving?'비행 취소':'여기 내리기'}</button>
 </div>
}
export function DreamBed({status,time,weather,onTime,onWeather,setMode}){
 const s=useDream(),[sleeping,sleep]=useState(false)
 function pose(value){
  setMode('third')
  window.dispatchEvent(new CustomEvent('library-seat-pose',{detail:value}))
 }
 useEffect(()=>{
  if(!sleeping)return
  const t=setTimeout(()=>{onTime('night');onWeather('sunny');pose('lying');sleep(false)},1250)
  return()=>clearTimeout(t)
 },[sleeping])
 const looking=status.includes('천창'),lying=looking||status.includes('누워')
 useEffect(()=>{
  if(!looking||!brightNight(time,weather))return
  const follow=()=>collect('star')
  window.addEventListener('dream-star',follow)
  return()=>window.removeEventListener('dream-star',follow)
 },[looking,time,weather])
 return <>
 <button onClick={()=>pose(lying?'sitting':'lying')}><kbd>R</kbd> {lying?'다시 앉기':'누워 천창 보기'}</button>
 <button onClick={()=>pose(looking||!lying?'reading':'lying')}><kbd>{lying?'H':''}</kbd> {looking||!lying?'누워 읽기':'천창 보기'}</button>
 {!brightNight(time,weather)&&<button onClick={()=>{pose('lying');sleep(true)}}>맑은 밤까지 잠들기</button>}
 {sleeping&&<div className="dream-sleep">어느새 비구름이 걷히고 별빛이 스며듭니다.</div>}
 {looking&&brightNight(time,weather)&&(s.found.includes('star')?<span className="dream-whisper">서쪽 지붕의 황동 망원경에서 같은 빛이 반짝입니다.</span>:<button className="dream-gold" onClick={()=>collect('star')}>✧ 낯선 별 따라가기</button>)}
 </>
}
export function DreamSeat({status,open}){
 if(/앉는 중|일어나는 중|누워|천창/.test(status))return null
 return <>
 {status.includes('책상')&&<button onClick={()=>open('dream:note')}>일기 쓰기</button>}
 <button onClick={()=>{if(!drinkSnapshot())holdDrink(drinkRecipe({name:'별꽃 홍차'}));window.dispatchEvent(new Event('dream-sip'))}}>차 한 모금</button>
 </>
}
