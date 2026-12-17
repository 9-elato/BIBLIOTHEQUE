import React,{useState} from 'react'
import {portraits,portraitById,sheets} from './castPortraits.js'

export function Face({id,size=48,x=0,y=0}){
 const portrait=portraitById.get(id)
 if(!portrait)return null
 const {sheet,x:left,y:top,w,h}=portrait,[width,height]=sheets[sheet]
 const scale=size/Math.max(w,h)
 return <svg width={size} height={size} x={x} y={y} className="cast-face" aria-hidden="true" focusable="false">
  <svg x={(size-w*scale)/2} y={(size-h*scale)/2} width={w*scale} height={h*scale}
   viewBox={[left,top,w,h].join(' ')} overflow="hidden">
   <image width={width} height={height} href={import.meta.env.BASE_URL+'cast/'+sheet+'.png'}/>
  </svg>
 </svg>
}

export default function CastPortrait({person,choose}){
 const current=portraitById.get(person.portrait)
 const [open,setOpen]=useState(false),[category,setCategory]=useState(current?.category||'인물')
 const pick=id=>{choose(id);setOpen(false)}
 return <div className="cast-portrait">
  <div className="cast-person-title">
   {current?<Face id={current.id} size={52}/>:<span aria-hidden="true">{person.name.slice(0,1)}</span>}
   <div><h4>{person.name}</h4><small>{[person.group,person.role].filter(Boolean).join(' · ')||'등장인물'}</small></div>
   {choose&&<button type="button" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'닫기':current?'얼굴 바꾸기':'얼굴 고르기'}</button>}
  </div>
  {open&&choose&&<div className="cast-picker">
   <div className="cast-tools" role="group" aria-label="얼굴 종류">
    {[...new Set(portraits.map(p=>p.category))].map(c=><button type="button" key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}
   </div>
   <div className="cast-faces" key={category}>{portraits.filter(p=>p.category===category).map(p=>
    <button type="button" key={p.id} title={p.label} aria-label={p.label} aria-pressed={p.id===current?.id} onClick={()=>pick(p.id)}>
     <Face id={p.id} size={42}/>
    </button>)}</div>
   {current&&<button type="button" onClick={()=>pick('')}>이름만 표시</button>}
  </div>}
 </div>
}
