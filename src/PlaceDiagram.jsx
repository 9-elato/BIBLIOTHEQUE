import React from 'react'
import {MapPin} from 'lucide-react'
import {located,realPlace} from './literaryData.js'
import './placeDiagram.css'

export function placeLabel(p){
 if(p.type==='상징')return '상징 공간'
 if(p.reality==='fictional')return '가상 장소'
 if(located(p))return '실제 장소 · 핀'
 if(realPlace(p))return '실제 장소'
 return '실재 미확인'
}

export const storyPlaces=rows=>rows.filter(p=>p.type==='배경'||p.type==='상징')

export default function PlaceDiagram({rows,active,onSelect}){
 const stops=storyPlaces(rows)
 if(!stops.length)return null
 return <section className="story-sketch" aria-label="작품 속 약도">
  <header><strong>작품 속 약도</strong><small>이야기 순서 · <MapPin size={13} aria-hidden/> 실제 장소</small></header>
  <ol>{stops.map((p,i)=>{
   const reverse=i%4>=2
   return <li key={p.id} style={{gridColumn:reverse?2-i%2:1+i%2,gridRow:1+Math.floor(i/2)}}
    data-next={i===stops.length-1?'end':i%2?'south':reverse?'west':'east'}>
    <button type="button" onClick={()=>onSelect(p)} aria-pressed={p.id===active}>
     <small><span>{String(i+1).padStart(2,'0')}</span><span>{realPlace(p)&&<MapPin size={13} aria-hidden/>}{realPlace(p)?'실제 장소':placeLabel(p)}</span></small>
     <b>{p.name||'새 장소'}</b>
    </button>
   </li>
  })}</ol>
 </section>
}
