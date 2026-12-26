import React,{useState} from 'react'
import {statusLabel} from './readingArchive.js'
import {ARCHIVE_SECTIONS} from './libraryArchive.js'
import {types} from './workGroups.js'
import CastMap from './CastMap.jsx'

const refs=ns=>ns.map(n=>n+'권').join(' · ')
export default function GroupAnalysis({group,volume}){
 const [open,setOpen]=useState(false)
 const {analysis:a,members,done,summaries}=group
 const names=new Map(a.characters.map(c=>[c.id,c.name]))
 const completed=new Set(done.map(m=>m.id))
 const prior=done.filter(m=>m.no<volume.no)
 const recurring=a.characters.filter(c=>c.volumes.length>1)
 const changes=a.relations.filter((r,i)=>a.relations.slice(0,i).some(p=>p.from===r.from&&p.to===r.to&&p.volumes[0]!==r.volumes[0]))
 const shared=a.symbols.filter(s=>s.volumes.length>1)
 return <section className="volume-panel">
 <small>{types[group.type]}　/　현재 {volume.no}권</small>
 <h4>{group.name}</h4>
 <div className="volume-list">{members.map(m=><span key={m.id} aria-current={m.no===volume.no}>{m.no}권 · {statusLabel(m.status)}{m.status==='완독'&&!completed.has(m.id)?' · 분석 대기':''}<br/>{m.title}</span>)}</div>
 {!members.some(m=>m.no===1)&&<p>1권은 아직 등록되지 않았습니다.</p>}
 {prior.length>0&&<p>이전 분석 연결됨 · {refs(prior.map(m=>m.no))}</p>}
 <button type="button" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'개별 권으로 돌아가기':group.type==='split'?'작품 통합 분석':'시리즈 연결과 통합 분석'}</button>
 {open&&<article>
 <p>현재 권은 결말 포함을 선택하면, 다른 권은 완독한 뒤에 저장한 분석을 볼 수 있어요. {done.length?refs(done.map(m=>m.no)):'아직 반영할 기록이 없습니다.'}</p>
 {summaries.map(s=><blockquote key={s.sources.at(-1).id}><b>통합 해석 · {refs(s.sources.map(x=>x.no))}</b><p>{s.text}</p></blockquote>)}
 {done.length>1&&<blockquote><b>권을 잇는 단서</b><p>재등장 {recurring.length}명 · 새 관계 기록 {changes.length}건 · 반복 상징 {shared.length}개</p>
 {changes.map(r=><p key={r.id}>{names.get(r.from)} → {names.get(r.to)}　{a.relations.filter(p=>p.from===r.from&&p.to===r.to&&p.volumes[0]<=r.volumes[0]).map(p=>refs(p.volumes)+' '+p.label).join(' → ')}</p>)}</blockquote>}
 {shared.length>0&&<p>반복되는 상징 · {shared.map(s=>s.text+' ('+refs(s.volumes)+')').join(', ')}</p>}
 {ARCHIVE_SECTIONS.map(([k,l])=>a.sections[k]?.length?<details key={k}><summary>{l}</summary>{a.sections[k].map((s,i)=><p key={i}><b>{refs(s.volumes)} · {s.origin}</b><br/>{s.text}</p>)}</details>:null)}
 {a.symbols.map(s=><p key={s.text}>상징 · {s.text}　{refs(s.volumes)}</p>)}
 {a.characters.length>0&&<><CastMap data={a} editable={false} scope="full"/>
 <details><summary>인물과 관계의 첫 등장</summary>{a.characters.map(c=><p key={c.id}>{c.name} · {refs(c.volumes)}　{c.volumes.length>1?'재등장':c.volumes[0]===volume.no?'이 권에서 첫 기록':'첫 기록'}</p>)}
 {a.relations.map(r=><p key={r.id}><b>{refs(r.volumes)}</b>　{names.get(r.from)} → {names.get(r.to)} · {r.label} {r.event}</p>)}</details></>}
 </article>}
 </section>
}
