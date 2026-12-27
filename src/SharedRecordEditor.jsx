import React,{useState,useEffect} from 'react'
import {updateSharedRecord,removeSharedRecord} from './sharedRecordEdit.js'
import {movieDetails,movieRatingLabel,filmDetailError} from './movieDetails.js'
import MovieRecordFields from './MovieRecordFields.jsx'
import BookImageFields from './BookImageFields.jsx'
import {normalizeCoverUrl} from './coverUrl.js'
import {bookImages} from './bookMetadata.js'
import {privateBookDetails,supplementSharedLiterature} from './shareCatalog.js'
import BookLiteraryArchive from './BookLiteraryArchive.jsx'
import SharedConflictReview from './SharedConflictReview.jsx'
export default function SharedRecordEditor({catalog,notes,onSave,busy,draftCache,aiAccess,accountArchive}){
 const [draft,setDraft]=useState(()=>draftCache.current),[error,setError]=useState(''),[uploading,setUploading]=useState(false),[conflict,setConflict]=useState(null)
 busy=busy||uploading
 useEffect(()=>{draftCache.current=draft},[draft,draftCache])
 const open=(kind,row={id:crypto.randomUUID(),title:''})=>{if(draft&&!confirm('저장하지 않은 편집을 닫고 다른 기록을 열까요?'))return;setError('');setConflict(null);setDraft({kind,...row,...(notes[kind]||[]).find(n=>n.id===row.id)})}
 const save=async(data,revision,base)=>{try{await onSave(data,revision,base);setDraft(null);setConflict(null);setError('');return true}catch(e){if(e.conflict)setConflict(e.conflict);setError(e.message);return false}}
 const saveDraft=async(literature=draft?.literature)=>{if(busy)return false;const {kind,id,title,author='',director='',date='',status='관람',rating=0,url='',notes:body='',quote=''}=draft;if(!title.trim()){setError('제목을 입력하세요.');return false}
 const invalid=kind==='films'&&filmDetailError(draft)
 if(invalid){setError(invalid);return false}
 if(kind==='books'&&draft.cover&&!normalizeCoverUrl(draft.cover)){setError('올바른 표지 이미지 링크를 입력해주세요.');return false}return save(updateSharedRecord(catalog,notes,kind,id,{title:title.trim(),...(kind==='books'?{author,url}:{director,date,status,rating})},{notes:body,...(kind==='films'?movieDetails(draft):{quote,...privateBookDetails(draft),...bookImages(draft),literature})}))}
 return <section className="movie-journal"><h3>소유자 기록 편집</h3><p>저장하면 같은 계정으로 연결한 PC·모바일에서 다시 열어 이어 쓸 수 있습니다. 이 화면의 기록은 개인 계정 기록과 별도로 보관됩니다.</p>
 <div className="journal-actions"><button disabled={busy||Boolean(conflict)} onClick={()=>open('books')}>책 기록 추가</button><button disabled={busy||Boolean(conflict)} onClick={()=>open('films')}>영화 기록 추가</button>{accountArchive&&<button disabled={busy||Boolean(draft)||Boolean(conflict)} onClick={()=>{try{const result=supplementSharedLiterature(catalog,notes,accountArchive());if(!result.count){setError('보충할 새 문학 기록이 없습니다. 기존 공유 기록은 유지합니다.');return}if(confirm(`${result.count}권의 계정 문학 기록을 이 공유 공간에 추가할까요? 이미 있는 공유 문학 기록은 덮어쓰지 않습니다.`))save(result.data)}catch(e){setError(e.message)}}}>이 계정의 문학 기록 보충</button>}</div>
 {draft&&<form onSubmit={e=>{e.preventDefault();saveDraft()}}><fieldset disabled={busy||Boolean(conflict)}>
 <label>제목<input required value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label>
 {(draft.kind==='books'?['author','url']:['director','date']).map(key=><label key={key}>{{author:'저자',url:'알라딘 링크',director:'감독',date:'관람일'}[key]}<input type={key==='date'?'date':key==='url'?'url':'text'} value={draft[key]||''} onChange={e=>setDraft({...draft,[key]:e.target.value})}/></label>)}
 <label>비공개 감상<textarea rows={5} value={draft.notes||''} onChange={e=>setDraft({...draft,notes:e.target.value})}/></label>
 {draft.kind==='films'&&<><label>상태<select value={draft.status||'관람'} onChange={e=>setDraft({...draft,status:e.target.value})}><option>관람</option><option>보고 싶음</option></select></label><label>별점<select value={draft.rating||0} onChange={e=>setDraft({...draft,rating:Number(e.target.value)})}>{Array.from({length:11},(_,i)=><option key={i} value={i/2}>{movieRatingLabel(i/2)}</option>)}</select><small>★ 1점 · ☆ 0.5점</small></label><MovieRecordFields shared key={draft.id} draft={draft} onChange={patch=>setDraft(d=>({...d,...patch}))} onBusy={setUploading} disabled={busy}/></>}
 {draft.kind==='books'&&<><BookImageFields key={draft.id} book={draft} onChange={patch=>setDraft(d=>({...d,...patch}))} onBusy={setUploading} disabled={busy}/><label>비공개 인용문<textarea value={draft.quote||''} onChange={e=>setDraft({...draft,quote:e.target.value})}/></label></>}
 <p className="help-text">편집 중 · 아직 서버에 저장하지 않았습니다.</p><button disabled={busy}>서버에 저장</button><button type="button" disabled={busy} onClick={()=>setDraft(null)}>취소</button></fieldset></form>}
 {draft?.kind==='books'&&<BookLiteraryArchive key={draft.id} book={draft} entry={draft.literature} privateSession editable={!busy&&!conflict} aiAccess={aiAccess} onDraftChange={literature=>setDraft(d=>({...d,literature}))} onSave={saveDraft}/>}
 {conflict&&<SharedConflictReview key={conflict.revision} conflict={conflict} busy={busy} onResolve={save} onCancel={()=>setConflict(null)}/>}
 {['books','films'].map(kind=><div key={kind}><h3>{kind==='books'?'책':'영화'}</h3>{(catalog[kind]||[]).map(r=><article key={r.id}><strong>{r.title}</strong><div className="journal-actions"><button disabled={busy} onClick={()=>open(kind,r)}>수정</button><button disabled={busy} onClick={()=>{if(confirm('공유 기록에서 삭제할까요?'))save(removeSharedRecord(catalog,notes,kind,r.id))}}>삭제</button></div></article>)}</div>)}<p role="status">{error}</p></section>
}
