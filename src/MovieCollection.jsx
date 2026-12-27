import React,{useState} from 'react'
import {Film} from 'lucide-react'
import {MoviePoster} from './MovieRecordFields.jsx'
import {movieRatingLabel,matchesFilm} from './movieDetails.js'
import {TicketCase,DirectorIndex} from './FilmArchive.jsx'
import './movieCollection.css'

export default function MovieCollection({records,onSelect,selected,children,disabled=false}){
 const [view,setView]=useState('posters'),[query,setQuery]=useState(''),[status,setStatus]=useState('all')
 const rows=records.filter(r=>(view==='tickets'||status==='all'||r.status===status)&&matchesFilm(r,query))
 return <section className="movie-collection" aria-label="영화 컬렉션">
  <div className="movie-collection-tools"><label>영화 찾기<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="제목 · 감독 · 감상 · 대사"/></label>{view!=='tickets'&&<label>관람 상태<select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">모든 영화</option><option>관람</option><option>보고 싶음</option></select></label>}</div>
  <div className="movie-view-tabs" role="group" aria-label="영화 진열 방식">
   {Object.entries({posters:'포스터 진열',spines:'DVD 책등 진열',tickets:'티켓 보관함',directors:'감독별 필모그래피'}).map(([key,label])=>
    <button type="button" key={key} aria-pressed={view===key} onClick={()=>{setView(key);if(key==='tickets')setStatus('all')}}>{label}</button>)}
  </div>
  {(query||status!=='all')&&<button type="button" className="record-clear" onClick={()=>{setQuery('');setStatus('all')}}>검색과 필터 지우기</button>}
  {children}
  {view==='tickets'?<TicketCase {...{rows,onSelect,selected}}/>:view==='directors'?<DirectorIndex {...{records,rows,onSelect,selected}}/>:<>
  <p className="help-text">{rows.length}편 · 영화를 골라 감상 기록을 펼쳐보세요.</p>
  {!rows.length?<p className="movie-empty">{records.length?'조건에 맞는 영화가 없습니다.':'첫 영화 기록을 남기면 이곳에 꽂힙니다.'}</p>:<div className={'movie-cabinet movie-cabinet--'+view}>
   {rows.map((r,i)=><button type="button" key={r.id} className="movie-case" disabled={disabled} aria-label={`${r.title} · ${r.director||'감독 미입력'} · ${movieRatingLabel(r.rating)}`} aria-pressed={selected===r.id} onClick={()=>onSelect(r.id)} style={{'--case-color':['#262626','#484848','#343434','#525252'][i%4]}}>
    <span className="movie-case-art" aria-hidden="true">{r.poster?<MoviePoster src={r.poster} title={r.title}/>:view==='spines'?<span className="dvd-emblem"><Film size={17}/></span>:<span className="movie-case-placeholder">CINÉMA<span>{r.title}</span></span>}</span>
    <span className="movie-case-title">{r.title}</span>{view==='spines'&&<span className="dvd-mark">{r.releaseYear}<i>DVD</i></span>}<small className="movie-case-meta">{r.status} · {movieRatingLabel(r.rating)}</small>
   </button>)}
  </div>}
  </>}
 </section>
}
