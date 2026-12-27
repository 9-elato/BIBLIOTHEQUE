import NotebookSpread from './NotebookSpread.jsx'
import React,{useEffect,useState,useRef} from 'react'
import {RecordSaveStatus} from './AccountSync.jsx'
import useEditorDraft from './useEditorDraft.js'
import {recordAccount,draftStorage} from './recordStorage.js'
import {draftKey} from './editorDrafts.js'
import {ScreeningFields} from './FilmArchive.jsx'
import MovieCollection from './MovieCollection.jsx'
import {readMovieJournal,movieRows,saveMovie,deleteMovie} from './movieJournal.js'
import {localDateKey} from './activityRecords.js'
import {movieStatusPatch} from './recordWorkflow.js'
import {movieDetails,movieRatingLabel} from './movieDetails.js'
import MovieRecordFields,{MovieDetailsView} from './MovieRecordFields.jsx'
import './recordExperience.css'

const storageKey=id=>draftKey(recordAccount(),id)
function hasDraft(id){
 try{return Boolean(draftStorage().getItem(storageKey(id)))}catch{return false}
}
function MovieEditor({draftId,initial,uploading,setUploading,onClose,onSaved}){
 const editor=useEditorDraft(draftId,()=>({...movieDetails(),title:'',director:'',date:localDateKey(),status:'관람',rating:0,notes:'',...initial}))
 const draft=editor.value,[error,setError]=useState('')
 const patch=values=>{setError('');editor.set(d=>({...d,...values}))}
 function submit(e){
  e.preventDefault()
  if(uploading)return
  try{
   if(draft.id){
    const existing=readMovieJournal()[draft.id]
    if(existing?.deleted)throw Error('다른 곳에서 삭제된 기록입니다. 감상을 복사한 뒤 새 기록으로 남겨 주세요.')
    if(existing&&existing.updatedAt!==draft.updatedAt&&!confirm('다른 곳에서 이 기록을 수정했습니다. 지금 작성한 내용으로 바꿀까요?'))return
   }
   const saved=saveMovie(draft)
   editor.clear();onSaved(saved)
  }catch(e){setError(e.message)}
 }
 return <form className="movie-editor" onSubmit={submit} onKeyDown={e=>{
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();e.currentTarget.requestSubmit()}
 }}>
  {draft.id&&<h3>영화 기록 수정</h3>}
  <NotebookSpread labels={['관람 정보','감상과 장면']}>
  <div className="movie-facts">
  <label>영화 제목<input required value={draft.title} onChange={e=>patch({title:e.target.value})}/></label>
  <label>감독<input value={draft.director||''} onChange={e=>patch({director:e.target.value})}/></label>
  <div className="reading-record-line">
   <label>상태<select value={draft.status} onChange={e=>patch(movieStatusPatch(draft,e.target.value))}><option>관람</option><option>보고 싶음</option></select></label>
   {draft.status==='관람'&&<label>관람일<input type="date" value={draft.date||''} onChange={e=>patch({date:e.target.value})}/></label>}
   <label>별점<select value={draft.rating} onChange={e=>patch({rating:Number(e.target.value)})}><option value={0}>미평가</option>{Array.from({length:10},(_,i)=>(i+1)/2).map(v=><option key={v} value={v}>{movieRatingLabel(v)}</option>)}</select></label>
  </div>
  <ScreeningFields draft={draft} patch={patch}/>
  </div>
  <div className="movie-notes">
  <label>{draft.format==='short'?'덧붙이는 감상 (선택)':'개인 감상'}<textarea rows={draft.format==='short'?2:4} value={draft.notes||''} onChange={e=>patch({notes:e.target.value})}/></label>
  <MovieRecordFields draft={draft} onChange={patch} onBusy={setUploading} disabled={uploading}/>
  </div>
  </NotebookSpread>
  {editor.pending&&<button type="button" disabled={uploading} onClick={()=>{if(confirm('저장 전 초안을 지울까요? 저장한 기록은 그대로 남습니다.')){editor.clear();onClose()}}}>초안 지우기</button>}
  {error&&<p role="alert">{error}</p>}
  <div className="record-submit"><span role="status">{editor.status}</span><button className="accent" type="submit" disabled={uploading}>{draft.id?'수정 저장':'기록 저장'}</button></div>
 </form>
}

export default function MovieJournal({title=''}){
 const newKey='movie:'+(title||'journal')
 const [rows,setRows]=useState([]),[message,setMessage]=useState(''),[uploading,setUploading]=useState(false)
 const [writing,setWriting]=useState(title?{key:newKey,initial:{title}}:null),[selected,setSelected]=useState(null)
 const detail=useRef(null),root=useRef(null)
 const reload=()=>{try{setRows(movieRows(readMovieJournal()))}catch(e){setMessage(e.message)}}
 useEffect(()=>{reload();window.addEventListener('library-records-updated',reload);return()=>window.removeEventListener('library-records-updated',reload)},[])
 const current=rows.find(r=>r.id===selected),editKey='movie-edit:'+selected
 const focusDetail=()=>requestAnimationFrame(()=>{detail.current?.focus({preventScroll:true});detail.current?.scrollIntoView({block:'start'})})
 const select=id=>{setSelected(id);setMessage('');focusDetail()}
 const open=(key,initial)=>{setMessage('');setWriting({key,initial});root.current?.scrollIntoView({block:'start'})}
 const close=()=>{setWriting(null);if(current)focusDetail()}
 const back=()=>{
  const previous=root.current?.querySelector('.movie-collection :is(.movie-case,.film-ticket,.director-index button)[aria-pressed="true"]')
  setSelected(null);setMessage('')
  requestAnimationFrame(()=>{previous?.focus({preventScroll:true});(previous||root.current)?.scrollIntoView({block:'nearest'})})
 }
 return <section className="movie-journal" ref={root}><h2>영화 감상 수첩</h2><RecordSaveStatus/>
 <nav className="movie-journal-tabs" aria-label="영화 수첩 보기">
  <button type="button" disabled={uploading} aria-pressed={!writing} onClick={close}>{writing?'← 영화 컬렉션':'영화 컬렉션'}</button>
  <button type="button" disabled={uploading||writing?.key===newKey} aria-pressed={writing?.key===newKey} onClick={()=>open(newKey,{title})}>{hasDraft(newKey)?'작성 중인 기록':'새 영화 기록'}</button>
 </nav>
 <div hidden={Boolean(writing)}><MovieCollection records={rows} selected={selected} disabled={uploading} onSelect={select}>
 {current&&<article ref={detail} tabIndex={-1} className="movie-record-detail" aria-label={current.title+' 감상 기록'}>
  <div className="journal-actions"><button onClick={back}>← 영화 목록으로</button><button className="accent" onClick={()=>open(editKey,current)}>{hasDraft(editKey)?'이어서 쓰기':'기록 수정'}</button></div>
  {message&&<p role="status">{message}</p>}
  <h3>{current.title}</h3><p>{[current.director,current.releaseYear,current.status,current.status==='관람'&&current.date,movieRatingLabel(current.rating)].filter(Boolean).join(' · ')}</p>
  <MovieDetailsView record={current}/><p className="read-text">{current.notes}</p>
  <button onClick={()=>{if(confirm('이 영화 기록과 수정 중인 초안을 삭제할까요?'))try{deleteMovie(current.id);draftStorage().removeItem(storageKey(editKey));setSelected(null);setMessage('삭제했습니다.')}catch(e){setMessage(e.message)}}}>기록 삭제</button>
 </article>}
 </MovieCollection></div>
 {writing&&<MovieEditor key={writing.key} draftId={writing.key} initial={writing.initial} uploading={uploading} setUploading={setUploading} onClose={close} onSaved={saved=>{setWriting(null);select(saved.id);setMessage('영화 기록을 저장했습니다.')}}/>}
 {!current&&message&&<p role="status">{message}</p>}
 </section>
}
