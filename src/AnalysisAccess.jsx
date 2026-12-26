import {visible} from './literaryData.js'
import React from 'react'
import {hasAnalysis} from './analysisFlow.js'
import {ARCHIVE_SECTIONS} from './libraryArchive.js'

export function Usage({service}){
 if(!service?.enabled)return null
 const {usage,messages,refresh}=service
 return <details className="analysis-access">
  <summary>월별 AI 사용량{usage?' · '+usage.percent+'%':''}</summary>
  {usage&&<><p>{usage.month} UTC · 자동·최초 분석 {usage.analysis}회 · 재생성 {usage.regenerate}회</p>
   <p>입력 {usage.input.toLocaleString()} · 출력 {usage.output.toLocaleString()} 토큰</p>
   <p>서버 전체 예상 비용 ${usage.usd} / ${usage.limit}</p>
   {usage.percent>=80&&<strong role="status">{usage.percent>=100?'이번 달 한도에 도달했습니다.':'이번 달 한도의 80% 이상을 사용했습니다.'} 저장한 분석은 계속 열 수 있습니다.</strong>}</>}
  <button disabled={messages.usage?.busy} onClick={refresh}>사용량 확인</button>
  <p role="status">{messages.usage?.message}</p>
 </details>
}
export default function AnalysisAccess({service,book,entry,dirty,scope,page}){
 const saved=hasAnalysis(entry),status=service?.messages?.[book.id]
 const generations=(entry.generations||[]).filter(g=>visible({...g,scope:g.scope||'full'},scope,page))
 const revisions=scope!=='full'?[]:(entry.revisions||[]).filter(r=>r.changes?.length)
 return <section className="analysis-access">
  {service?.enabled&&<>
   <button disabled={dirty||status?.busy||!book.author?.trim()||scope==='reading'&&(!Number.isSafeInteger(+page)||+page<1||book.pages>0&&+page>book.pages)} onClick={()=>{
    if(!saved||confirm('분석을 다시 요청할까요? 사용량이 차감되며 원본과 직접 편집한 내용은 유지됩니다.'))service.run(book,entry,saved,scope,page)
   }}>{saved?'분석 다시 생성':'문학 분석 생성'}</button>
   <p role="status">{status?.message||(dirty?'작성 중인 문학 기록을 저장한 뒤 요청해 주세요.':!book.author?.trim()?'자동 분석에는 저자가 필요합니다.':'제목과 저자, 선택한 분석 범위만 사용합니다.')}</p>
  </>}
  {saved&&<p>생성된 분석은 초안입니다. 출처가 없는 내용과 해석은 직접 확인해 주세요.</p>}
  {(generations.length>0||revisions.length>0)&&<details>
   <summary>생성 원본과 수정 이력</summary>
   {generations.map((g,i)=><details key={g.id}><summary>{i+1}차 생성 · {g.at?.slice(0,10)}</summary>
    {g.sections.map(row=><p key={row.key}><b>{ARCHIVE_SECTIONS.find(([k])=>k===row.key)?.[1]}</b> {row.text}</p>)}</details>)}
   {revisions.map((r,i)=><details key={i}><summary>{r.at.slice(0,10)} · {r.changes.map(c=>c.label).join(', ')}</summary>
    {r.changes.map(c=><div key={c.key}><strong>{c.label}</strong><p>이전　{c.before||'없음'}</p><p>변경　{c.after||'비움'}</p></div>)}</details>)}
  </details>}
 </section>
}
