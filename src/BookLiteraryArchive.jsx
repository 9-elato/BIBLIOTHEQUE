import NotebookSpread from './NotebookSpread.jsx'
import GroupAnalysis from './GroupAnalysis.jsx'
import {groupView} from './workGroups.js'
import CastMap from './CastMap.jsx'
import PlaceEditor from './PlaceEditor.jsx'
import {fields,visible} from './literaryData.js'
import './literature.css'
import React,{useState} from 'react'
import {ARCHIVE_SECTIONS} from './libraryArchive.js'
import BookAnalysisAssistant from './BookAnalysisAssistant.jsx'
import AnalysisAccess from './AnalysisAccess.jsx'
import {analysisEdits} from './analysisFlow.js'
import {applyAnalysisDraft} from './bookAnalysis.js'
import {readingRange} from './literaryPlaces.js'
import {reconcileSharedRecords} from './sharedRecordConflict.js'
import LoanCard from './LoanCard.jsx'
import {completionError} from './completionDate.js'
import useEditorDraft from './useEditorDraft.js'
const safeLink=value=>{try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)?url.href:''}catch{return ''}}
export default function BookLiteraryArchive({book,entry={},onSave,editable,privateSession=false,onDraftChange,aiAccess,library=[],archive={},view='all',expanded,focus,writeNote}){
 const historyOnly=view==='history'
 const draft=useEditorDraft((historyOnly?'history:':'literary:')+book.id,()=>historyOnly
  ?{history:entry.history||[],base:entry.history||[]}
  :{meta:{},sections:{},characters:[],relations:[],history:[],...entry},{persist:!privateSession})
 const data=draft.pending?draft.value:historyOnly?{base:entry.history||[],history:entry.history||[]}:{meta:{},sections:{},characters:[],relations:[],history:[],...entry}
 const range=readingRange(book,entry)
 const [scope,setScope]=useState(focus?.scope==='full'?'full':range.scope)
 const [page,setPage]=useState(String(range.page||''))
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false)
 const volume=entry.volume
 // In a restricted view, show only earlier completed volumes in the combined reading.
 const group=React.useMemo(()=>historyOnly||!volume?null:
  groupView(archive,library,book.id,scope==='full'?Infinity:volume.no-1,scope==='full'),
  [archive,library,book.id,historyOnly,volume,scope])
 const volumeContext=group&&{...volume,prior:group.done.filter(m=>m.no<volume.no)}
 const [before,setBefore]=useState(null)
 const historyReview=historyOnly?reconcileSharedRecords(data.base,data.history,entry.history||[]):null
 const resolveHistory=source=>{
  const choices=Object.fromEntries(historyReview.conflicts.map(c=>[c.key,source]))
  const {value}=reconcileSharedRecords(data.base,data.history,entry.history||[],choices)
  change({history:value,base:entry.history||[]})
 }
 const change=next=>draft.set(v=>{setBefore(null);setMessage("");const value=typeof next==='function'?next(draft.pending?v:data):next;onDraftChange?.(value);return value})
 const update=patch=>change(v=>({...(historyOnly?data:v),...patch})),section=(key,patch)=>change(v=>({...v,sections:{...v.sections,[key]:{...v.sections?.[key],...patch}}}))
 const save=async()=>{setBusy(true);try{
 if(historyOnly){
  const invalid=data.history.map(h=>completionError(h.end,h.start)).find(Boolean)
  if(invalid){setMessage(invalid);return}
  const result=historyReview
  if(!result.ready){setMessage('같은 이력이 바뀌었습니다. 새 이력을 확인한 뒤 다시 저장해 주세요.');return}
  if(await onSave({history:result.value})===false){setMessage('저장하지 못했습니다. 작성한 내용을 유지합니다.');return}
  draft.reset({base:result.value,history:result.value});setMessage('독서 이력을 저장했습니다.');return
 }
 const changed=Object.keys(fields).filter(k=>data.meta?.[k]!==entry.meta?.[k])
 const revisions=[...(entry.revisions||[]),{at:new Date().toISOString(),changes:analysisEdits(entry.sections,data.sections),fields:changed.map(k=>fields[k]+' · '+(data.origins?.[k]?.by||'직접 기록')),sections:ARCHIVE_SECTIONS.filter(([k])=>JSON.stringify(data.sections?.[k])!==JSON.stringify(entry.sections?.[k])).map(([k,l])=>l+' · '+(data.sections[k]?.ai!==entry.sections?.[k]?.ai&&!data.sections[k]?.editedAt?'분석 가져오기':'직접 편집'))}].slice(-50)
 const record={...data,revisions}

 if(view==='analysis'){
  delete record.journal;delete record.history;delete record.generations;delete record.attemptedAnalysis
  for(const [k,v] of Object.entries(entry.sections||{})){
   if(v.aiGeneratedAt&&!record.sections?.[k]?.ai&&!record.sections?.[k]?.editedAt)record.sections={...record.sections,[k]:{...v,...record.sections?.[k],ai:v.ai}}
  }
  record.meta={...record.meta,status:book.status,completed:book.completed||''}
 }
 if(await onSave(record)!==false){setBefore(null);if(data.newSynthesis){const next={...data};delete next.newSynthesis;draft.reset(next)}else draft.clear();setMessage('문학 기록을 저장했습니다.')}else setMessage('저장하지 못했습니다. 작성한 내용을 유지합니다.')}catch(e){setMessage(e.message)}finally{setBusy(false)}}
 const history=data.history||[]
 return <section className="literary-archive"><div className="record-content">
 {!historyOnly&&<NotebookSpread initialPage={focus?.field==='places'?1:0} labels={['작품 읽기','인물과 장소']}>
 <div><div className="literary-meta"><label>스포일러 범위<select value={scope} onChange={e=>setScope(e.target.value)}>{Object.entries({none:'스포일러 없이',reading:'읽은 쪽까지',full:'결말 포함'}).map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></label>
 {scope==='reading'&&<label>읽은 쪽수<input type="number" min="1" max={+book.pages||undefined} value={page} onChange={e=>setPage(e.target.value)}/></label>}</div>
 <small>분석 범위를 바꿔도 독서 상태와 진도는 그대로예요.</small>
 {editable&&<AnalysisAccess scope={scope} page={page} book={book} entry={entry} service={aiAccess} dirty={draft.pending}/>}
 {editable&&<BookAnalysisAssistant key={scope+page} spoilers={scope} page={page} book={{...book,volumeContext}} entry={data} access={aiAccess} message={message} review={before&&<div className="lit-tabs"><button onClick={()=>change(before)}>방금 가져온 내용 취소</button><button className="accent" disabled={busy} onClick={save}>검토한 기록 저장</button></div>} disabled={busy} onApply={(result,selected)=>{change(v=>applyAnalysisDraft(v,result,selected));setBefore(data)}}/>}
 {group&&<GroupAnalysis group={group} volume={volume}/>}
 {scope==='full'&&data.newSynthesis&&<p>통합 해석 초안 · {data.newSynthesis.text}</p>}
 <details className="literary-section classification"><summary>문학 분류
  <small>{[data.meta?.country,data.meta?.language,data.meta?.movement].filter(Boolean).join(' · ')}</small>
 </summary><fieldset disabled={!editable||busy} aria-label="문학 분류"><div className="literary-meta">{Object.entries(fields).map(([key,label])=><label key={key}>{label}{data.origins?.[key]?.by==='AI'?' · 초안':''}<input value={data.meta?.[key]||''} onChange={e=>update({meta:{...data.meta,[key]:e.target.value},origins:{...data.origins,[key]:{by:"직접 기록",at:new Date().toISOString()}}})}/></label>)}</div></fieldset></details>
 {data.references?.length>0&&<details className="lit-sources"><summary>참고 자료 · {data.references.length}</summary>{data.references.map(s=><p key={s.url}><a href={safeLink(s.url)} target="_blank" rel="noreferrer">{s.title} ↗</a></p>)}</details>}
 {ARCHIVE_SECTIONS.map(([key,title])=><details key={key} className="literary-section" open={focus?.field===key||undefined} ref={node=>{if(node&&focus?.field===key&&!node.dataset.located){node.dataset.located='1';requestAnimationFrame(()=>node.scrollIntoView({block:'nearest'}))}}}><summary>{title}{data.sections?.[key]?.personal||data.sections?.[key]?.ai?' · 기록 있음':''}</summary><div className="analysis-columns"><label className="personal-analysis">내가 쓴 기록<textarea disabled={!editable||busy} rows={5} value={data.sections?.[key]?.personal||''} onChange={e=>section(key,{personal:e.target.value})}/></label>{visible(data.sections?.[key]?.scope?data.sections[key]:{scope:key==='events'&&data.sections?.events?.ai?'full':'none'},scope,page)?<div className="ai-analysis"><label>가져온 분석{data.sections?.[key]?.ai?(data.sections[key].aiReviewed?' · 검토 완료':' · 초안'):''}<textarea disabled={!editable||busy} rows={5} value={data.sections?.[key]?.ai||''} onChange={e=>section(key,{ai:e.target.value,aiReviewed:false,editedAt:new Date().toISOString()})}/></label>{data.sections?.[key]?.ai&&<label><input type="checkbox" disabled={!editable||busy} checked={!!data.sections[key].aiReviewed} onChange={e=>section(key,{aiReviewed:e.target.checked})}/>검토 완료</label>}<details className="lit-sources"><summary>출처와 메모</summary><label>검토 메모와 링크<textarea disabled={!editable||busy} rows={2} value={data.sections?.[key]?.sources||''} onChange={e=>section(key,{sources:e.target.value})}/></label>{(data.sections?.[key]?.sources||'').split(/\s+/).filter(safeLink).map((url,i)=><a key={i} href={safeLink(url)} target="_blank" rel="noopener noreferrer">출처 {i+1} ↗ </a>)}</details></div>:<p>읽은 범위를 넓히면 가져온 분석이 표시됩니다.</p>}</div></details>)}
 </div>
 <div>
 <CastMap expanded={expanded} key={scope+page} data={data} update={update} editable={editable&&!busy} scope={scope} page={page}/>
 <PlaceEditor places={data.places} update={update} editable={editable&&!busy} scope={scope} page={page} focus={focus}/>
 </div>
 </NotebookSpread>}
 {view!=='analysis'&&<LoanCard {...{book,entry,history,update,focus,editable,writeNote}}/>}
 {historyOnly&&!historyReview.ready&&<div className="reading-conflict">
  <strong>다른 곳에서도 같은 이력을 수정했습니다.</strong>
  {historyReview.conflicts.map(c=><p key={c.key}>새 기록 · {c.server&&typeof c.server==='object'?[c.server.status,c.server.start,c.server.end,c.server.notes].filter(Boolean).join(' · '):c.server??'삭제됨'}</p>)}
  <button onClick={()=>resolveHistory('server')}>새 기록 사용</button>
  <button onClick={()=>resolveHistory('mine')}>내가 쓴 내용 유지</button>
 </div>}
 {!historyOnly&&entry.revisions?.length>0&&<details><summary>최근 저장 이력</summary>{[...entry.revisions].reverse().map(r=><p key={r.at}>{new Date(r.at).toLocaleString('ko-KR')} · {[...r.fields,...r.sections].join(', ')||'기록 저장'}</p>)}</details>}
 </div>
 {editable&&(!historyOnly||draft.pending||message)&&<div className="record-submit"><span role="status">{historyOnly?message||draft.status:draft.status}</span><button className="accent" disabled={busy||historyOnly&&(!historyReview.ready||!draft.pending)} onClick={save}>{busy?'저장 중…':historyOnly?'독서 이력 저장':'문학 기록 저장'}</button></div>}
 </section>
}
