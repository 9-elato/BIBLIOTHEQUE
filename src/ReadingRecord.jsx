import DatedNotes from './DatedNotes.jsx'
import NotebookSpread from './NotebookSpread.jsx'
import React,{useState} from 'react'
import {Bookmark} from 'lucide-react'
import {STATUSES} from './data.js'
import {STAR_RATINGS} from './bookMetadata.js'
import {editFields,positionInBook,readingChanges,readingFields} from './recordWorkflow.js'
import {beginAgain,changeReading,currentSession,statusLabel} from './readingArchive.js'
import useEditorDraft from './useEditorDraft.js'

const labels={entries:'날짜별 기록',progress:'읽은 쪽',status:'독서 상태',rating:'별점',started:'독서 시작일',completed:'완독일',notes:'감상',quote:'인용문',question:'읽으며 떠오른 질문',after:'책을 덮은 뒤의 생각',free:'자유 기록'}
const empty=()=>({base:{},edits:{}})
export default function ReadingRecord({book,entry,editable,onSave,expanded,focus}){
 const reflections=React.useRef(null)
 React.useLayoutEffect(()=>{
  if(expanded||focus?.field&&!focus?.noteId)reflections.current.open=true
  if(focus?.field&&!focus.noteId){
   const id=requestAnimationFrame(()=>reflections.current?.closest('form')?.querySelector('[data-note="'+focus.field+'"]')?.scrollIntoView({block:'nearest'}))
   return ()=>cancelAnimationFrame(id)
  }
 },[expanded,focus])
 const draft=useEditorDraft('reading:'+book.id,empty)
 const [notice,setNotice]=useState(''),[error,setError]=useState('')
 const current=readingFields(book,entry)
 const {base,edits}=draft.value
 const {updates,conflicts}=readingChanges(current,base,edits)
 const values={...current,...updates},position=positionInBook(values.progress,book.pages)
 const changed=Object.keys(updates).length>0
 const invalid=(position.error&&Object.hasOwn(updates,'progress')?position.error:'')||
  (values.completed&&values.started>values.completed?'완독일이 시작일보다 빠릅니다.':'')
 const pending=React.useRef(null)
 const round=currentSession(book,entry)
 const number=(entry?.history||[]).findIndex(r=>r.id===round?.id)+1
 function change(patch){
  setError('');setNotice('')
  const next=editFields(current,draft.value,patch)
  if(!Object.keys(next.edits).length)draft.reset(empty)
  else draft.set(next)
 }
 function save(event){
  event?.preventDefault()
  if(!changed||conflicts.length||invalid||!editable||!pending.current)return
  pending.current=null
  try{
   if(!onSave(base,edits)){
    setError('저장하지 못했습니다. 작성한 내용을 유지합니다.')
    return
   }
   draft.reset(empty);setNotice(event?'독서 기록을 저장했습니다.':'자동 저장됨')
   return true
  }catch(e){setError('저장하지 못했습니다. '+e.message)}
 }
 // Keep the latest callback across scene updates. Commit before closing a sheet or
 // switching books. Invalid or conflicting entries stay in the existing draft store.
 React.useLayoutEffect(()=>{pending.current=changed&&editable&&!invalid&&!conflicts.length&&!draft.blocked?save:null})
 React.useEffect(()=>{
  if(!pending.current||error)return
  const timer=setTimeout(()=>pending.current?.(),1100)
  return ()=>clearTimeout(timer)
 },[draft.value,invalid,conflicts.length,editable,error])
 React.useLayoutEffect(()=>{
  const flush=()=>pending.current?.()
  const hide=()=>{if(document.hidden)flush()}
  window.addEventListener('pagehide',flush)
  document.addEventListener('visibilitychange',hide)
  return ()=>{window.removeEventListener('pagehide',flush);document.removeEventListener('visibilitychange',hide);flush()}
 },[])
 function changeStatus(status){
  if(beginAgain(values.status,status)){
   if(invalid||conflicts.length)return setError('현재 기록을 먼저 확인해 주세요.')
   if(changed&&!save())return
   // Persist the boundary itself, even if the reader immediately marks the
   // new round complete before the debounce expires.
   const next=editFields(values,empty(),changeReading(values,status))
   if(onSave(next.base,next.edits)){
    draft.reset(empty);setError('');setNotice('이전 회차를 보관했습니다.')
   }else setError('회차를 시작하지 못했습니다. 이전 기록은 그대로입니다.')
   return
  }
  change(changeReading(values,status))
 }
 const area=(key,rows,placeholder)=><label>{labels[key]}<textarea data-note={key} aria-label={labels[key]} rows={rows} value={values[key]} onChange={e=>change({[key]:e.target.value})} placeholder={placeholder}/></label>
 return <form className="reading-record" aria-label="나의 독서 기록" onSubmit={save} onKeyDown={e=>{
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();e.currentTarget.requestSubmit()}
 }}>
  <div className="record-content">
  <NotebookSpread initialPage={focus?.noteId||['quote','question','after','free'].includes(focus?.field)?1:0} labels={['오늘의 감상','문장과 여운']}>
  <fieldset disabled={!editable}>
   <div className="reading-record-line">
    <label>독서 상태<select aria-label="독서 상태" value={values.status==='읽고 싶음'?values.status:statusLabel(values.status)} onChange={e=>changeStatus(e.target.value)}>{STATUSES.map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></label>
    <label>읽은 쪽<input inputMode="numeric" value={values.progress} placeholder={book.pages?'총 '+book.pages+'쪽':'쪽수 또는 장'} onChange={e=>change({progress:e.target.value})}/></label>
    <label>별점<select value={values.rating} onChange={e=>change({rating:+e.target.value})}><option value={0}>미평가</option>{STAR_RATINGS.map(n=><option key={n} value={n}>★ {n.toFixed(1)}</option>)}</select></label>
   </div>
   {position.percent!=null&&<div className="reading-progress"><Bookmark size={14}/><progress value={position.page} max={book.pages} aria-label="독서 진도"/><span>{position.page} / {book.pages}쪽 · {position.percent}%</span></div>}
   {values.status!=='읽고 싶음'&&<div className="reading-dates">
    <label>독서 시작일<input type="date" value={values.started} max={values.completed||undefined} onChange={e=>change({started:e.target.value})}/></label>
    {values.status==='완독'?<label>완독일<input type="date" value={values.completed} min={values.started||undefined} onChange={e=>change({completed:e.target.value})}/></label>:
     <span>{beginAgain(book.status,values.status)?(entry?.history?.length||1)+1:number||1}번째 읽기{values.status==='재독'?' · 재독':''}</span>}
   </div>}
   {area('notes',4,'오늘 읽은 문장과 떠오른 생각을 적어 보세요.')}
  </fieldset>
  <fieldset disabled={!editable}>
   {area('quote',2,'다시 읽고 싶은 구절')}
   <details ref={reflections}><summary>질문과 여운{values.question||values.after||values.free?' · 기록 있음':''}</summary>
    {area('question',2,'다음에 다시 생각할 것')}{area('after',3,'마지막 장을 덮고 남은 것')}{area('free',3,'기억해 두고 싶은 것')}
   </details>
   <DatedNotes items={values.entries} change={entries=>change({entries})} focus={focus?.noteId}/>
  </fieldset>
  </NotebookSpread>
  {conflicts.map(k=><div key={k} className="reading-conflict"><strong>{labels[k]}에 새 기록이 있습니다.</strong>
    <p>{k==='entries'?current.entries.map(n=>n.day+' '+n.text).join(' / '):current[k]||'비어 있음'}</p>
    <button type="button" onClick={()=>change({[k]:current[k]})}>새 기록 사용</button>
    <button type="button" onClick={()=>change({[k]:edits[k]})}>내가 쓴 내용 유지</button></div>)}
  {(invalid||error)&&<p role="alert">{invalid||error}</p>}
  </div>
  <div className="record-submit">
   <span role="status">{notice||(changed||draft.blocked?draft.status:'자동 저장 켜짐')}</span>
   <button type="submit" className="accent" disabled={!editable||!changed||Boolean(conflicts.length||invalid)}>독서 기록 저장</button>
  </div>
 </form>
}
