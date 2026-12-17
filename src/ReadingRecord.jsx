import NotebookSpread from './NotebookSpread.jsx'
import React,{useState} from 'react'
import {Bookmark,Check,Save} from 'lucide-react'
import {STATUSES} from './data.js'
import {STAR_RATINGS} from './bookMetadata.js'
import {editFields,positionInBook,readingChanges,readingFields,statusPatch} from './recordWorkflow.js'
import useEditorDraft from './useEditorDraft.js'

const labels={progress:'읽은 쪽',status:'독서 상태',rating:'별점',completed:'완독일',notes:'감상',quote:'인용문',question:'읽으며 떠오른 질문',after:'책을 덮은 뒤의 생각'}
const empty=()=>({base:{},edits:{}})
export default function ReadingRecord({book,entry,editable,onSave,expanded}){
 const reflections=React.useRef(null)
 React.useLayoutEffect(()=>{if(expanded)reflections.current.open=true},[expanded])
 const draft=useEditorDraft('reading:'+book.id,empty)
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[error,setError]=useState('')
 const current=readingFields(book,entry)
 const {base,edits}=draft.value
 const {updates,conflicts}=readingChanges(current,base,edits)
 const values={...current,...updates},position=positionInBook(values.progress,book.pages)
 const changed=Object.keys(updates).length>0
 function change(patch){
  setError('');setNotice('')
  const next=editFields(current,draft.value,patch)
  if(!Object.keys(next.edits).length)draft.reset(empty)
  else draft.set(next)
 }
 async function save(event){
  event.preventDefault()
  if(!changed||conflicts.length||busy)return
  if(position.error&&Object.hasOwn(updates,'progress'))return setError(position.error)
  setBusy(true);setError('')
  try{
   const {progress,question,after,...fields}=updates
   const journal=Object.fromEntries(Object.entries({progress,question,after}).filter(([,v])=>v!==undefined))
   if(await onSave({...book,...fields,link:entry?.volume},{...journal,updatedAt:new Date().toISOString()})===false){
    setError('저장하지 못했습니다. 작성한 내용을 유지합니다.')
    return
   }
   draft.reset(empty);setNotice('독서 기록을 저장했습니다.')
  }catch(e){setError('저장하지 못했습니다. '+e.message)}finally{setBusy(false)}
 }
 const area=(key,rows,placeholder)=><label>{labels[key]}<textarea aria-label={labels[key]} rows={rows} value={values[key]} onChange={e=>change({[key]:e.target.value})} placeholder={placeholder}/></label>
 return <form className="reading-record" aria-label="나의 독서 기록" onSubmit={save} onKeyDown={e=>{
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();e.currentTarget.requestSubmit()}
 }}>
  <div className="record-content">
  <NotebookSpread labels={['오늘의 감상','문장과 여운']}>
  <fieldset disabled={!editable||busy}>
   <div className="reading-record-line">
    <label>독서 상태<select value={values.status} onChange={e=>change(statusPatch(values,e.target.value))}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label>
    <label>읽은 쪽<input inputMode="numeric" value={values.progress} placeholder={book.pages?'총 '+book.pages+'쪽':'쪽수 또는 장'} onChange={e=>change({progress:e.target.value})}/></label>
    <label>별점<select value={values.rating} onChange={e=>change({rating:+e.target.value})}><option value={0}>미평가</option>{STAR_RATINGS.map(n=><option key={n} value={n}>★ {n.toFixed(1)}</option>)}</select></label>
   </div>
   {position.percent!=null&&<div className="reading-progress"><Bookmark size={14}/><progress value={position.page} max={book.pages} aria-label="독서 진도"/><span>{position.page} / {book.pages}쪽 · {position.percent}%</span></div>}
   {values.status==='완독'&&<label>완독일<input type="date" value={values.completed} onChange={e=>change({completed:e.target.value})}/></label>}
   {area('notes',4,'오늘 읽은 문장과 떠오른 생각을 적어 보세요.')}
  </fieldset>
  <fieldset disabled={!editable||busy}>
   {area('quote',2,'다시 읽고 싶은 구절')}
   <details ref={reflections}><summary>질문과 여운{values.question||values.after?' · 기록 있음':''}</summary>
    {area('question',2,'다음에 다시 생각할 것')}{area('after',3,'마지막 장을 덮고 남은 것')}
   </details>
  </fieldset>
  </NotebookSpread>
  {conflicts.map(k=><div key={k} className="reading-conflict"><strong>{labels[k]}에 새 기록이 있습니다.</strong>
    <p>{current[k]||'비어 있음'}</p>
    <button type="button" onClick={()=>change({[k]:current[k]})}>새 기록 사용</button>
    <button type="button" onClick={()=>change({[k]:edits[k]})}>내가 쓴 내용 유지</button></div>)}
  {error&&<p role="alert">{error}</p>}
  </div>
  <div className="record-submit">
   <span role="status">{notice||(changed||draft.blocked?draft.status:'')}</span>
   <button type="submit" className="accent" disabled={busy||!editable||!changed||Boolean(conflicts.length)}>{notice?<Check size={16}/>:<Save size={16}/>}{busy?'저장 중…':'독서 기록 저장'}</button>
  </div>
 </form>
}
