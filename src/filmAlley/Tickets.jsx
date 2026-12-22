import React,{useState,useEffect} from 'react'
import {films,byFilm} from './places.js'
import {setMix,soundAt} from './records.js'
import {useFilm} from './useFilm.js'
import './film.css'

const emblems={
 candy:<g>
  <path d="M10 34c9-7 32-3 34 2s-19 2-20 8 23 0 25 5M13 39c5-4 16-2 16-1s-13 3-12 8 19 3 19 7" strokeWidth="2.4"/>
  <g transform="rotate(-14 32 21)"><circle cx="32" cy="21" r="9"/><path d="M23 20 15 16v11l8-5m18-2 8-4v11l-8-5M26 27l8-15M32 30l7-13"/></g></g>,

 lantern:<><rect x="17" y="17" width="30" height="29" rx="12"/><path d="M23 14h18M25 49h14M32 9v5m0 35v6M18 25h28m-29 6h30m-29 6h28M29 18q-10 14 0 27m6-27q10 14 0 27"/></>,
 cake:<><path d="M13 44h38M32 44v6m-9 1h18M19 43q-8-12 5-14h16q13 2 5 14M24 29q-4-9 8-10t8 10M18 34q4 6 8 0t7 0 7 0 7 0"/><circle cx="32" cy="16" r="3"/></>,
 moon:<><path d="M35 12a20 20 0 1 0 16 27A18 18 0 0 1 35 12M43 18v10m-5-5h10m-18 6v6m-3-3h6M18 51q11-9 28 0"/></>,
 sun:<><circle cx="35" cy="23" r="8" fill="currentColor"/><path d="M9 40q16-14 29-4t15 4M15 46q13-1 20-8t19-6M20 51q14-11 27-3"/></>
}
function Emblem({mark}){
 return <svg aria-hidden="true" viewBox="0 0 64 64" stroke="currentColor" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
  <circle cx="32" cy="32" r="29" strokeDasharray="1 3"/>{emblems[mark]}
 </svg>
}
export function TicketBook({expanded=false}){
 const data=useFilm()
 const list=films.filter(f=>data.tickets[f.id]).sort((a,b)=>data.tickets[a.id].localeCompare(data.tickets[b.id]))
 return <details className="film-book" open={expanded||undefined}>
  <summary>영화 골목 기념 티켓　{list.length} / {films.length}</summary>
  {data.error?<p role="alert">{data.error}</p>:<>
   {list.map(f=><article className="film-ticket" key={f.id} style={{'--ticket-ink':f.ink,'--ticket-paper':f.paper}}>
    <Emblem mark={f.mark}/><div><b>{f.name}</b><span>〈{f.film}〉</span>
     <time dateTime={data.tickets[f.id]}>첫 방문　{new Date(data.tickets[f.id]).toLocaleString('ko-KR',{dateStyle:'medium',timeStyle:'short'})}</time>
    </div><small>N° 0{films.indexOf(f)+1}</small>
   </article>)}
   {list.length<films.length&&<p>아직 걷지 않은 곳</p>}
   {films.filter(f=>!data.tickets[f.id]).map(f=><p key={f.id}>{f.hint}</p>)}
   <small>입장하면 한 장씩 간직합니다. 공장 비밀문의 황금 티켓은 사탕 상자에서 찾을 수 있습니다.</small>
  </>}
 </details>
}
export function FilmMix({place}){
 const data=useFilm(),[error,warn]=useState('')
 const mix=soundAt(data,place)
 return <details className="film-book"><summary>{byFilm[place]?.name||'골목길'} 소리</summary>
  {['music','effects'].map(key=><label key={key} className="film-volume">{key==='music'?'배경음':'환경음'}
   <input type="range" aria-label={key==='music'?'이 장소의 배경음':'이 장소의 환경음'} min="0" max="100" value={Math.round(mix[key]*100)} onChange={e=>{
    try{setMix(place,{...mix,[key]:Number(e.target.value)/100});warn('')}catch{warn('소리 설정을 저장하지 못했습니다.')}
   }}/><output>{Math.round(mix[key]*100)}%</output></label>)}
  <small>이 장소에만 적용됩니다. 전체 음량이 꺼져 있으면 들리지 않습니다.</small>
  {error&&<p role="alert">{error}</p>}
 </details>
}
export function TicketNotice(){
 const [ticket,set]=useState('')
 useEffect(()=>{
  let timer
  const show=e=>{clearTimeout(timer);set(e.detail);timer=setTimeout(()=>set(''),3900)}
  window.addEventListener('film-ticket',show)
  return()=>{clearTimeout(timer);window.removeEventListener('film-ticket',show)}
 },[])
 return ticket?<div className="film-notice" role="status"><Emblem mark={byFilm[ticket].mark}/>{byFilm[ticket].name} 기념 티켓을 수첩에 넣었어요.</div>:null
}
