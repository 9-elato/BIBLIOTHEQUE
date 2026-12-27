import React,{useEffect,useState} from 'react'
import PanelMover from './PanelMover.jsx'
import {CINEMA_SPEAKERS} from './cinemaRoomLayout.js'
import {CINEMA_LOCAL_CHAIRS} from './cafeExpansion.js'
import {recordStorage} from './recordStorage'
import {readCinemaKit} from './cinemaKitState'
const read=()=>{try{return readCinemaKit(recordStorage.getItem('mll-cinema-kit'))}catch{return readCinemaKit(null)}}
function soundCheck(seat){
 const [x,z]=CINEMA_LOCAL_CHAIRS[Number(seat?.id?.match(/\d+$/)?.[0])]||[-23,26]
 const ctx=new AudioContext()
 CINEMA_SPEAKERS.forEach(({p},i)=>{
  const tone=ctx.createOscillator(),pan=ctx.createStereoPanner(),gain=ctx.createGain()
  const dx=x-p[0],dz=(p[2]-z)*.65,distance=Math.hypot(dx,dz,1.9)
  pan.pan.value=dx/distance
  tone.frequency.value=dz>0?440:330
  const t=ctx.currentTime+.25*i
  gain.gain.setValueAtTime(0,t).linearRampToValueAtTime(.16/distance,t+.03).linearRampToValueAtTime(0,t+.21)
  tone.connect(gain).connect(pan).connect(ctx.destination)
  tone.start(t);tone.stop(t+.23)
 })
 setTimeout(()=>ctx.close(),2800)
}
export default function CinemaActions({status,seat,stand,view,setView}){
 const [ended,setEnded]=useState(false)
 useEffect(()=>{
  const end=()=>setEnded(true),play=()=>setEnded(false)
  window.addEventListener('library-film-ended',end)
  window.addEventListener('library-cafe-film-active',play)
  return ()=>{window.removeEventListener('library-film-ended',end);window.removeEventListener('library-cafe-film-active',play)}
 },[])
 const [kit,setKit]=useState(read)
 useEffect(()=>{const sync=()=>setKit(read());window.addEventListener('library-records-dirty',sync);window.addEventListener('library-records-updated',sync);return()=>{window.removeEventListener('library-records-dirty',sync);window.removeEventListener('library-records-updated',sync)}},[])
 const ready=!/앉는 중|일어나는 중|이동 공간|나오는 중|먹는 중|마시는 중|정리 중|조절 중/.test(status)
 const act=detail=>window.dispatchEvent(new CustomEvent('library-cinema-action',{detail}))
 const screen=view==='first'
 const [folded,fold]=useState(false)
 const label=status.split(' · ').at(-1)
 return <div className="cinema-deck" data-movable-panel role="group" aria-label="영화관 좌석 동작">
  <div className="cinema-bar">
   <PanelMover name="좌석 동작 창" compact label={seat.code} foldable={false}/>
   <button onClick={()=>{setView(screen?'third':'first');fold(false)}}>{screen?'좌석 보기':'스크린 보기'}</button>
   <button onClick={stand}><kbd>E</kbd> 일어나기</button>
   {!screen&&<button aria-label={folded?'좌석 동작 펼치기':'좌석 동작 접기'} aria-expanded={!folded} onClick={()=>fold(!folded)}>{folded?'＋':'−'}</button>}
  </div>
  {!screen&&!folded&&<>
   <div className="cinema-actions">
    <button disabled={!ready} onClick={()=>act('recline')}><kbd>R</kbd> {status.includes('젖혀')?'세우기':'젖히기'}</button>
    <button disabled={!ready||!kit.popcorn} onClick={()=>act('popcorn')} title="팝콘 세 번 먹기"><kbd>P</kbd> 팝콘</button>
    <button disabled={!ready||!kit.cola} onClick={()=>act('cola')} title="콜라 마시기"><kbd>G</kbd> 콜라</button>
    {typeof AudioContext!=='undefined'&&<button title="스피커 방향 확인" onClick={()=>soundCheck(seat)}>음향</button>}
    <button onClick={()=>window.dispatchEvent(new Event('movie-journal-open'))}>{ended?'감상 쓰기':'기록'}</button>
   </div>
   {(!ready||!kit.popcorn||!kit.cola)&&<span role="status">{!ready?label:'간식은 소지품에서 챙겨주세요.'}</span>}
  </>}
 </div>
}
