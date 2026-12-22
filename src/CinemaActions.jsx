import React,{useEffect,useState} from 'react'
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
export default function CinemaActions({status,seat}){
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
 return <div className="cinema-actions" role="group" aria-label="영화관 좌석 동작">
 <button disabled={!ready} onClick={()=>act('recline')}><kbd>R</kbd> {status.includes('젖혀')?'등받이 세우기':'좌석 젖히기'}</button>
 <button disabled={!ready||!kit.popcorn} onClick={()=>act('popcorn')} title={kit.popcorn?'세 번 집어 먹고 손을 내려놓아요':'로비에서 팝콘을 먼저 챙겨주세요'}><kbd>P</kbd> 팝콘 세 번 먹기</button>
 <button disabled={!ready||!kit.cola} onClick={()=>act('cola')} title={kit.cola?'':'로비에서 콜라를 먼저 챙겨주세요'}><kbd>G</kbd> 콜라 마시기</button>
 {typeof AudioContext!=='undefined'&&<button title="스피커 10곳의 방향을 들어 보세요. 앞은 높은음, 뒤는 낮은음입니다." onClick={()=>soundCheck(seat)}>좌석 음향 확인</button>}
 <button onClick={()=>window.dispatchEvent(new Event('movie-journal-open'))}>{ended?'상영이 끝났어요 · 지금 감상 남기기':'영화 감상 기록'}</button>{(!kit.popcorn||!kit.cola)&&<small>간식은 로비에서 챙길 수 있어요.</small>}
 {/먹는 중|마시는 중|정리 중/.test(status)&&<small>다른 동작은 손을 내려놓은 뒤 이어집니다. E를 누르면 정리하고 일어나요.</small>}
 </div>
}
