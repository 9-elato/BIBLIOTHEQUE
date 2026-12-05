import useEditorDraft from './useEditorDraft.js'
import {ReadingPreferences} from './InterfaceSettings.jsx'
import React,{useEffect,useState} from 'react'
import {readMovieJournal,movieRows,saveMovie,deleteMovie} from './movieJournal.js'
import {localDateKey} from './activityRecords.js'
import {movieDetails,movieRatingLabel} from './movieDetails.js'
import MovieRecordFields,{MovieDetailsView} from './MovieRecordFields.jsx'
export default function MovieJournal({title=''}){
 const fresh=()=>({...movieDetails(),title,director:'',date:localDateKey(),status:'관람',rating:0,notes:''})
 const editor=useEditorDraft('movie:'+ (title||'journal'),fresh),draft=editor.value,setDraft=editor.set;const [rows,setRows]=useState([]),[message,setMessage]=useState(''),[uploading,setUploading]=useState(false)
 const reload=()=>{try{setRows(movieRows(readMovieJournal()))}catch(e){setMessage(e.message)}}
 useEffect(()=>{reload();window.addEventListener('library-records-updated',reload);return()=>window.removeEventListener('library-records-updated',reload)},[])
 const field=(key,value)=>setDraft(d=>({...d,[key]:value}))
 return <section className="movie-journal"><h2>영화 감상 수첩</h2><p>감상은 내 기록에 저장됩니다. 로그인한 계정의 기기 간 동기화·백업에 포함됩니다.</p>
 <form onSubmit={e=>{e.preventDefault();if(uploading)return;try{saveMovie(draft);editor.reset(fresh());setMessage('영화 기록을 저장했습니다.')}catch(error){setMessage(error.message)}}}>
 <label>영화 제목<input required value={draft.title} onChange={e=>field('title',e.target.value)}/></label>
 <label>감독<input value={draft.director} onChange={e=>field('director',e.target.value)}/></label>
 <label>상태<select value={draft.status} onChange={e=>field('status',e.target.value)}><option>관람</option><option>보고 싶음</option></select></label>
 <label>관람일<input type="date" value={draft.date} onChange={e=>field('date',e.target.value)}/></label>
 <label>별점<select value={draft.rating} onChange={e=>field('rating',Number(e.target.value))}><option value={0}>미평가</option>{Array.from({length:10},(_,i)=>(i+1)/2).map(v=><option key={v} value={v}>{movieRatingLabel(v)}</option>)}</select><small>★ 1점 · ☆ 0.5점</small></label>
 <MovieRecordFields key={draft.id||'new'} draft={draft} onChange={patch=>setDraft(d=>({...d,...patch}))} onBusy={setUploading} disabled={uploading}/>
 <ReadingPreferences/><p className="draft-status" role="status">{editor.status}</p><label>{draft.format==='short'?'덧붙이는 감상 (선택)':'개인 감상'}<textarea rows={draft.format==='short'?2:4} value={draft.notes} onChange={e=>field('notes',e.target.value)}/></label>
 <div className="journal-actions"><button type="submit" disabled={uploading}>{draft.id?'수정 저장':'기록 저장'}</button>{draft.id&&<button type="button" disabled={uploading} onClick={()=>editor.reset(fresh())}>수정 취소</button>}</div>
 </form><p role="status">{message}</p>
 {rows.map(r=><article key={r.id}><h3>{r.title}</h3><p>{r.director} · {r.status} · {r.date} · {movieRatingLabel(r.rating)}</p><MovieDetailsView record={r}/><p className="read-text">{r.notes}</p><div className="journal-actions"><button disabled={uploading} onClick={()=>{if(!draft.notes||confirm('작성 중인 임시 내용을 다른 기록으로 바꿀까요?'))setDraft({...r})}}>수정</button><button disabled={uploading} onClick={()=>{if(confirm('이 영화 기록을 삭제할까요?'))try{deleteMovie(r.id);if(draft.id===r.id)editor.reset(fresh());setMessage('삭제했습니다.')}catch(e){setMessage(e.message)}}}>삭제</button></div></article>)}
 </section>
}
