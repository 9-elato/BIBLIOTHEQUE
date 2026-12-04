import React,{useEffect,useState} from 'react'
import {readMovieJournal,movieRows,saveMovie,deleteMovie} from './movieJournal.js'
import {localDateKey} from './activityRecords.js'
export default function MovieJournal({title=''}){
 const fresh=()=>({title,director:'',date:localDateKey(),status:'관람',rating:0,notes:''})
 const [draft,setDraft]=useState(fresh),[rows,setRows]=useState([]),[message,setMessage]=useState('')
 const reload=()=>{try{setRows(movieRows(readMovieJournal()))}catch(e){setMessage(e.message)}}
 useEffect(()=>{reload();window.addEventListener('library-records-updated',reload);return()=>window.removeEventListener('library-records-updated',reload)},[])
 const field=(key,value)=>setDraft(d=>({...d,[key]:value}))
 return <section className="movie-journal"><h2>영화 감상 수첩</h2><p>감상은 내 기록에 저장됩니다. 로그인한 계정의 기기 간 동기화·백업에 포함됩니다.</p>
 <form onSubmit={e=>{e.preventDefault();try{saveMovie(draft);setDraft(fresh());setMessage('영화 기록을 저장했습니다.')}catch(error){setMessage(error.message)}}}>
 <label>영화 제목<input required value={draft.title} onChange={e=>field('title',e.target.value)}/></label>
 <label>감독<input value={draft.director} onChange={e=>field('director',e.target.value)}/></label>
 <label>상태<select value={draft.status} onChange={e=>field('status',e.target.value)}><option>관람</option><option>보고 싶음</option></select></label>
 <label>관람일<input type="date" value={draft.date} onChange={e=>field('date',e.target.value)}/></label>
 <label>별점<select value={draft.rating} onChange={e=>field('rating',Number(e.target.value))}><option value={0}>미평가</option>{Array.from({length:10},(_,i)=>(i+1)/2).map(v=><option key={v} value={v}>{v}점</option>)}</select></label>
 <label>개인 감상<textarea rows={4} value={draft.notes} onChange={e=>field('notes',e.target.value)}/></label>
 <div className="journal-actions"><button type="submit">{draft.id?'수정 저장':'기록 저장'}</button>{draft.id&&<button type="button" onClick={()=>setDraft(fresh())}>수정 취소</button>}</div>
 </form><p role="status">{message}</p>
 {rows.map(r=><article key={r.id}><h3>{r.title}</h3><p>{r.director} · {r.status} · {r.date} · {r.rating?`${r.rating}점`:'미평가'}</p><p className="read-text">{r.notes}</p><div className="journal-actions"><button onClick={()=>setDraft({...r})}>수정</button><button onClick={()=>{if(confirm('이 영화 기록을 삭제할까요?'))try{deleteMovie(r.id);if(draft.id===r.id)setDraft(fresh());setMessage('삭제했습니다.')}catch(e){setMessage(e.message)}}}>삭제</button></div></article>)}
 </section>
}
