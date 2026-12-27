import React,{useState} from 'react'
import {importPoster} from './cafePoster.js'
import useLibraryArchive from './useLibraryArchive.js'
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
   <button type="button" className="journal-admission" key={book.id+'-'+no} aria-pressed={selected===book.id}
    onClick={()=>onSelect(book.id)}>
    <span className="ticket-body">
     <span className="ticket-heading">CINÉMA BOO　·　{no}회차</span>
     <strong>{book.title}</strong>
     <span>{ticket.date?.replaceAll('-','. ')||'날짜 미상'}</span>
     <span>{[ticket.venue,ticket.companion].filter(Boolean).join(' · ')||book.director}</span>
    </span>
    <span className="ticket-stub">
     <span>ADMIT 1</span>
     <b>{ticket.seat||'관람권'}</b>
     {book.rating>0&&<span>{movieRatingLabel(book.rating)}</span>}
     <i aria-hidden="true"/>
    </span>
   </button>)}</div>
 </section>
}

function DirectorCard({active,profile={},save,selected,onSelect,films}){
 const [draft,edit]=useState(null),[busy,setBusy]=useState(false),[error,report]=useState(''),[filter,filterBy]=useState('')
 const name=active.name,labels=profile.labels||{}
 const watched=active.films.filter(r=>r.status==='관람').length
 const groups=[...new Set(active.films.map(r=>labels[r.id]).filter(Boolean))]
 const visible=groups.includes(filter)?active.films.filter(r=>labels[r.id]===filter):active.films
 async function upload(file){
  if(!file)return
  setBusy(true);report('')
  try{const photo=await importPoster(file,{maxEdge:480,quality:.82});edit(old=>({...old,photo}))}
  catch(e){report(e.message)}
  finally{setBusy(false)}
 }
 function apply(){
  if(!save(draft))return
  edit(null);filterBy('');report('')
 }
 return <>
  <div className="director-bio">
   {(draft||profile).photo?<img alt={name} src={(draft||profile).photo}/>:<span aria-hidden="true">{name.slice(0,1)}</span>}
   <div><h4>{name}</h4><span>관람 {watched}편 · 보고 싶음 {active.films.length-watched}편</span>
   {profile.bio&&!draft&&<p>{profile.bio}</p>}</div>
  </div>
  {name!=='감독 미입력'&&!draft&&<button className="director-edit" type="button" onClick={()=>edit({...profile,labels})}>사진 · 소개 · 작품 그룹 편집</button>}
  {draft&&<div className="director-form">
   <label>감독 사진<input type="file" accept="image/*" disabled={busy} onChange={e=>upload(e.target.files[0])}/></label>
   {draft.photo&&<button type="button" disabled={busy} onClick={()=>edit({...draft,photo:''})}>사진 지우기</button>}
   {error&&<p role="alert">{error}</p>}
   <label>감독 소개<textarea rows={3} value={draft.bio||''} onChange={e=>edit({...draft,bio:e.target.value})}/></label>
   <p>같은 그룹 이름을 적으면 작품이 묶입니다. 비우면 그룹에서 빠집니다.</p>
   <datalist id="film-group-names">{[...new Set(films.map(r=>draft.labels[r.id]?.trim()).filter(Boolean))].map(g=><option key={g} value={g}/>)}</datalist>
   {films.map(r=><label key={r.id}>{r.releaseYear} {r.title}
    <input value={draft.labels[r.id]||''} list="film-group-names" placeholder="그룹 이름" maxLength={64}
     onChange={e=>edit({...draft,labels:{...draft.labels,[r.id]:e.target.value}})}/>
   </label>)}
   <div><button type="button" disabled={busy} onClick={apply}>저장</button>
   <button type="button" disabled={busy} onClick={()=>{edit(null);report('')}}>취소</button></div>
  </div>}
  {groups.length>0&&<div className="director-groups">{['',...groups].map(g=>
   <button type="button" key={g} aria-pressed={g===(groups.includes(filter)?filter:'')} onClick={()=>filterBy(g)}>{g||'전체'}</button>)}</div>}
  <div className="director-list">{visible.map(r=><button type="button" key={r.id} aria-pressed={r.id===selected} onClick={()=>onSelect(r.id)}>
    <span>{r.releaseYear||'미상'}</span><strong>{r.title}{labels[r.id]&&<em>{labels[r.id]}</em>}</strong><span>{r.status}</span>
  </button>)}</div>
 </>
}

export function DirectorIndex({rows,records,selected,onSelect}){
 const groups=filmographies(rows)
 const [picked,choose]=useState('')
 const archive=useLibraryArchive()
 const active=groups.find(g=>g.key===picked)||groups[0]
 if(!active)return <p>조건에 맞는 영화가 없어요.</p>
 const films=filmographies(records).find(g=>g.key===active.key).films
 const save=({labels,bio,photo})=>archive.update(data=>{
  const names=films.map(r=>[r.id,labels[r.id]?.trim()]).filter(([,name])=>name)
  const profile={bio:bio?.trim(),photo,labels:Object.fromEntries(names)}
  return {...data,filmDirectors:{...data.filmDirectors,[active.key]:profile}}
 })
 return <section className="director-index">
  <label>감독별 필모그래피<select value={active.key} onChange={e=>choose(e.target.value)}>
   {groups.map(g=><option key={g.key} value={g.key}>{g.name} · {g.films.length}편</option>)}
  </select></label>
  {archive.error&&<p role="alert">{archive.error}</p>}
  <DirectorCard key={active.key} profile={archive.data.filmDirectors?.[active.key]} {...{active,films,save,selected,onSelect}}/>
 </section>
}
