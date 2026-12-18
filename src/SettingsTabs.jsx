import React,{useState,useRef,useId} from 'react'
export default function SettingsTabs({sections,initialSection}){
 const [selected,setSelected]=useState(()=>Math.max(0,sections.findIndex(s=>s.id===initialSection))),buttons=useRef([]),id=useId()
 function keyDown(event,index){
  const next=event.key==='ArrowRight'?(index+1)%sections.length:event.key==='ArrowLeft'?(index+sections.length-1)%sections.length:event.key==='Home'?0:event.key==='End'?sections.length-1:null
  if(next===null)return;event.preventDefault();setSelected(next);buttons.current[next]?.focus()
 }
 return <div className="miniature-settings">
  <div className="settings-tabs" role="tablist" aria-label="환경 설정 분류">{sections.map((section,i)=><button key={section.id} ref={node=>buttons.current[i]=node} id={`${id}-tab-${i}`} role="tab" aria-selected={selected===i} aria-controls={`${id}-panel-${i}`} tabIndex={selected===i?0:-1} onClick={()=>setSelected(i)} onKeyDown={event=>keyDown(event,i)}>{section.label}</button>)}</div>
  {sections.map((section,i)=><div key={section.id} id={`${id}-panel-${i}`} role="tabpanel" aria-labelledby={`${id}-tab-${i}`} hidden={selected!==i} tabIndex={0}>{section.content}</div>)}
 </div>
}
