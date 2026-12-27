import React from 'react'
import NotebookSpread from './NotebookSpread.jsx'
import SessionHistory from './SessionHistory.jsx'
import {completionLabel} from './completionDate.js'
import {currentSession,readingSessionRows,statusLabel} from './readingArchive.js'

// A card is a view of a reading round, including older books without a stored session.
export default function LoanCard({book,entry,history,update,focus,editable,writeNote}){
 const [chosen,select]=React.useState(focus?.session)
 const rows=readingSessionRows(book,{...entry,history})
 const round=rows.find(r=>r.id===chosen)||rows.find(r=>r.current)||rows.at(-1)
 const reading=round?.reading||{}
 const label=round?.reread||round?.round>1?'재독 시작':'첫 독서'
 const dates=[[label,round?.start],[round?.status==='완독'?'완독':'중단',round?.end]]
 const editing=Boolean(focus?.session)
 return <NotebookSpread initialPage={editing?1:0} labels={['독서 대출카드','읽기 전과 후']}>
  <section className="loan-card">
   <h3>{book.title}</h3>
   <p>{book.author}</p>
   {rows.length>1?<label>회차 선택
    <select value={round.id} onChange={e=>select(e.target.value)}>
     {rows.map(r=><option key={r.id} value={r.id}>{r.round}번째 읽기 · {r.start||r.end||statusLabel(r.status)}</option>)}
    </select>
   </label>:<strong>{round&&round.status!=='읽고 싶음'?'첫 번째 읽기':'읽기 전'}</strong>}
   <dl>
    {dates.map(([name,date])=>date||name==='완독'?<div key={name}><dt>{name}</dt><dd>{date?<time dateTime={date}>{completionLabel(date).replaceAll('-','. ')}</time>:'미정'}</dd></div>:null)}
    {!round?.end&&<div><dt>현재 상태</dt><dd>{statusLabel(round?.status||book.status)}</dd></div>}
   </dl>
   {reading.progress&&<p>책갈피　{String(reading.progress).replace(/^(\d+)$/,'$1쪽')}</p>}
   {round?.notes&&<p>{round.notes}</p>}
  </section>
  <section className="loan-notes pocket-reading">
   {Object.entries({before:'읽기 전',notes:'감상',quote:'인용문',question:'질문',after:'읽고 난 뒤',free:'자유 기록'}).map(([key,label])=>
    reading[key]&&<React.Fragment key={key}><h3>{label}</h3><p>{reading[key]}</p></React.Fragment>)}
   {reading.entries?.filter(n=>n.text).map(n=><React.Fragment key={n.id}><h3>{n.day}</h3><p>{n.text}</p></React.Fragment>)}
   {!['before','notes','quote','question','after','free'].some(k=>reading[k])&&!reading.entries?.some(n=>n.text)&&
    <p>이 회차에 남긴 글이 없어요.</p>}
   {editable&&writeNote&&(!round||round.current)&&
    <button type="button" className="accent" onClick={()=>writeNote(reading.before?'after':'before')}>읽기 전후의 생각 쓰기</button>}
   <details className="loan-history" open={editing||undefined}>
    <summary>{editable?'이력 수정 · 과거 이력 추가':'회차별 기록'}</summary>
    <SessionHistory history={history} active={currentSession(book,entry)?.id} update={update} focus={focus} editable={editable}/>
   </details>
  </section>
 </NotebookSpread>
}
