import React,{useEffect,useState,useSyncExternalStore} from 'react'
import {subscribeDream,dreamSnapshot,loadDream,crossing,chartReturn,saveDream,brightNight,collect,passage} from './discoveries.js'
import {drinkRecipe,drinkSnapshot,holdDrink} from '../cafeDrink.js'
import {REALMS} from './atlas.js'
import './dream.css'

export const useDream=()=>useSyncExternalStore(subscribeDream,dreamSnapshot)
export function useDreamPassage({teleport,setTeleport,setExperience,setMode,stopJoy}){
 const [pending,travel]=useState(null)
 useEffect(()=>{
  const refresh=()=>loadDream()
  refresh()
  window.addEventListener('library-records-updated',refresh)
  return()=>window.removeEventListener('library-records-updated',refresh)
 },[])
 useEffect(()=>{
  if(!pending)return
  passage.opening=pending.id
  let cancelled=false
  const {dest}=pending
  // Fetch just the next map while the door is opening. A failed download
  // leaves the visitor at the original door with the route still available.
  const ready=dest.realm?import('./DreamStage.jsx').then(m=>m.loadScene(dest.realm)):Promise.resolve()
  let finish
  const animation=new Promise(resolve=>{finish=setTimeout(resolve,650)})
  Promise.all([ready,animation]).then(()=>{
   if(cancelled)return
   const s=dreamSnapshot()
   if(dest.realm)saveDream({visited:[...s.visited,dest.realm],bridge:!!s.bridge||dest.realm==='bridge'})
   setTeleport(t=>({...dest,seq:t.seq+1}))
   travel(null)
  },()=>{if(!cancelled){travel(null);setExperience('dream:retry')}})
  return()=>{cancelled=true;clearTimeout(finish);passage.opening=null}
 },[pending,setTeleport,setExperience])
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
 return {enter,revisit,cancel:()=>travel(null),transition:pending&&<div role="status" className="dream-crossing">✧　{REALMS[pending.dest.realm]?.name||'다락으로 돌아가는 길'}</div>}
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
