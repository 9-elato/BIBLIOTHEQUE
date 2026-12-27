import BoundSpine from './BoundSpine.jsx'
import {completionLabel} from './completionDate.js'
import {bookSpinePixels,bookHeight} from './bookAppearance.js'
import React,{useMemo,useState} from 'react'
import {buildArchive,drawerNames,ledgerEntries,noteFields,readingAlbum,statusLabel,yearSummary} from './readingArchive.js'
import {CoverImage} from './CoverImage.jsx'
import {norm} from './literaryData.js'
import {Usage} from './AnalysisAccess.jsx'
import {suggestions,unseen} from './bookSuggestions.js'
import {localDateKey} from './activityRecords.js'

const dateRange=r=>[r.start,r.end?completionLabel(r.end):r.status==='완독'?'완독일 미정':''].filter(Boolean).join(' – ')||r.date||'날짜 미기록'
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
 const [writer,chooseWriter]=useState('')
 const authors=new Map()
 for(const cards of Object.values(drawers))for(const {book} of cards){
  const id=norm(book.author)||'—'
  authors.set(id,book.author||'저자 미기록')
 }
 const author=authors.has(writer)?writer:''
 const writers=[['','모든 작가'],...[...authors].sort((a,b)=>a[1].localeCompare(b[1],'ko'))]
 const byAuthor=card=>!author||(norm(card.book.author)||'—')===author
 const cards=drawers[active].filter(byAuthor)
 return <>
  <div className="memory-cabinet" aria-label="기록 서랍">{Object.entries(drawerNames).map(([id,name])=>
   <button key={id} aria-pressed={active===id} aria-label={name+' 서랍'} onClick={()=>setActive(id)}>
    {name} <small>{drawers[id].filter(byAuthor).length}</small>
   </button>)}</div>
  <div className="author-file">
  {authors.size>1&&<>
  <select className="author-select" aria-label="작가별 서랍" value={author} onChange={e=>chooseWriter(e.target.value)}>
   {writers.map(([id,name])=><option key={id} value={id}>{name}</option>)}
  </select>
  <div className="author-drawers" role="group" aria-label="작가별 서랍">
   {writers.map(([id,name])=>
    <button type="button" key={id} aria-pressed={id===author} onClick={()=>chooseWriter(id)}>{name}</button>)}
  </div>
  </>}
  <div className="memory-cards" key={active}>
   <h3>{active==='quote'?'문장':drawerNames[active]} 보관함</h3>
   {cards.map(({book,row,key,text,date,noteId},i)=><button key={i} onClick={()=>row?openRound(open,row,key,noteId):open(book.id,{tab:'analysis',field:key})}>
    <small>{[date,row?row.round+'번째 읽기':'문학 연구실',noteFields[key]].filter(Boolean).join(' · ')}</small>
    <span>{text}</span><strong>{book.title} <small>{[book.author,statusLabel(book.status)].filter(Boolean).join(' · ')}</small></strong>
   </button>)}
   {!cards.length&&<p>{author?'이 작가의 '+drawerNames[active]+' 기록이 없어요.':active==='source'?'책의 문학 분석에 저장한 자료가 여기에 모입니다.':'책의 ‘내 기록’에서 남긴 글을 여기서 다시 읽을 수 있습니다.'}</p>}
  </div>
  </div>
 </>
}

function Album({sessions,archive,onArchive,owner,open}){
 const [picked,setYear]=useState('')
 const thisYear=localDateKey().slice(0,4)
 const completed=sessions.filter(r=>r.status==='완독'&&r.end).map(r=>r.end.slice(0,4))
 const years=[...new Set([thisYear,...completed])].sort().reverse()
 const year=years.includes(picked)?picked:years.find(y=>completed.includes(y))||thisYear
 const {rows,countries,rereads,featured}=readingAlbum(sessions,year,archive.annualBooks?.[year])
 const select=id=>onArchive(a=>{
  const annualBooks={...a.annualBooks}
  if(id)annualBooks[year]=id
  else delete annualBooks[year]
  return {...a,annualBooks}
 })
 const reflection=featured&&(featured.reading.after||featured.reading.notes||featured.notes)
 return <section className="reading-album">
  {years.length>1&&<nav className="archive-years" aria-label="앨범 연도">
   {years.map(y=><button key={y} aria-pressed={year===y} onClick={()=>setYear(y)}>{y}년</button>)}
  </nav>}
  <div className="album-pages">
   <section>
    <h3>{year} 독서 앨범</h3>
    <dl className="album-counts">
     <div><dt>완독</dt><dd>{rows.length}권</dd></div>
     <div><dt>재독 완독</dt><dd>{rereads}회</dd></div>
     <div><dt>문학 분류 국가</dt><dd>{countries}개국</dd></div>
    </dl>
    {rows.length?<EntryList rows={rows} open={open}/>:<p>책에 완독일을 남기면 이곳에 모입니다.</p>}
   </section>
   <section>
    <h3>올해의 책</h3>
    {owner&&rows.length>0&&<select aria-label="올해의 책 선택" value={featured?.book.id??''} onChange={e=>select(e.target.value)}>
     <option value="">완독한 책에서 선택</option>
     {rows.map(({book})=><option key={book.id} value={book.id}>{book.title} · {book.author}</option>)}
    </select>}
    {featured?<button className="album-book" onClick={()=>openRound(open,featured)} aria-label={featured.book.title+' 기록 열기'}>
     <CoverImage url={featured.book.cover} title={featured.book.title}/>
     <strong>{featured.book.title}</strong><small>{featured.book.author}</small>
     {reflection&&<span>{reflection}</span>}
    </button>:<p>한 권을 고르면 그때 남긴 감상과 함께 펼쳐집니다.</p>}
   </section>
  </div>
 </section>
}
function Calendar({sessions,open,tower}){
 const years=useMemo(()=>ledgerEntries(tower?sessions.filter(r=>r.status==='완독').map(r=>({...r,start:'',reading:{}})):sessions),[sessions,tower])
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
   <h3>{year?year+'년 ':''}완독한 책 <small>{summary.tower.length}권</small></h3><small>같은 판본의 재독은 한 권으로 쌓입니다.</small>
   {!summary.tower.length&&<p>완독일을 남기면 이곳에 책이 한 권씩 쌓입니다.</p>}
   <div className="stack-columns">{Array.from({length:Math.ceil(summary.tower.length/10)},(_,i)=><div key={i}>
    {summary.tower.slice(i*10,i*10+10).reverse().map(r=><button key={r.book.id} onClick={()=>openRound(open,r)}
      title={r.book.title+' · '+(r.end||r.round+'회')} aria-label={r.book.title+' · '+(r.end||r.round+'회')}
      style={{'--book-color':r.book.color||'#635548','--length':Math.round(bookHeight(r.book)*460)+'px','--thickness':Math.round(18+bookSpinePixels(r.book.pages)*.6)+'px'}}>
      <BoundSpine book={r.book} stacked volume={r.volume} date={r.end?.slice(5)||r.round+'회'}/>
     </button>)}</div>)}</div>
  </section>:<section className="archive-ledger" key={year}>
   <h3>{year?year+'년 ':''}독서 장부</h3>
   <small>같은 책을 두 번 완독하면 장부에는 2회, 책 탑에는 1권으로 표시합니다.</small>
   <p>완독 {summary.completed.length}회　재독 {summary.reread.length}회　중단 {summary.stopped.length}회</p>
   <div className="ledger-picker">
    {year&&<select aria-label="월별 페이지" value={month} onChange={e=>setPage(e.target.value)}>
     {months.has('')&&<option value="">연도만 기록 · {months.get('').length}건</option>}
     {month==='all'&&<option value="all">연간 완독 목록</option>}
     {Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0')).map(m=><option key={m} value={m}>{Number(m)}월 · {months.get(m)?.length||0}건</option>)}
    </select>}
    <button aria-pressed={month==='all'} onClick={()=>setPage(month==='all'?null:'all')}>{month==='all'?'월별 보기':'연간 완독 목록'}</button>
   </div>
   <div key={month} className="ledger-page"><EntryList rows={month==='all'?summary.completed:rows} open={open}/></div>
  </section>}
 </>
}
function Recommendations({books,archive,update,editable,open,register}){
 const [extraError,setExtraError]=useState('')
 const extra=archive.suggestionPool||[]
 function addCandidate(e){
  e.preventDefault()
  const row=Object.fromEntries([...new FormData(e.currentTarget)].map(([k,v])=>[k,v.trim()]))
  if(!row.title||!row.author||!unseen([...extra,...books],[row]).length)return setExtraError('제목과 작가를 확인해 주세요. 이미 있는 책은 제외합니다.')
  const pool=[...extra,{...row,id:crypto.randomUUID()}]
  if(update(a=>({...a,suggestionPool:pool,recommendations:suggestions(books,a,pool)}))!==false){setExtraError('');e.currentTarget.reset()}
 }
 const [direction,choose]=useState('similar')
 const saved=archive.recommendations
 const rows=unseen(books,saved?.[direction]||[])
 return <section className="archive-picks">
  <h3>다음에 읽을 책</h3>
  {editable&&<details><summary>내 추천 후보 · {extra.length}권</summary>
   <form onSubmit={addCandidate}>
    {Object.entries({title:'제목',author:'작가',category:'분야',country:'국가',topics:'주제어',intro:'소개'}).map(([k,label])=><label key={k}>{label}<input name={k} required={['title','author'].includes(k)} maxLength="240"/></label>)}
    <button type="submit">후보 추가 후 다시 추천</button>{extraError&&<p role="alert">{extraError}</p>}
   </form>
   {extra.map(row=><p key={row.id}>{row.title} · {row.author} <button onClick={()=>update(a=>{const pool=extra.filter(x=>x.id!==row.id);return {...a,suggestionPool:pool,recommendations:suggestions(books,a,pool)}})}>후보에서 삭제</button></p>)}
  </details>}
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
  {editable&&<button className={saved?'':'accent'} disabled={!books.length} onClick={()=>update(a=>({...a,recommendations:suggestions(books,a,extra)}))}>{saved?'현재 서가로 다시 고르기':'추천 받기'}</button>}
 </section>
}

export default function ReadingCollections({analysis,register,tab,books,archive,onBook:open,onArchive,owner}){
 const [query,search]=useState('')
 const {drawers,sessions}=useMemo(()=>['study','suggest'].includes(tab)?{}:buildArchive(books,archive,query),[books,archive,query,tab])
 if(tab==='album')return <Album {...{sessions,archive,onArchive,owner,open}}/>
 if(tab==='suggest')return <Recommendations register={register} books={books} archive={archive} update={onArchive} editable={owner} open={open}/>
 const studyBooks=books.filter(b=>[b.title,b.author].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 return <section className="reading-collections">
  <input type="search" aria-label="보관함 검색" placeholder={tab==='study'?'책 제목이나 작가 찾기':'책, 작가, 남긴 글 찾기'} value={query} onChange={e=>search(e.target.value)}/>
  {tab==='cabinet'?<Cabinet drawers={drawers} open={open}/>:tab==='study'?<>
   <Usage service={analysis}/><div className="memory-list">{studyBooks.map(book=>{
    const entry=archive.books[book.id]
    const saved=Object.values(entry?.sections||{}).some(s=>s.ai||s.personal)||entry?.characters?.length||entry?.places?.length
    return <button onClick={()=>open(book.id,{tab:'analysis'})} key={book.id}>
     <span><strong>{book.title}</strong><small>{[book.author,statusLabel(book.status)].filter(Boolean).join(' · ')}</small></span><span>{saved?'분석 열기':'연구 시작'}</span>
    </button>
   })}{!studyBooks.length&&<p>{query?'검색 결과가 없습니다.':'서가에 책을 등록하면 바로 분석할 수 있어요.'}</p>}</div>
  </>:<Calendar sessions={sessions} tower={tab==='tower'} open={open}/>}
 </section>
}
