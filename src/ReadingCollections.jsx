import React,{useMemo,useState} from 'react'
import {buildArchive,drawerNames,ledgerEntries,noteFields,statusLabel,yearSummary} from './readingArchive.js'
import {Usage} from './AnalysisAccess.jsx'
import {suggestions,unseen} from './bookSuggestions.js'
import {localDateKey} from './activityRecords.js'

const dateRange=r=>[r.start,r.end].filter(Boolean).join(' – ')||r.date||'날짜 미기록'
function openRound(open,row,field,noteId=row.noteId){
 open(row.book.id,{tab:row.current&&field!=='history'?'record':'history',session:row.id,field,noteId})
}
function EntryList({rows,open}){
 return <div className="memory-list">{rows.map((r,i)=><button key={r.book.id+'-'+r.id+'-'+i} onClick={()=>openRound(open,r)}>
  <span><strong>{r.book.title}</strong><small>{dateRange(r)} · {r.round}번째 읽기</small></span>
  <span>{statusLabel(r.status)}</span>
 </button>)}{!rows.length&&<p>이 기간에 남긴 기록이 없습니다.</p>}</div>
}

function Cabinet({drawers,open}){
 const [active,setActive]=useState('quote')
 const cards=drawers[active]
 return <>
  <div className="memory-cabinet" aria-label="기록 서랍">{Object.entries(drawerNames).map(([id,name])=>
   <button key={id} aria-pressed={active===id} aria-label={name+' 서랍'} onClick={()=>setActive(id)}>
    <span>{name}<small>{drawers[id].length}</small></span><i aria-hidden="true"/>
   </button>)}</div>
  <div className="memory-cards" key={active}>
   {cards.map(({book,row,key,text,date,noteId},i)=><button key={i} onClick={()=>row?openRound(open,row,key,noteId):open(book.id,{tab:'analysis',field:key})}>
    <small>{date||'날짜 미기록'} · {row?row.round+'번째 읽기 · '+(noteFields[key]||'회차 메모'):'문학 연구실'}</small>
    <span>{text}</span><strong>{book.title} <small>{book.author}</small></strong>
   </button>)}
   {!cards.length&&<p>{active==='source'?'완독한 책의 문학 분석에 저장한 자료가 여기에 모입니다.':'책의 ‘내 기록’에서 남긴 글을 여기서 다시 읽을 수 있습니다.'}</p>}
  </div>
 </>
}
function Calendar({sessions,open,tower}){
 const years=useMemo(()=>ledgerEntries(tower?sessions.filter(r=>r.status==='완독').map(r=>({...r,start:'',reading:{},end:r.end||r.date})):sessions),[sessions,tower])
 const [chosen,setYear]=useState(null),[page,setPage]=useState(null)
 const today=localDateKey(),list=[...new Set([today.slice(0,4),...years.keys()])].sort().reverse()
 const year=chosen!==null&&list.includes(chosen)?chosen:list.find(y=>years.has(y))??list[0]
 const months=years.get(year)||new Map()
 const summary=yearSummary(sessions,year)
 const month=page??[...months.keys()].sort().at(-1)??today.slice(5,7)
 const rows=months.get(month)||[]
 const selectYear=y=>{setYear(y);setPage(null)}
 return <>
  <div className="archive-years" aria-label="연도 선택">{list.map(y=><button key={y} aria-pressed={y===year} onClick={()=>selectYear(y)}>{y?y+'년':'연도 미상'}</button>)}</div>
  {tower?<section className="archive-stack" key={year}>
   <h3>{year?year+'년 ':''}완독한 책 <small>{summary.tower.length}권</small></h3>
   {!summary.tower.length&&<p>완독일을 남기면 이곳에 책이 한 권씩 쌓입니다.</p>}
   <div className="stack-columns">{Array.from({length:Math.ceil(summary.tower.length/10)},(_,i)=><div key={i}>
    {summary.tower.slice(i*10,i*10+10).reverse().map(r=><button key={r.book.id} onClick={()=>openRound(open,r)}
      style={{'--spine':r.book.color||'#635548','--length':(87+(r.book.title.length*5)%14)+'%'}}>
      <span>{r.book.title}{r.volume?' · '+r.volume+'권':''}</span>
      <small>{r.end?.slice(5)||r.round+'회'}</small>
     </button>)}</div>)}</div>
  </section>:<section className="archive-ledger" key={year}>
   <h3>{year?year+'년 ':''}독서 장부</h3>
   <p>완독 {summary.completed.length}회　재독 {summary.reread.length}회　중단 {summary.stopped.length}회</p>
   <div className="ledger-picker">
    {year&&<select aria-label="월별 페이지" value={month} onChange={e=>setPage(e.target.value)}>
     {Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0')).map(m=><option key={m} value={m}>{Number(m)}월 · {months.get(m)?.length||0}건</option>)}
    </select>}
    <button aria-pressed={month==='all'} onClick={()=>setPage(month==='all'?null:'all')}>{month==='all'?'월별 보기':'연간 완독 목록'}</button>
   </div>
   <div key={month} className="ledger-page"><EntryList rows={month==='all'?summary.completed:rows} open={open}/></div>
  </section>}
 </>
}
function Recommendations({books,archive,update,editable,open,register}){
 const [direction,choose]=useState('similar')
 const saved=archive.recommendations
 const rows=unseen(books,saved?.[direction]||[])
 return <section className="archive-picks">
  <h3>다음에 읽을 책</h3>
  <p>{saved?'서가와 독서 이력 기준 · '+saved.at.slice(0,10):'이 서가에서 읽어 온 책을 바탕으로 여섯 권까지 고릅니다. 개인 기록은 기기 안에서만 비교합니다.'}</p>
  {saved&&<>
   <nav>{[['similar','취향 기반'],['beyond','취향 확장']].map(([id,title])=><button aria-pressed={id===direction} key={id} onClick={()=>choose(id)}>{title}</button>)}</nav>
   {rows.map(row=>{
    const source=books.find(b=>b.id===row.anchor)
    return <article key={row.title}><strong>{row.title}</strong><small>{row.author} · {row.country}</small>
     <p>{row.intro}</p><span>{direction==='beyond'?row.bridge:row.reason}</span>
     <div className="pick-actions">{source&&<button onClick={()=>open(source.id,{tab:'record'})}>『{source.title}』 기록 보기</button>}
      {editable&&<button type="button" className="pick-book" aria-label={row.title+' 서가에 담기'} onClick={()=>register(row)}>서가에 담기</button>}</div>
    </article>
   })}
   {!rows.length&&<p>아직 읽지 않은 추천 후보가 없습니다.</p>}
  </>}
  {editable&&<button className={saved?'':'accent'} disabled={!books.length} onClick={()=>update(a=>({...a,recommendations:suggestions(books,a)}))}>{saved?'현재 서가로 다시 고르기':'추천 받기'}</button>}
 </section>
}

export default function ReadingCollections({analysis,register,tab,books,archive,onBook:open,onArchive,owner}){
 const [query,search]=useState('')
 const {drawers,sessions}=useMemo(()=>['study','suggest'].includes(tab)?{}:buildArchive(books,archive,query),[books,archive,query,tab])
 if(tab==='suggest')return <Recommendations register={register} books={books} archive={archive} update={onArchive} editable={owner} open={open}/>
 const completed=books.filter(b=>b.status==='완독'&&[b.title,b.author].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 return <section className="reading-collections">
  <input type="search" aria-label="보관함 검색" placeholder={tab==='study'?'완독한 책 또는 작가 찾기':'책, 작가, 남긴 글 찾기'} value={query} onChange={e=>search(e.target.value)}/>
  {tab==='cabinet'?<Cabinet drawers={drawers} open={open}/>:tab==='study'?<>
   <Usage service={analysis}/><div className="memory-list">{completed.map(book=>{
    const entry=archive.books[book.id]
    const saved=Object.values(entry?.sections||{}).some(s=>s.ai||s.personal)||entry?.characters?.length
    return <button onClick={()=>open(book.id,{tab:'analysis'})} key={book.id}>
     <span><strong>{book.title}</strong><small>{book.author}</small></span><span>{saved?'분석 열기':'연구 시작'}</span>
    </button>
   })}{!completed.length&&<p>완독한 책이 여기에 모입니다.</p>}</div>
  </>:<Calendar sessions={sessions} tower={tab==='tower'} open={open}/>}
 </section>
}
