import React,{useState,useRef,useId} from 'react'
import {Leaf,Footprints,Mail} from 'lucide-react'
const icons=[Leaf,Footprints,Mail]
export default function SettingsTabs({sections,initialSection}){
 const [selected,setSelected]=useState(()=>Math.max(0,sections.findIndex(s=>s.id===initialSection))),buttons=useRef([]),id=useId()
 function keyDown(event,index){
  const next=event.key==='ArrowRight'?(index+1)%sections.length:event.key==='ArrowLeft'?(index+sections.length-1)%sections.length:event.key==='Home'?0:event.key==='End'?sections.length-1:null
  if(next===null)return;event.preventDefault();setSelected(next);buttons.current[next]?.focus()
 }
 return <div className="miniature-settings">
  <p className="settings-intro">오늘의 서재를 편안하게 꾸며보세요.</p>
  <div className="settings-tabs" role="tablist" aria-label="환경 설정 분류">{sections.map((section,i)=>{const Icon=icons[i];return <button key={section.id} ref={node=>buttons.current[i]=node} id={`${id}-tab-${i}`} role="tab" aria-selected={selected===i} aria-controls={`${id}-panel-${i}`} tabIndex={selected===i?0:-1} onClick={()=>setSelected(i)} onKeyDown={event=>keyDown(event,i)}><Icon size={18} aria-hidden="true"/>{section.label}</button>})}</div>
  {sections.map((section,i)=><div key={section.id} id={`${id}-panel-${i}`} role="tabpanel" aria-labelledby={`${id}-tab-${i}`} hidden={selected!==i} tabIndex={0}>{section.content}</div>)}
 </div>
}
