import React,{useMemo,useState} from 'react'
import {BookOpen,PenLine,Plus,Search,Library,Settings,House,ChevronRight} from 'lucide-react'
import {activityBooks,positionInBook} from '../recordWorkflow.js'
import {CoverImage} from '../CoverImage.jsx'
import {recordAccount} from '../recordStorage.js'
import {ReadingPreferences} from '../InterfaceSettings.jsx'

const lastKey=()=>'mll-open-book:'+recordAccount()
export function rememberBook(id){
 try{sessionStorage.setItem(lastKey(),String(id))}catch{}
}
export function currentBook(books,archive){
 let last
 try{last=sessionStorage.getItem(lastKey())}catch{}
 return books.find(b=>String(b.id)===last)||activityBooks(books,archive)[0]
}

function Cover({book}){
 return <span className="pocket-cover" style={{backgroundColor:book.color||'#375447'}}>
  {book.cover?<CoverImage url={book.cover} title=""/>:<BookOpen size={20}/>}
 </span>
}
function Progress({book,entry}){
 const mark=entry?.journal?.progress
 const {page,percent}=positionInBook(mark,book.pages)
 return <span className="pocket-progress">{book.status}{mark&&<> · {page?page+'쪽':mark}</>}{percent!=null&&<> · {percent}%</>}</span>
}

export function PocketShelf({books,archive,open,add,page,editable,explore}){
 const [query,search]=useState(''),[count,more]=useState(24)
 const rows=useMemo(()=>activityBooks(books,archive,query),[books,archive,query])
 const current=!query&&currentBook(books,archive)
 const list=current?rows.filter(b=>b.id!==current.id):rows
 return <section className="pocket-shelf" aria-label="내 서가">
  {explore&&<header className="pocket-banner">
   <div><small>MA PETITE BIBLIOTHÈQUE</small><h1>나의 서가</h1></div>
   <button type="button" onClick={explore}><House size={16}/>저택 산책</button>
   <button type="button" aria-label="환경 설정 열기" onClick={()=>page('settings')}><Settings size={18}/></button>
  </header>}
  <div className="pocket-actions">
   <button type="button" onClick={()=>page('books')}><Library size={16}/>전체 책장</button>
   <button type="button" onClick={()=>page('activities')}><BookOpen size={16}/>개인 기록</button>
   <button type="button" disabled={!editable} onClick={add}><Plus size={16}/>책 등록</button>
  </div>
  <label className="pocket-search"><Search size={17}/><input type="search" aria-label="내 서가 검색" value={query} placeholder="제목, 작가, 기록 검색" onChange={e=>{search(e.target.value);more(24)}}/></label>
  {current&&<article className="pocket-current">
   <button type="button" onClick={()=>open(current.id,false)}>
    <Cover book={current}/><span><Progress book={current} entry={archive.books[current.id]}/>
    <strong>{current.title}</strong><small>{current.author}</small></span><ChevronRight size={17}/>
   </button>
   <div><button type="button" onClick={()=>open(current.id,false)}><BookOpen size={17}/>펼쳐 읽기</button>
    <button type="button" disabled={!editable} onClick={()=>open(current.id,true)}><PenLine size={16}/>기록 쓰기</button></div>
  </article>}
  {!!list.length&&<h2>{query?'검색 결과':'서가의 책'} <small>{list.length}권</small></h2>}
  {!rows.length&&<p>{query?'검색 결과가 없어요.':'책 등록을 눌러 첫 책을 꽂아 보세요.'}</p>}
  {list.slice(0,count).map(b=><article key={b.id} className="pocket-book">
   <button type="button" onClick={()=>open(b.id,false)}><Cover book={b}/><span><strong>{b.title}</strong><small>{b.author}</small><Progress book={b} entry={archive.books[b.id]}/></span></button>
   <button type="button" aria-label={b.title+' 기록 쓰기'} onClick={()=>open(b.id,true)} disabled={!editable}><PenLine size={16}/>기록</button>
  </article>)}
  {list.length>count&&<button type="button" onClick={()=>more(n=>n+24)}>더 보기</button>}
 </section>
}

export function PocketReading({book,entry,write}){
 const j=entry?.journal
 return <article className="pocket-reading record-info">
  <div><Cover book={book}/><Progress book={book} entry={entry}/></div>
  {book.quote&&<blockquote>{book.quote}</blockquote>}
  {book.notes&&<p>{book.notes}</p>}
  {j?.question&&<><h3>읽으며 떠오른 질문</h3><p>{j.question}</p></>}
  {j?.after&&<><h3>책을 덮은 뒤의 생각</h3><p>{j.after}</p></>}
  {!book.quote&&!book.notes&&!j?.question&&!j?.after&&<p>인용문과 감상을 남기면 이곳에서 이어 읽을 수 있어요.</p>}
  <button type="button" className="accent" onClick={write}><PenLine size={16}/>기록 쓰기</button>
  <ReadingPreferences/>
 </article>
}
