import DailyRecord from './DailyRecord.jsx'
import {activityResults} from './recordWorkflow.js'
import {statusLabel} from './readingArchive.js'
import ReadingCollections from './ReadingCollections.jsx'
import {recordStorage} from './recordStorage'
import {JournalPages} from './between/BetweenPanel.jsx'
import Scrapbook from './arts/Scrapbook.jsx'
import CatPaw from './CatPaw'
import React,{useState,useEffect} from 'react'
import {BookOpen,Music2,Film} from 'lucide-react'
import {ATTENDANCE_KEY,readVisits,stampVisit,localDateKey,activityCounts} from './activityRecords'
const journals=[['reading','독서 기록'],['day','하루 모아보기'],['cabinet','기록 서랍'],['ledger','독서 장부'],['tower','책 탑'],['album','독서 앨범'],['study','문학 연구실'],['suggest','도서 추천']]
const activities=[['attendance','발자국'],['register','등록 대장'],['orders','희망 도서 주문장'],['arts','취향과 운동'],['manor','저택 수첩']]
export default function LibraryActivity({analysis,initial:section='reading',books,archive={books:{}},onArchive,owner,onRegister,onOrder,onBook,onCatalog,onMusic,onMovies,legacyNote}){
 const [initial]=useState(()=>{try{return {days:readVisits(recordStorage),error:''}}catch(e){return {days:[],error:e.message}}})
 const [days,setDays]=useState(initial.days),[error,setError]=useState(initial.error),[tab,setTab]=useState(section.split(':')[0]),[query,setQuery]=useState('')
 const other=activities.some(([key])=>key===tab)
 useEffect(()=>{const refresh=()=>{try{setDays(readVisits(recordStorage))}catch{}};window.addEventListener('library-records-updated',refresh);return()=>window.removeEventListener('library-records-updated',refresh)},[])
 const today=localDateKey(),month=today.slice(0,7),counts=activityCounts(books),stamped=days.includes(today)
 const now=new Date(),last=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),offset=new Date(now.getFullYear(),now.getMonth(),1).getDay()
 function stamp(){try{const latest=readVisits(recordStorage),next=stampVisit(latest);recordStorage.setItem(ATTENDANCE_KEY,JSON.stringify(next));setDays(next);setError('')}catch(e){setError('도장을 저장하지 못했습니다. '+e.message)}}
 const list=React.useMemo(()=>tab==='reading'?activityResults(books,archive,query):
  books.filter(b=>tab==='orders'?b.status==='읽고 싶음':b.status==='완독').map(book=>({book})),[tab,books,archive,query])
 return <section className="library-activity">
 <nav className="activity-tabs" aria-label="도서관 활동 분류">{(other?activities:journals).map(([id,label])=><button key={id} aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}</button>)}</nav>
 {tab==='day'?<DailyRecord initial={section.split(':')[1]} books={books} archive={archive} open={onBook}/>:!other&&tab!=='reading'?<ReadingCollections register={onOrder} analysis={analysis} key={tab} tab={tab} books={books} archive={archive} onArchive={onArchive} owner={owner} onBook={onBook}/>:<>
 {tab!=='reading'&&<div className="activity-counts"><span>등록 {counts.registered}권</span><span>열람 중 {counts.reading}권</span><span>주문 {counts.orders}권</span></div>}
 {tab==='manor'?<JournalPages books={books} read={onBook} initial="notes"/>:tab==='arts'?<Scrapbook initial="sessions"/>:tab==='attendance'?<><h3>{now.getFullYear()}년 {now.getMonth()+1}월 · 서가에 남긴 발자국</h3><p>하루 한 번 · 이 기기의 현지 자정 기준</p><button className="stamp-button" disabled={stamped||Boolean(initial.error)} onClick={stamp}><CatPaw size={25}/>{stamped?'오늘의 도장을 찍었습니다':'발자국'}</button><div className="attendance-calendar">{['일','월','화','수','목','금','토'].map(d=><b key={d}>{d}</b>)}{Array.from({length:offset},(_,i)=><span key={'blank'+i}/>)}{Array.from({length:last},(_,i)=>{const key=month+'-'+String(i+1).padStart(2,'0'),yes=days.includes(key);return <div key={key} className={yes?'stamped':''} aria-label={`${key}${yes?' 출석':''}`}><small>{i+1}</small>{yes&&<CatPaw size={24}/>}</div>})}</div><p>누적 방문 {days.length}일 · 이번 달 {days.filter(d=>d.startsWith(month)).length}일</p><p className="help-text">출석 도장은 로그인 후 동기화 완료 시 같은 계정에 연동됩니다.</p>{error&&<p role="alert">{error}</p>} {legacyNote&&<details><summary>이전에 작성한 메모 보기</summary><p style={{whiteSpace:'pre-wrap'}}>{legacyNote}</p></details>}</>:<>
 {tab==='reading'?<div className="record-find">
  <label>독서 기록 찾기<input type="search" placeholder="제목, 저자, 지난 회차의 문장까지" value={query} onChange={e=>setQuery(e.target.value)}/></label>
  {query.trim()&&<p role="status">검색 결과 {list.length}권</p>}
 </div>:<>
  <h3>{tab==='orders'?'읽고 싶은 책을 주문장에 담아두세요':'읽은 책과 완독일을 등록하세요'}</h3>
  {owner&&<button className="accent" onClick={tab==='orders'?()=>onOrder():onRegister}>{tab==='orders'?'+ 읽을 책 주문 등록':'+ 읽은 책 등록'}</button>}
 </>}
 <div className="activity-ledger">{list.length?list.map(({book:b,match},i)=><button key={b.id} onClick={()=>onBook(b.id,match?.target)}><span>{String(i+1).padStart(3,'0')}</span><strong>{b.title}<small>{b.author}</small></strong><span>{tab==='orders'?'주문 대기':statusLabel(b.status)}<small>{b.status==='완독'?b.completed:archive.books[b.id]?.journal?.progress?String(archive.books[b.id].journal.progress).replace(/^(\d+)$/,'$1쪽'):''}</small></span>
   {match&&<span className="record-match"><small>{match.label}</small>{match.before}<mark>{match.hit}</mark>{match.after}</span>}
  </button>):<p className="help-text">{query&&tab==='reading'?'검색어를 바꾸거나 서가에서 책을 추가해 주세요.':'아직 기록이 없습니다.'}</p>}</div></>}
 </>}
 <div className="activity-links"><button onClick={()=>setTab(other?'reading':'attendance')}>{other?'독서 기록으로':'발자국·기타 활동'}</button>{other&&<><button onClick={onCatalog}><BookOpen size={16}/> 전체 서가</button><button onClick={onMusic}><Music2 size={16}/> LP 음악</button><button onClick={onMovies}><Film size={16}/> 영화 기록</button></>}</div></section>
}
