import React,{useState,useEffect} from 'react'
import {updateSharedRecord,removeSharedRecord} from './sharedRecordEdit.js'
export default function SharedRecordEditor({catalog,notes,onSave,busy,draftCache}){
 const [draft,setDraft]=useState(()=>draftCache.current),[error,setError]=useState('')
 useEffect(()=>{draftCache.current=draft},[draft,draftCache])
 const open=(kind,row={id:crypto.randomUUID(),title:''})=>{setError('');setDraft({kind,...row,...(notes[kind]||[]).find(n=>n.id===row.id)})}
 const save=async data=>{try{await onSave(data);setDraft(null);setError('')}catch(e){setError(e.message)}}
 return <section className="movie-journal"><h3>암호로 연 공유 기록 편집</h3><p>저장하면 같은 번호와 암호를 쓰는 PC·모바일에서 다시 열어 이어 쓸 수 있습니다. 이 화면의 기록은 개인 계정 기록과 별도로 보관됩니다.</p>
 <div className="journal-actions"><button disabled={busy} onClick={()=>open('books')}>책 기록 추가</button><button disabled={busy} onClick={()=>open('films')}>영화 기록 추가</button></div>
 {draft&&<form onSubmit={e=>{e.preventDefault();const {kind,id,title,author='',director='',date='',status='',rating=0,url='',notes:body='',quote=''}=draft;if(!title.trim())return;save(updateSharedRecord(catalog,notes,kind,id,{title:title.trim(),...(kind==='books'?{author,url}:{director,date,status,rating})},{notes:body,quote}))}}>
 <label>제목<input required value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label>
 {(draft.kind==='books'?['author','url']:['director','date']).map(key=><label key={key}>{{author:'저자',url:'알라딘 링크',director:'감독',date:'관람일'}[key]}<input type={key==='date'?'date':key==='url'?'url':'text'} value={draft[key]||''} onChange={e=>setDraft({...draft,[key]:e.target.value})}/></label>)}
 <label>비공개 감상<textarea rows={5} value={draft.notes||''} onChange={e=>setDraft({...draft,notes:e.target.value})}/></label>
 {draft.kind==='films'&&<><label>상태<select value={draft.status||'관람'} onChange={e=>setDraft({...draft,status:e.target.value})}><option>관람</option><option>보고 싶음</option></select></label><label>별점<select value={draft.rating||0} onChange={e=>setDraft({...draft,rating:Number(e.target.value)})}>{Array.from({length:11},(_,i)=><option key={i} value={i/2}>{i?i/2+'점':'미평가'}</option>)}</select></label></>}
 {draft.kind==='books'&&<label>비공개 인용문<textarea value={draft.quote||''} onChange={e=>setDraft({...draft,quote:e.target.value})}/></label>}
 <button disabled={busy}>서버에 저장</button><button type="button" disabled={busy} onClick={()=>setDraft(null)}>취소</button></form>}
 {['books','films'].map(kind=><div key={kind}><h3>{kind==='books'?'책':'영화'}</h3>{(catalog[kind]||[]).map(r=><article key={r.id}><strong>{r.title}</strong><div className="journal-actions"><button disabled={busy} onClick={()=>open(kind,r)}>수정</button><button disabled={busy} onClick={()=>{if(confirm('공유 기록에서 삭제할까요?'))save(removeSharedRecord(catalog,notes,kind,r.id))}}>삭제</button></div></article>)}</div>)}<p role="status">{error}</p></section>
}
