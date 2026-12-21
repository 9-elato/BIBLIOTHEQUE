import React,{useLayoutEffect,useRef} from 'react'
import {localDateKey} from './activityRecords.js'
import {noteFields} from './readingArchive.js'

export default function DatedNotes({items=[],change,focus}){
 const [selected,select]=React.useState(focus)
 const [blank,setBlank]=React.useState(null)
 const target=useRef(null),pendingFocus=useRef(false)
 const rows=blank?[blank,...items]:items
 const active=selected??(rows.length===1?rows[0].id:null)
 useLayoutEffect(()=>{
  if(!target.current||(!pendingFocus.current&&focus!==active))return
  const text=target.current.querySelector('textarea')
  if(pendingFocus.current)text?.focus({preventScroll:true})
  pendingFocus.current=false
  const frame=requestAnimationFrame(()=>text?.scrollIntoView({block:'nearest'}))
  return ()=>cancelAnimationFrame(frame)
 },[active,focus])
 function edit(item,patch){
  const next={...item,...patch}
  if(item===blank){
   // Choosing a date or opening an empty note should never create a record.
   if(!next.text.trim()){setBlank(next);return}
   setBlank(null)
   change([next,...items])
  }else change(items.map(row=>row.id===item.id?next:row))
 }
 function add(){
  const item=blank||items.find(n=>!n.text.trim())
  if(item&&item.id===active){target.current?.querySelector('textarea')?.focus();return}
  const next=item||{id:crypto.randomUUID(),day:localDateKey(),kind:'quote',text:''}
  if(!item)setBlank(next)
  pendingFocus.current=true
  select(next.id)
 }
 function remove(item){
  if(item.text.trim()&&!confirm('이 날짜의 기록 한 건을 삭제할까요?'))return
  if(item===blank)setBlank(null)
  else change(items.filter(row=>row.id!==item.id))
  select(null)
 }
 return <details className="dated-notes" open={focus?true:undefined}>
  <summary>날짜별 기록{items.length?' · '+items.length:''}</summary>
  <button type="button" onClick={add}>기록 추가</button>
  {rows.map(item=>active===item.id?
   <div key={item.id} className="dated-note" ref={target}>
    <div className="reading-dates">
     <label>기록일<input type="date" aria-label="기록일" value={item.day} onChange={e=>edit(item,{day:e.target.value})}/></label>
     <label>기록 종류<select aria-label="기록 종류" value={item.kind} onChange={e=>edit(item,{kind:e.target.value})}>
      {Object.entries(noteFields).map(([id,label])=><option key={id} value={id}>{label}</option>)}
     </select></label>
    </div>
    <textarea aria-label="날짜별 기록 내용" placeholder="이날 남기고 싶은 문장" rows={3} value={item.text} onChange={e=>edit(item,{text:e.target.value})}/>
    <button type="button" onClick={()=>remove(item)}>{blank===item?'취소':'이 기록 삭제'}</button>
   </div>:
   <button type="button" className="dated-preview" key={item.id} onClick={()=>select(item.id)}>
    <small>{item.day} · {noteFields[item.kind]}</small><span>{item.text||'내용 쓰기'}</span>
   </button>)}
 </details>
}
