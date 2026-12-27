import React,{useState} from 'react'
import {filmographies,movieRatingLabel,movieTickets,orderedScenes,sceneSeconds} from './movieDetails.js'

function SeatFields({row,change}){
 return <div className="movie-detail-grid">
  <label>관람 장소<input value={row.venue||''} onChange={e=>change({venue:e.target.value})} placeholder="영화관 또는 집"/></label>
  <label>좌석<input value={row.seat||''} onChange={e=>change({seat:e.target.value})} placeholder="F열 7번"/></label>
  <label>함께 본 사람<input value={row.companion||''} onChange={e=>change({companion:e.target.value})}/></label>
 </div>
}

export function ScreeningFields({draft,patch}){
 const rows=draft.screenings||[]
 if(draft.status==='보고 싶음')return null
 return <details className="film-field">
  <summary>관람 티켓 · {rows.length+1}장</summary>
  <small>관람으로 저장하면 티켓 보관함에 담깁니다.</small>
  <SeatFields row={draft} change={patch}/>
  {rows.map((row,i)=>{
   const change=value=>patch({screenings:rows.map((r,n)=>i===n?{...r,...value}:r)})
   return <fieldset key={i}><legend>{i+2}번째 관람</legend>
    <label>재관람일<input type="date" value={row.date||''} onChange={e=>change({date:e.target.value})}/></label>
    <SeatFields row={row} change={change}/>
    <button type="button" onClick={()=>patch({screenings:rows.filter((_,n)=>i!==n)})}>재관람 티켓 빼기</button>
   </fieldset>
  })}
  <button type="button" onClick={()=>patch({screenings:[...rows,{}]})}>재관람 티켓 추가</button>
 </details>
}

export function SceneNotes({draft,patch}){
 const rows=draft.sceneNotes||[]
 return <>
 <details className="film-field" open={draft.format==='scene'||undefined}>
  <summary>장면 노트{rows.length?' · '+rows.length:''}</summary>
  <small>시간은 분과 초 또는 시·분·초로 적으세요. 기억나지 않으면 비워 두세요.</small>
  {rows.map((row,i)=>{
   const change=value=>patch({sceneNotes:rows.map((r,n)=>i===n?{...r,...value}:r)})
   const invalid=!!row.time?.trim()&&sceneSeconds(row.time)==null
   return <fieldset key={i}><legend>장면 {i+1}</legend>
    <label>장면 시간<input value={row.time||''} aria-invalid={invalid} placeholder="01:23:45" onChange={e=>change({time:e.target.value})}/></label>
    {invalid&&<small role="alert">12:34 또는 01:23:45와 같이 입력해 주세요.</small>}
    <label>장면 메모<textarea rows={2} value={row.text||''} onChange={e=>change({text:e.target.value})}/></label>
    <button type="button" onClick={()=>patch({sceneNotes:rows.filter((_,n)=>i!==n)})}>이 장면 빼기</button>
   </fieldset>
  })}
  <button type="button" onClick={()=>patch({sceneNotes:[...rows,{}]})}>장면 추가</button>
  <label>장면<textarea rows={2} value={draft.scene||''} onChange={e=>patch({scene:e.target.value})} placeholder="가장 기억에 남은 장면"/></label>
  <label>대사<textarea rows={2} value={draft.quote||''} onChange={e=>patch({quote:e.target.value})}/></label>
 </details>
 <details className="film-field"><summary>엔딩 크레딧 노트</summary>
  <label>영화가 끝난 직후<textarea rows={3} value={draft.creditsNow||''} onChange={e=>patch({creditsNow:e.target.value})} placeholder="불이 켜졌을 때 남은 첫 느낌"/></label>
  <label>시간이 지난 뒤<textarea rows={3} value={draft.creditsLater||''} onChange={e=>patch({creditsLater:e.target.value})} placeholder="며칠 뒤에도 떠오르는 것"/></label>
 </details>
 </>
}

const seatLine=r=>[r.venue,r.seat,r.companion].filter(Boolean).join(' · ')
export function FilmMemories({record:r}){
 return <>
 {r.status==='관람'&&(seatLine(r)||r.screenings?.length>0)&&<section><h4>관람 티켓</h4>
  {movieTickets([r]).map(({ticket,no})=><p key={no}>{[ticket.date||'날짜 미상',seatLine(ticket)].filter(Boolean).join(' · ')}</p>)}
 </section>}
 {!!r.sceneNotes?.length&&<section><h4>장면 노트</h4>
  {orderedScenes(r).map((s,i)=><p className="film-excerpt" key={i}><b>{s.time||'시간 미상'}</b>{s.text}</p>)}
 </section>}
 {(r.creditsNow||r.creditsLater)&&<section><h4>엔딩 크레딧 노트</h4>
  {r.creditsNow&&<p className="film-excerpt"><b>영화가 끝난 직후</b>{r.creditsNow}</p>}
  {r.creditsLater&&<p className="film-excerpt"><b>시간이 지난 뒤</b>{r.creditsLater}</p>}
 </section>}
 </>
}

export function TicketCase({rows,selected,onSelect}){
 const tickets=movieTickets(rows)
 return <section aria-label="영화 티켓 보관함">
  <p>{tickets.length?'관람 티켓 '+tickets.length+'장':'관람한 영화를 저장하면 여기에 티켓이 모여요.'}</p>
  <div className="film-tickets">{tickets.map(({ticket,book,no})=>
   <button type="button" className="film-ticket" key={book.id+'-'+no} aria-pressed={selected===book.id}
    onClick={()=>onSelect(book.id)}>
    <span><small>{ticket.date?.replaceAll('-','. ')||'날짜 미상'}　{no}회차</small>
    <strong>{book.title}</strong><small>{[ticket.venue,ticket.companion].filter(Boolean).join(' · ')||book.director||'관람 정보 추가'}</small></span>
    <span><b>{ticket.seat||'관람권'}</b><small>{movieRatingLabel(book.rating)}</small></span>
   </button>)}</div>
 </section>
}

export function DirectorIndex({rows,selected,onSelect}){
 const groups=filmographies(rows)
 const [picked,choose]=useState('')
 const active=groups.find(g=>g.key===picked)||groups[0]
 if(!active)return <p>조건에 맞는 영화가 없어요.</p>
 const watched=active.films.filter(r=>r.status==='관람').length
 return <section className="director-index">
  <label>감독별 필모그래피<select value={active.key} onChange={e=>choose(e.target.value)}>
   {groups.map(g=><option key={g.key} value={g.key}>{g.name} · {g.films.length}편</option>)}
  </select></label>
  <p>내 컬렉션에서 관람 {watched}편 · 보고 싶음 {active.films.length-watched}편</p>
  {active.films.map(r=><button type="button" key={r.id} aria-pressed={r.id===selected} onClick={()=>onSelect(r.id)}>
    <small>{r.releaseYear||'연도 미상'}</small><strong>{r.title}</strong><span>{r.status}</span>
  </button>)}
 </section>
}
