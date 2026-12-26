import {lazy,Suspense} from 'react'
const LiteraryIndex=lazy(()=>import('./LiteraryIndex.jsx'))
import React,{useMemo,useRef,useState,useEffect} from 'react'
import {ShelfPlan,PlacementPreview} from './ShelfPlan.jsx'
import {GENRES} from './layout.js'
import {readingNow,statusLabel} from './readingArchive.js'
import {STATUSES} from './data.js'
import {positionInBook} from './recordWorkflow.js'
import {recentBook} from './recentBook.js'
import BoundSpine from './BoundSpine.jsx'
import {bookSpinePixels,bookHeight} from './bookAppearance.js'
import {CoverImage} from './CoverImage.jsx'
import {sortLibrary,moveLibraryBooks,applyLibrarySort} from './libraryArchive.js'
import './libraryShelf.css'

function SpineMarks({book,journal}){
 const ribbon=readingNow(book.status)||statusLabel(book.status)==='중단'&&journal?.progress
 const entries=journal?.entries||[]
 const quote=book.quote||entries.some(n=>n.kind==='quote'&&n.text)
 const thought=book.notes||journal?.before||journal?.after||journal?.free||entries.some(n=>n.kind!=='quote'&&n.text)
 return <>
  {!!ribbon&&<span aria-hidden="true" className="shelf-ribbon"/>}
  {!!quote&&<span aria-hidden="true" className="shelf-index is-quote"/>}
  {!!thought&&<span aria-hidden="true" className="shelf-index is-note"/>}
 </>
}
function ContinueReading({book,journal,onOpen}){
 const {page,percent}=positionInBook(journal?.progress,book.pages)
 const place=page?page+(percent!=null?' / '+book.pages:'')+'쪽':journal?.progress
 return <section className="shelf-resume" aria-label="읽던 책">
  <div><strong>{book.title}</strong><small>{book.author}</small></div>
  <div><span>{book.status}{place?' · '+place:''}</span>
   {percent!=null&&<progress value={page} max={book.pages} aria-label="읽던 책 진도"/>}</div>
  <button type="button" className="accent" onClick={onOpen}>기록 이어 쓰기</button>
 </section>
}

export default function LibraryShelf({genres=GENRES,books,placements,archive,onArchive,onPlacements,onSelect,onAdd,owner,initialGenre}){
 const [search,setSearch]=useState(''),[status,setStatus]=useState(''),[genre,setGenre]=useState(initialGenre||''),[facet,setFacet]=useState('author'),[value,setValue]=useState(''),[collection,setCollection]=useState(''),[sort,setSort]=useState('manual'),[view,setView]=useState('shelf'),[manage,setManage]=useState(false),[selected,setSelected]=useState([]),[destination,setDestination]=useState('literature'),[slot,setSlot]=useState(0),[message,setMessage]=useState(''),[collectionName,setCollectionName]=useState(''),[dragging,setDragging]=useState(false),[undo,setUndo]=useState(null)
 const carousel=useRef(),gesture=useRef(null),suppressClick=useRef(0),selectedRef=useRef(selected);selectedRef.current=selected
 useEffect(()=>{const holdMove=e=>{if(gesture.current?.active&&e.cancelable)e.preventDefault()};document.addEventListener('touchmove',holdMove,{passive:false});return()=>{clearTimeout(gesture.current?.timer);document.removeEventListener('touchmove',holdMove)}},[])
 const rows=useMemo(()=>books.map(b=>({...b,...archive.books[b.id]?.meta})),[books,archive.books])
 const values=[...new Set(rows.map(b=>String((facet==='publicationYear'?b.publicationYear||b.year:b[facet])||'')).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko'))
 const filtered=sortLibrary(rows.filter(b=>(!genre||placements[b.id]?.genre===genre)&&(!status||statusLabel(b.status)===statusLabel(status))&&(!value||String((facet==='publicationYear'?b.publicationYear||b.year:b[facet])||'')===value)&&(!collection||archive.collections[collection]?.ids?.includes(b.id))&&`${b.title} ${b.author} ${archive.books[b.id]?.journal?.before||''} ${b.keywords||''} ${b.publisher||''} ${b.notes||''} ${b.quote||''} ${archive.books[b.id]?.journal?.after||''} ${archive.books[b.id]?.journal?.free||''} ${archive.books[b.id]?.journal?.question||''}`.toLowerCase().includes(search.trim().toLowerCase())),sort,placements)
 const [lastBook,mark]=useState(recentBook)
 const reading=filtered.filter(b=>readingNow(b.status))
 const resume=reading.find(b=>String(b.id)===lastBook)||reading[0]
 const shelves=genres.flatMap(g=>{if(genre&&genre!==g.id)return [];const owned=filtered.filter(b=>placements[b.id]?.kind==='shelf'&&placements[b.id].genre===g.id);const count=Math.max(1,...owned.map(b=>Math.floor(placements[b.id].slot/24)+1));return Array.from({length:count},(_,bay)=>({id:g.id+':'+bay,genre:g.id,name:g.name,number:bay+1,books:Array.from({length:24},(_,i)=>sort==='manual'?owned.find(b=>placements[b.id].slot===bay*24+i):owned[bay*24+i])}))})
 const displayed=shelves.filter(s=>manage||dragging||s.books.some(Boolean))
 useEffect(()=>{if(carousel.current)carousel.current.scrollLeft=0},[search,status,genre,value,collection,sort])
 const favorites=filtered.filter(b=>archive.books[b.id]?.favorite)
 const tables=filtered.filter(b=>placements[b.id]?.kind==='table')
 const choose=id=>{if(manage){setSelected(s=>s.includes(id)?s.filter(v=>v!==id):[...s,id])}else {mark(String(id));onSelect(id)}}
 const [preview,previewMove]=useState(null)
 const move=(ids,target)=>{try{previewMove({base:placements,next:moveLibraryBooks(placements,ids,target),ids})}catch(e){setMessage(e.message)}}
 const commitMove=()=>{
  if(JSON.stringify(placements)!==JSON.stringify(preview.base)){setMessage('배치가 바뀌었습니다. 다시 선택해 주세요.');previewMove(null);return}
  const result=onPlacements(preview.next)
  if(result?.error){setMessage(result.error);return}
  setUndo(placements);setSelected([]);setSort('manual');previewMove(null);setMessage('배치를 저장했습니다. 3D 서가에도 반영됩니다.')
 }

 const begin=(e,id)=>{if(!owner||sort!=='manual'||e.pointerType==='mouse')return;const el=e.currentTarget,g={id,x:e.clientX,y:e.clientY,active:false};g.timer=setTimeout(()=>{g.active=true;suppressClick.current=Date.now()+1200;setSelected(s=>s.includes(id)?s:[id]);setDragging(true);try{el.setPointerCapture(e.pointerId)}catch{}},450);gesture.current=g}
 const pointerMove=e=>{const g=gesture.current;if(!g)return;if(!g.active&&Math.hypot(e.clientX-g.x,e.clientY-g.y)>10){clearTimeout(g.timer);gesture.current=null}if(g.active)e.preventDefault()}
 const pointerEnd=e=>{const g=gesture.current;clearTimeout(g?.timer);gesture.current=null;setDragging(false);if(!g?.active)return;suppressClick.current=Date.now()+800;if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<12){setManage(true);return;}const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-shelf-slot]');if(cell)move(selectedRef.current.includes(g.id)?selectedRef.current:[g.id],{kind:'shelf',genre:cell.dataset.genre,slot:Number(cell.dataset.shelfSlot)});setManage(true);e.preventDefault()}
 const dragIds=e=>{try{return JSON.parse(e.dataTransfer.getData('application/library-books'))}catch{return []}}
 const bookButton=b=><button type="button" key={b.id} className={'shelf-spine '+(selected.includes(b.id)?'is-selected':'')} style={{'--book-color':b.color||'#536458','--book-width':`${bookSpinePixels(b.pages)}px`,'--book-height':`${Math.round(bookHeight(b)*310)}px`}} title={`${b.title} · ${b.author} · ${statusLabel(b.status)}`} aria-label={`${b.title} · ${b.author} · ${statusLabel(b.status)}`} aria-pressed={manage?selected.includes(b.id):undefined} onClick={()=>{if(gesture.current?.active||Date.now()<suppressClick.current)return;choose(b.id)}} draggable={owner&&sort==='manual'} onDragStart={e=>{const batch=selected.includes(b.id)?selected:[b.id];e.dataTransfer.setData('application/library-books',JSON.stringify(batch));e.dataTransfer.effectAllowed='move';setDragging(true)}} onDragEnd={()=>setDragging(false)} onPointerDown={e=>begin(e,b.id)} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={()=>{clearTimeout(gesture.current?.timer);gesture.current=null;setDragging(false)}}>
  <BoundSpine book={b}/>
  <SpineMarks book={b} journal={archive.books[b.id]?.journal}/>
  <span className="spine-tooltip"><b>{b.title}</b><small>{b.author} · {statusLabel(b.status)}</small></span>
 </button>
 const addCollection=()=>{const name=collectionName.trim();if(!name||!selected.length)return;const id=crypto.randomUUID();if(onArchive(s=>({...s,collections:{...s.collections,[id]:{name,ids:[...new Set(selected)]}}}))){setCollection(id);setCollectionName('');setMessage('선택한 책을 컬렉션에 연결했습니다. 원본 책은 한 권씩 유지됩니다.')}}
 return <section className={'library-shelf '+(dragging?'is-dragging':'')} aria-label="서가 탐색">
  {preview&&<PlacementPreview {...preview} books={books} genres={genres} cancel={()=>previewMove(null)} save={commitMove}/>}
  <div className="shelf-heading"><span className="shelf-count">전체 {filtered.length}권</span>{owner&&<button className="accent" onClick={onAdd}>＋ 책 등록</button>}</div>
  <Suspense fallback={<p>문학 아카이브를 펼치는 중…</p>}><LiteraryIndex books={rows} archive={archive} onArchive={onArchive} owner={owner} onSelect={onSelect}/></Suspense>
  {owner&&<ShelfPlan genres={genres} placements={placements} books={books} save={shelfPlan=>onArchive(a=>({...a,shelfPlan}))}/>}
  <div className="shelf-tools"><label>검색<input type="search" placeholder="제목·저자·키워드" value={search} onChange={e=>setSearch(e.target.value)}/></label><label>독서 상태<select aria-label="독서 상태" value={status} onChange={e=>setStatus(e.target.value)}><option value="">모든 책</option>{STATUSES.map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></label><label>서가<select aria-label="서가" value={genre} onChange={e=>setGenre(e.target.value)}><option value="">모든 서가</option>{genres.map(g=><option value={g.id} key={g.id}>{g.name}</option>)}</select></label>
  </div>
  <details className="record-filters"><summary>상세 분류와 정렬{(value||collection||sort!=='manual')?' · 적용 중':''}</summary><div className="shelf-tools"><label>분류 기준<select aria-label="분류 기준" value={facet} onChange={e=>{setFacet(e.target.value);setValue('')}}>{[['author','저자'],['publicationYear','출판 연도'],['country','국가'],['language','원어'],['movement','문학 사조'],['category','장르']].map(([k,n])=><option key={k} value={k}>{n}</option>)}</select></label><label>분류 값<select aria-label="분류 값" value={value} onChange={e=>setValue(e.target.value)}><option value="">전체</option>{values.map(v=><option key={v}>{v}</option>)}</select></label><label>컬렉션<select aria-label="컬렉션" value={collection} onChange={e=>setCollection(e.target.value)}><option value="">모든 컬렉션</option>{Object.entries(archive.collections).map(([id,c])=><option value={id} key={id}>{c.name}</option>)}</select></label>
  <label>보기 순서<select aria-label="보기 순서" value={sort} onChange={e=>setSort(e.target.value)}>{[['manual','수동 배치'],['title','제목순'],['author','저자순'],['year','출판 연도순'],['status','독서 상태순']].map(([v,n])=><option value={v} key={v}>{n}</option>)}</select></label></div>
  </details>
  {(value||search||status||collection||genre)&&<button type="button" className="record-clear" onClick={()=>{setValue('');setSearch('');setStatus('');setCollection('');setGenre('')}}>검색과 필터 지우기</button>}
  <div className="shelf-actions"><button aria-pressed={view==='shelf'} onClick={()=>setView('shelf')}>책등 보기</button><button aria-pressed={view==='list'} onClick={()=>setView('list')}>목록으로 정리</button>{owner&&<><button aria-pressed={manage} onClick={()=>{setManage(!manage);setSelected([])}}>{manage?'선택 마치기':'여러 권 선택·이동'}</button></>}</div>
  {sort!=='manual'&&<p className="help-text">보기 순서만 바뀝니다. 저장된 수동 배치는 유지됩니다.{owner&&<button onClick={()=>{previewMove({base:placements,next:applyLibrarySort(filtered,placements,sort,genres),ids:filtered.map(b=>b.id)})}}>실제 서가에도 정렬 적용</button>}</p>}
  {undo&&<button onClick={()=>{const result=onPlacements(undo);if(result?.error)setMessage(result.error);else setUndo(null)}}>직전 수동 배치 복원</button>}
  {manage&&owner&&<div className="shelf-organizer"><strong>{selected.length}권 선택</strong><button onClick={()=>setSelected(filtered.map(b=>b.id))}>현재 결과 모두 선택</button><label>옮길 서가<select aria-label="옮길 서가" value={destination} onChange={e=>setDestination(e.target.value)}>{genres.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label><label>책장 번호<input type="number" min="1" max="100" value={Math.floor(slot/24)+1} onChange={e=>setSlot((Math.max(1,Math.min(100,+e.target.value))-1)*24)}/></label><label>선반<select value={Math.floor(slot%24/6)} onChange={e=>setSlot(Math.floor(slot/24)*24+Number(e.target.value)*6)}>{[0,1,2,3].map(n=><option key={n} value={n}>{n+1}단</option>)}</select></label><button disabled={!selected.length} onClick={()=>move(selected,{kind:'shelf',genre:destination,slot})}>선택한 자리로 이동</button><label>새 컬렉션 이름<input maxLength={80} value={collectionName} onChange={e=>setCollectionName(e.target.value)}/></label><button disabled={!selected.length||!collectionName.trim()} onClick={addCollection}>컬렉션 만들기</button>{collection&&<><button disabled={!selected.length} onClick={()=>onArchive(s=>({...s,collections:{...s.collections,[collection]:{...s.collections[collection],ids:[...new Set([...s.collections[collection].ids,...selected])]}}}))}>현재 컬렉션에 추가</button><button disabled={!selected.length} onClick={()=>onArchive(s=>({...s,collections:{...s.collections,[collection]:{...s.collections[collection],ids:s.collections[collection].ids.filter(id=>!selected.includes(id))}}}))}>컬렉션에서만 빼기</button></>}</div>}
  {manage&&<p className="help-text">옮길 책을 고른 뒤 새 자리를 선택하세요. 끌어서 옮기려면 모바일에서 책을 길게 눌러 주세요.</p>}
  {favorites.length>0&&<section className="favorite-exhibit"><h3>아끼는 책 전시</h3><div className="shelf-list">{favorites.map(b=><button key={b.id} onClick={()=>onSelect(b.id)}><CoverImage url={b.cover} title={b.title}/><span>{b.title}<small>{b.author}</small></span></button>)}</div></section>}
  {resume&&!manage&&view==='shelf'&&<ContinueReading book={resume} journal={archive.books[resume.id]?.journal}
   onOpen={()=>onSelect(resume.id,{tab:'record',field:'progress'})}/>}
  {!filtered.length&&<p>조건에 맞는 책이 없습니다.</p>}
  {view==='shelf'?(displayed.length>0&&<>{displayed.length>1&&<div className="shelf-pagination"><button aria-label="이전 책장" onClick={()=>carousel.current?.scrollBy({left:-carousel.current.clientWidth,behavior:'smooth'})}>←</button><span>책장 사이를 좌우로 이동</span><button aria-label="다음 책장" onClick={()=>carousel.current?.scrollBy({left:carousel.current.clientWidth,behavior:'smooth'})}>→</button></div>}<div className="shelf-carousel" ref={carousel} data-arranging={manage||dragging}>{displayed.map(s=><article className="shelf-bay" key={s.id} aria-label={`${s.name} ${s.number}번 책장`}><h3>{s.name} · {s.number}</h3>{[3,2,1,0].map(row=><div className={'shelf-row '+(!manage&&!s.books.slice(row*6,row*6+6).some(Boolean)?'empty-row':'')} key={row}>{Array.from({length:6},(_,col)=>{const index=row*6+col,b=s.books[index],slot=(s.number-1)*24+index;return <div className="shelf-slot" style={b?{'--slot-width':bookSpinePixels(b.pages)+'px'}:undefined} key={index} data-genre={s.genre} data-shelf-slot={slot} onDragOver={e=>{if(owner&&sort==='manual'){e.preventDefault();e.dataTransfer.dropEffect='move'}}} onDrop={e=>{e.preventDefault();setDragging(false);if(owner&&sort==='manual')move(dragIds(e),{kind:'shelf',genre:s.genre,slot})}}>{b?bookButton(b):manage&&sort==='manual'?<button className="empty-slot" aria-label={`${s.name} ${s.number}번 책장 ${row+1}단 ${col+1}칸에 놓기`} onClick={()=>move(selected,{kind:'shelf',genre:s.genre,slot})}>＋</button>:null}</div>})}</div>)}</article>)}</div></>):<div className="shelf-list">{filtered.map(b=><button key={b.id} aria-pressed={manage?selected.includes(b.id):undefined} onClick={()=>choose(b.id)}><CoverImage url={b.cover} title={b.title}/><span><b>{b.title}</b><small>{b.author} · {statusLabel(b.status)}</small></span></button>)}</div>}
  {view==='shelf'&&tables.length>0&&<section><h3>독서 테이블의 책</h3><div className="shelf-table-books">{tables.map(bookButton)}</div></section>}
  {message&&<p role="status">{message}</p>}
 </section>
}
