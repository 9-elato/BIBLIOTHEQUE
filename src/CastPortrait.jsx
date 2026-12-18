import React,{useState} from 'react'
import {portraits,portraitById,sheets} from './castPortraits.js'

import {clayCategory,claySheets} from './karamazovPortraits.js'

export function Face({id,size=48,x=0,y=0}){
 const portrait=portraitById.get(id)
 if(!portrait)return null
 const {sheet,x:left,y:top,w,h}=portrait,[width,height]=sheets[sheet]
 const scale=size/Math.max(w,h)
 return <svg width={size} height={size} x={x} y={y} className="cast-face" aria-hidden="true" focusable="false">
  <svg x={(size-w*scale)/2} y={(size-h*scale)/2} width={w*scale} height={h*scale}
   viewBox={[left,top,w,h].join(' ')} overflow="hidden">
   <image width={width} height={height} href={import.meta.env.BASE_URL+'cast/'+sheet+'.'+(portrait.format||'png')}/>
  </svg>
 </svg>
}

export default function CastPortrait({person,choose}){
 const current=portraitById.get(person.portrait)
 const [open,setOpen]=useState(false),[category,setCategory]=useState(current?.category||'인물')
 const [page,setPage]=useState(current?.page??0)
 const pages=Object.keys(claySheets).length
 const clay=category===clayCategory
 const pick=id=>{choose(id);setOpen(false)}
 return <div className="cast-portrait">
  <div className="cast-person-title">
   {current?<Face id={current.id} size={52}/>:<span aria-hidden="true">{person.name.slice(0,1)}</span>}
   <div><h4>{person.name}</h4><small>{[person.group,person.role].filter(Boolean).join(' · ')||'등장인물'}</small></div>
   {choose&&<button type="button" aria-expanded={open} onClick={()=>{if(!open&&current){setCategory(current.category);setPage(current.page??0)}setOpen(!open)}}>{open?'닫기':current?'얼굴 바꾸기':'얼굴 고르기'}</button>}
  </div>
  {open&&choose&&<div className="cast-picker">
   <div className="cast-tools" role="group" aria-label="얼굴 종류">
    {[...new Set(portraits.map(p=>p.category))].map(c=><button type="button" key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}
   </div>
   {clay&&<div className="cast-pages">
    <button type="button" aria-label="이전 초상 모음" disabled={page===0} onClick={()=>setPage(page-1)}>‹</button>
    <select aria-label="카라마조프 초상 모음" value={page} onChange={e=>setPage(Number(e.target.value))}>
     {Array.from({length:pages},(_,i)=><option key={i} value={i}>모음 {i+1} · {i*10+1}–{i*10+10}</option>)}
    </select>
    <button type="button" aria-label="다음 초상 모음" disabled={page===pages-1} onClick={()=>setPage(page+1)}>›</button>
   </div>}
   <div className="cast-faces" key={category+page}>{portraits.filter(p=>p.category===category&&(!clay||p.page===page)).map(p=>
    <button type="button" key={p.id} title={p.label} aria-label={p.label} aria-pressed={p.id===current?.id} onClick={()=>pick(p.id)}>
     <Face id={p.id} size={42}/>
    </button>)}</div>
   {current&&<button type="button" onClick={()=>pick('')}>이름만 표시</button>}
  </div>}
 </div>
}
