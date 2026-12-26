import React from 'react'
import NotebookSpread from './NotebookSpread.jsx'
import SessionHistory from './SessionHistory.jsx'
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
    {dates.map(([name,date])=>date?<div key={name}><dt>{name}</dt><dd><time dateTime={date}>{date.replaceAll('-','. ')}</time></dd></div>:null)}
    {!round?.end&&<div><dt>현재 상태</dt><dd>{statusLabel(round?.status||book.status)}</dd></div>}
   </dl>
   {reading.progress&&<p>책갈피　{String(reading.progress).replace(/^(\d+)$/,'$1쪽')}</p>}
   {round?.notes&&<p>{round.notes}</p>}
  </section>
  <section className="loan-notes">
   <h3>읽기 전</h3><p>{reading.before||'아직 남긴 생각이 없어요.'}</p>
   <h3>읽고 난 뒤</h3><p>{reading.after||'책을 덮고 남은 생각을 적어 보세요.'}</p>
   {reading.notes&&<><h3>감상</h3><p>{reading.notes}</p></>}
   {editable&&writeNote&&(!round||round.current)&&
    <button type="button" className="accent" onClick={()=>writeNote(reading.before?'after':'before')}>기록 쓰기</button>}
   <details className="loan-history" open={editing||undefined}>
    <summary>{editable?'이력 수정 · 과거 이력 추가':'회차별 기록'}</summary>
    <SessionHistory history={history} active={currentSession(book,entry)?.id} update={update} focus={focus} editable={editable}/>
   </details>
  </section>
 </NotebookSpread>
}
