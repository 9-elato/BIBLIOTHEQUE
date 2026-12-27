import {statusLabel,beginAgain,roundNotice,currentSession} from './readingArchive.js'
import {editFields,readingChanges,statusPatch} from './recordWorkflow.js'
import VolumeFields from './VolumeFields.jsx'
import {validateLink,compareBooks} from './workGroups.js'
import React,{useRef,useState} from 'react'
import {Save,Trash2} from 'lucide-react'
import useEditorDraft from './useEditorDraft.js'
import BookImageFields from './BookImageFields.jsx'
import {CoverImage} from './CoverImage.jsx'
import {CATEGORIES,STATUSES} from './data.js'
import {STAR_RATINGS,validateBook} from './bookMetadata.js'
import CompletionDate from './CompletionDate.jsx'
import {completionError} from './completionDate.js'
import {normalizeCoverUrl} from './coverUrl.js'
export default function BookEditor({library=[],archive={},onShelf,fromActivity,book,suggestion,initialStatus='읽고 싶음',onSave,onDelete,onCancel}){
 const draft=useEditorDraft('book:'+(book?.id||(suggestion?'pick-'+suggestion.title:'new-'+initialStatus)),()=>book?{base:{},edits:{}}:{title:suggestion?.title||'',author:suggestion?.author||'',category:suggestion?.category||'소설',country:suggestion?.country||'',status:initialStatus,rating:0,year:new Date().getFullYear(),completed:'',notes:'',quote:'',cover:'',color:'#b97d56'})
 const original=book&&{...book,link:archive.books?.[book.id]?.volume}
 // Older drafts hold a full book. Keep them recoverable and ask before replacing newer writing.
 const legacy=book&&!draft.value.edits
 const {updates,conflicts}=book&&!legacy?readingChanges(original,draft.value.base,draft.value.edits):{updates:draft.value,conflicts:[]}
 const f={...original,...updates}
 const patch=values=>{
  setError('')
  if(!book||legacy)draft.set(old=>({...old,...values}))
  else draft.set(old=>editFields(original,old,values))
 }
 const [busy,setBusy]=useState(false),[saving,setSaving]=useState(false),[step,setStep]=useState('info'),[error,setError]=useState(''),pending=useRef(false)
 const upd=(k,v)=>patch({[k]:v}),save=async()=>{if(pending.current||busy)return;const invalid=validateBook(f)||(f.status==='완독'&&completionError(f.completed,book&&currentSession(book,archive.books?.[book.id])?.start))||validateLink(f.link,f.id,archive);if(invalid){setError(invalid);setStep('info')
 requestAnimationFrame(()=>{
  const selector=!f.title?.trim()?'input':invalid.includes('페이지')?'input[type=number]':invalid.includes('표지')?'input[type=url]':null
  const el=selector&&document.querySelector('.book-editor-info '+selector)
  if(el){const details=el.closest('details');if(details)details.open=true;el.focus()}
 });return}if(!f.link&&!book&&library.some(b=>compareBooks(f,b).likely)&&!confirm('비슷한 책이 있습니다. 연결 없이 독립 도서로 저장할까요?')){setStep('info');return}if((legacy||conflicts.length)&&!confirm('저장된 기록과 초안이 다릅니다. 지금 보이는 내용으로 저장할까요?'))return
 pending.current=true;setSaving(true);setError('');try{const result=await onSave({...f,pages:f.pages?Number(f.pages):null,cover:normalizeCoverUrl(f.cover),id:f.id||crypto.randomUUID(),year:f.year||new Date().getFullYear()});if(result!==false)draft.clear()}catch(e){setError('저장하지 못했습니다. '+e.message)}finally{pending.current=false;setSaving(false)}}
 return <div className="book-editor-layout" data-step={step} aria-busy={saving}>
  {onShelf&&<button className="shelf-return" disabled={saving} onClick={onShelf}>{fromActivity?'← 개인 기록으로':'← 서가로 돌아가기'}</button>}
  {book&&(legacy||conflicts.length>0)&&<div className="reading-conflict"><p>저장된 기록과 초안이 다릅니다. 저장 전에 확인해 주세요.</p>
   <button type="button" onClick={()=>{if(confirm('이 수정 초안을 지우고 저장된 기록을 불러올까요?'))draft.reset({base:{},edits:{}})}}>저장된 기록 불러오기</button></div>}
  <nav className="editor-steps" aria-label="독서 기록 작성 단계"><button disabled={saving} aria-pressed={step==='info'} onClick={()=>setStep('info')}>1. 작품 정보</button><button disabled={saving} aria-pressed={step==='writing'} onClick={()=>setStep('writing')}>2. 감상 작성</button></nav>
  <fieldset disabled={saving} className="book-editor-info">{!book&&<p className="help-text">제목만 입력해도 등록할 수 있어요.</p>}{f.cover&&<div className="book-image-view"><CoverImage url={f.cover} title={f.title}/></div>}<div className="edit-grid">
   {[['title','책 제목'],['author','저자']].map(([k,label])=><label key={k}>{label}<input value={f[k]||''} onChange={e=>upd(k,e.target.value)}/></label>)}
   <label>분류<select value={f.category} onChange={e=>upd('category',e.target.value)}>{CATEGORIES.slice(1).map(c=><option key={c}>{c}</option>)}</select></label>
   <label>상태<select value={f.status==='읽고 싶음'?f.status:statusLabel(f.status)} onChange={e=>{const reset=beginAgain(f.status,e.target.value);if(reset&&book&&!window.confirm(roundNotice(f,archive.books?.[book.id])))return;patch({...statusPatch({...f,completed:f.completed||''},e.target.value),...(reset?{notes:'',quote:'',rating:0}:{})})}}>{STATUSES.map(c=><option key={c} value={c}>{statusLabel(c)}</option>)}</select></label>
   <label>별점<select value={f.rating||0} onChange={e=>upd('rating',+e.target.value)}><option value={0}>미평가</option>{STAR_RATINGS.map(n=><option key={n} value={n}>★ {n.toFixed(1)}</option>)}</select></label>
   {f.status==='완독'&&<CompletionDate value={f.completed||''} onChange={v=>upd('completed',v)}/>}
  </div><VolumeFields book={f} library={library} archive={archive} change={v=>upd("link",v)}/><details className="book-advanced"><summary>상세 정보 · 표지와 책등</summary><div className="edit-grid">
   {[['translator','역자'],['publisher','출판사'],['keywords','키워드'],['isbn','ISBN'],['edition','판본'],['originalTitle','원제'],['series','시리즈'],['firstYear','최초 출간 연도'],['publicationYear','소장 판본 출판 연도'],['country','국가'],['language','원어'],['movement','문학 사조']].map(([key,label])=><label key={key}>{label}<input value={f[key]||''} onChange={e=>upd(key,e.target.value)}/></label>)}
   <label>페이지 수<input type="number" min="1" step="1" value={f.pages??''} onChange={e=>upd('pages',e.target.value)}/></label><label>책 색상<input type="color" value={f.color||'#b97d56'} onChange={e=>upd('color',e.target.value)}/></label>
   <BookImageFields book={f} onChange={patch} onBusy={setBusy} disabled={busy||saving}/>
  </div></details><p className="help-text">저장하면 장르에 맞는 도서관 서가에 자동으로 꽂힙니다. 이미 정한 자리는 유지됩니다.</p></fieldset>
  <fieldset disabled={saving} className="editor-writing"><h3 className="editor-info-title">{f.title||'나의 독서 기록'}</h3><label>개인 독서 감상 (계정 비공개)<textarea rows="10" value={f.notes||''} onChange={e=>upd('notes',e.target.value)}/></label><label>개인 인용문 (계정 비공개)<textarea rows="5" value={f.quote||''} onChange={e=>upd('quote',e.target.value)}/></label></fieldset>
  <p role="status" className="draft-status">{draft.status}</p>{error&&<p role="alert">{error}</p>}
  <div className="editor-buttons wide"><button disabled={busy||saving} className="accent" onClick={save}><Save size={16}/>{saving?'저장 중…':'기록 저장'}</button><button disabled={saving} onClick={onCancel}>닫기 · 임시 기록 유지</button>{book&&<button className="danger" disabled={saving} onClick={async()=>{if(confirm('이 책을 삭제하시겠습니까?')){const result=await onDelete(book.id);if(result!==false)draft.clear()}}}><Trash2 size={16}/>삭제</button>}</div>
 </div>
}
