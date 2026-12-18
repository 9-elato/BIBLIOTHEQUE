import React,{useLayoutEffect,useRef} from 'react'
import {localDateKey} from './activityRecords.js'
import {noteFields} from './readingArchive.js'

export default function DatedNotes({items=[],change,focus}){
 const target=useRef(null)
 useLayoutEffect(()=>{
  if(!focus||!target.current)return
  const frame=requestAnimationFrame(()=>target.current?.scrollIntoView({block:'center'}))
  return ()=>cancelAnimationFrame(frame)
 },[focus])
 function edit(id,patch){change(items.map(item=>item.id===id?{...item,...patch}:item))}
 function add(){
  change([{id:crypto.randomUUID(),day:localDateKey(),kind:'quote',text:''},...items])
 }
 return <details className="dated-notes" open={focus?true:undefined}>
  <summary>날짜별 기록{items.length?' · '+items.length:''}</summary>
  <button type="button" onClick={add}>기록 추가</button>
  {items.map(item=><div key={item.id} className="dated-note" ref={focus===item.id?target:null}>
   <div className="reading-dates">
    <label>기록일<input type="date" aria-label="기록일" value={item.day} onChange={e=>edit(item.id,{day:e.target.value})}/></label>
    <label>기록 종류<select aria-label="기록 종류" value={item.kind} onChange={e=>edit(item.id,{kind:e.target.value})}>
     {Object.entries(noteFields).map(([id,label])=><option key={id} value={id}>{label}</option>)}
    </select></label>
   </div>
   <textarea aria-label="날짜별 기록 내용" rows={3} value={item.text} onChange={e=>edit(item.id,{text:e.target.value})}/>
   <button type="button" onClick={()=>{if(!item.text||confirm('이 날짜의 기록 한 건을 삭제할까요?'))change(items.filter(other=>other.id!==item.id))}}>이 기록 삭제</button>
  </div>)}
 </details>
}
