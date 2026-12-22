import React,{useState} from 'react'
import {buildArchive} from './readingArchive.js'
import {localDateKey} from './activityRecords.js'
import {readPassport} from './passport.js'
import {passportTitle} from './passportCatalog.js'
import {journal,teas} from './between/journal.js'
import {readScentRecords} from './scentRecords.js'
import {teas as teaList,perfumes} from './scentCollection.js'

export default function DailyRecord({initial,books,archive,open}){
 const [date,set]=useState(initial||localDateKey)
 const {drawers}=buildArchive(books,archive)
 const text=[...drawers.quote,...drawers.question,...drawers.thought].filter(r=>r.date===date)
 const house=journal()
 let stamps={},scents={},error=''
 try{stamps=readPassport();scents=readScentRecords()}catch(e){error=e.message}
 return <section className="daily-record"><label>하루의 기록 <input type="date" value={date} onChange={e=>set(e.target.value)}/></label>
  <button onClick={()=>set(localDateKey())}>오늘</button>
  <h3>책과 문장 · {text.length}</h3>
  {text.map(({row,text,book,noteId,key},i)=><article key={i}><button onClick={()=>open(book.id,row?.current?{tab:'record',field:key,noteId}:{tab:'history',session:row?.id})}>{book.title} · {row?.round}회차</button><p>{text}</p></article>)}
  {!text.length&&<p>이날 남긴 독서 기록이 없습니다.</p>}
  <h3>산책과 찻자리</h3>{error&&<p role="alert">{error}</p>}
  {Object.entries(stamps).filter(([,s])=>localDateKey(new Date(s.at))===date).map(([id])=><p key={id}>{passportTitle(id)||id}</p>)}
  {house.cups.filter(c=>c.date===date).map(c=><p key={c.id}>{teas[c.tea]?.[0]} · {c.scent}</p>)}
  {[...teaList,...perfumes].map(t=>scents[t.id]?.days?.[date]&&<p key={t.id}>{t.name} · {scents[t.id].days[date].notes||'향과 차의 방'}</p>)}
  {house.notes.filter(n=>n.date===date).map(n=><p key={n.id}>{n.kind===5?'편지 · 본문 비공개':n.text}</p>)}
  <small>여행 수첩에 처음 찍힌 도장과 직접 쓴 기록을 모읍니다. 봉인한 편지는 편지함에서만 열립니다.</small>
 </section>
}