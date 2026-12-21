import React from 'react'
import DatedNotes from './DatedNotes.jsx'
import {STATUSES} from './data.js'
import {noteFields,statusLabel} from './readingArchive.js'
import {localDateKey} from './activityRecords.js'

export default function SessionHistory({history,update,focus,active,editable}){
 function edit(row,patch){
  update({history:history.map(h=>h.id===row.id?{...h,...patch}:h)})
 }
 const target=React.useRef(null)
 React.useEffect(()=>{
  if(focus?.tab!=='history'||focus.noteId)return
  const field=focus.field&&target.current?.querySelector('[data-note="'+focus.field+'"]')
  const element=field||target.current
  element?.scrollIntoView({block:field?'center':'nearest'})
 },[focus])
 return <div className="session-history">
  {history.map((row,i)=><fieldset key={row.id} ref={row.id===focus?.session?target:null} disabled={!editable}>
   <legend>{i+1}번째 읽기</legend>
   <div className="reading-dates">
    <label>읽기 시작<input type="date" value={row.start||''} onChange={e=>edit(row,{start:e.target.value})}/></label>
    <label>마친 날<input type="date" value={row.end||''} min={row.start||undefined} onChange={e=>edit(row,{end:e.target.value})}/></label>
   </div>
   {active===row.id?<p>현재 회차 · {statusLabel(row.status)}　상태와 감상은 ‘내 기록’에서 수정합니다.</p>:
    <label>상태<select value={row.status==='읽고 싶음'?row.status:statusLabel(row.status)} onChange={e=>edit(row,{status:e.target.value})}>
     {STATUSES.map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></label>}
   {row.reading&&<details open={row.id===focus?.session}>
    <summary>이 회차의 독서 노트</summary>
    {Object.entries(noteFields).map(([key,label])=><label key={key}>{label}
     <textarea data-note={key} rows={2} aria-label={label} value={row.reading[key]||''} onChange={e=>edit(row,{reading:{...row.reading,[key]:e.target.value}})}/>
    </label>)}
    <DatedNotes items={row.reading.entries} focus={row.id===focus?.session?focus?.noteId:undefined} change={entries=>edit(row,{reading:{...row.reading,entries}})}/>
   </details>}
   <label>이번 읽기의 기록<textarea rows={2} value={row.notes||''} onChange={e=>edit(row,{notes:e.target.value})}/></label>
   <button type="button" onClick={()=>{if(confirm('이 회차의 이력과 연결된 노트를 삭제할까요?'))update({history:history.filter(h=>h.id!==row.id)})}}>이력 삭제</button>
  </fieldset>)}
  {editable&&<button type="button" onClick={()=>update({history:[...history,{id:crypto.randomUUID(),start:'',end:localDateKey(),status:'완독',notes:'',reading:{}}]})}>과거 이력 추가</button>}
 </div>
}
