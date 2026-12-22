import NotebookSpread from './NotebookSpread.jsx'
import GroupAnalysis from './GroupAnalysis.jsx'
import {groupView} from './workGroups.js'
import CastMap from './CastMap.jsx'
import {fields,levels,visible,located} from './literaryData.js'
import './literature.css'
import React,{useState} from 'react'
import {ARCHIVE_SECTIONS} from './libraryArchive.js'
import BookAnalysisAssistant from './BookAnalysisAssistant.jsx'
import AnalysisAccess from './AnalysisAccess.jsx'
import {analysisEdits} from './analysisFlow.js'
import {applyAnalysisDraft} from './bookAnalysis.js'
import {positionInBook} from './recordWorkflow.js'
import {reconcileSharedRecords} from './sharedRecordConflict.js'
import {currentSession,statusLabel} from './readingArchive.js'
import SessionHistory from './SessionHistory.jsx'
import useEditorDraft from './useEditorDraft.js'
const safeLink=value=>{try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)?url.href:''}catch{return ''}}
export default function BookLiteraryArchive({book,entry={},onSave,editable,privateSession=false,onDraftChange,aiAccess,library=[],archive={},view='all',expanded,focus}){
 const [reveal,setReveal]=useState(false)
 const previous=entry.history?.findLast(h=>h.status==='완독')
 const completed=book.status==='완독'||Boolean(reveal&&previous)
 if(!completed&&view==='analysis')return <div className="analysis-rest">
  {previous?<><h3>이전 완독 기록</h3><p>{previous.end}에 마친 회차의 분석에는 결말이 포함될 수 있습니다.</p><button onClick={()=>setReveal(true)}>이전 분석 열기</button></>:<><h3>완독 후 열리는 문학 연구실</h3>
  <p>{book.title} · {statusLabel(book.status)}{entry.journal?.progress?' · '+entry.journal.progress+'쪽':''}</p>
  <p>결말과 인물 관계는 완독한 뒤에 볼 수 있습니다. 지금은 ‘내 기록’에 질문이나 인상 깊은 문장을 남겨 두세요.</p></>}
 </div>
 return <>{reveal&&<button onClick={()=>setReveal(false)}>분석 다시 가리기</button>}
 <ArchiveEditor {...{book,entry,onSave,editable:editable&&!reveal,privateSession,onDraftChange,aiAccess,library,archive,view,expanded,focus,completed}}/></>
}
function ArchiveEditor({book,entry,onSave,editable,privateSession,onDraftChange,aiAccess,library,archive,view,expanded,focus,completed}){
 const historyOnly=view==='history'
 const draft=useEditorDraft((historyOnly?'history:':'literary:')+book.id,()=>historyOnly
  ?{history:entry.history||[],base:entry.history||[]}
  :{meta:{},sections:{},characters:[],relations:[],history:[],...entry},{persist:!privateSession})
 const data=draft.pending?draft.value:historyOnly?{base:entry.history||[],history:entry.history||[]}:{meta:{},sections:{},characters:[],relations:[],history:[],...entry}
 const volume=entry.volume,group=React.useMemo(()=>historyOnly?null:groupView(archive,library,book.id),[archive,library,book.id,historyOnly])
 const volumeContext=group&&{...volume,prior:group.done.filter(m=>m.no<volume.no)}
 const [scope,setScope]=useState(completed?'full':'none'),[page,setPage]=useState(()=>String(positionInBook(entry.journal?.progress,book.pages).page||'')),[message,setMessage]=useState(''),[busy,setBusy]=useState(false)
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
  if(data.history.some(h=>h.start&&h.end&&h.start>h.end)){setMessage('마친 날이 시작일보다 빠릅니다.');return}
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
 const placeChange=(p,k,v)=>update({places:data.places.map(x=>x.id===p.id?{...x,[k]:v,verified:k==='verified'?v:false}:x)})
 return <section className="literary-archive"><div className="record-content">
 {!historyOnly&&completed&&<NotebookSpread labels={['작품 읽기','인물과 장소']}>
 <div><div className="literary-meta"><label>스포일러 범위<select value={scope} onChange={e=>setScope(e.target.value)}>{Object.entries(levels).filter(([k])=>!volume||completed||k==='none'||k==='reading'&&book.status==='읽는 중').map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></label>{scope==='reading'&&<label>읽은 쪽수<input type="number" min="1" value={page} onChange={e=>setPage(e.target.value)}/></label>}</div>
 {editable&&<AnalysisAccess book={book} entry={entry} service={aiAccess} dirty={draft.pending}/>}
 {editable&&<BookAnalysisAssistant key={scope+page} spoilers={scope} page={page} book={{...book,volumeContext}} entry={data} access={aiAccess} message={message} review={before&&<div className="lit-tabs"><button onClick={()=>change(before)}>방금 가져온 내용 취소</button><button className="accent" disabled={busy} onClick={save}>검토한 기록 저장</button></div>} disabled={busy} onApply={(result,selected)=>{change(v=>applyAnalysisDraft(v,result,selected));setBefore(data)}}/>}
 {group&&<GroupAnalysis group={group} volume={volume}/>}
 {data.newSynthesis&&<p>통합 해석 초안 · {data.newSynthesis.text}</p>}
 <details className="literary-section classification"><summary>문학 분류
  <small>{[data.meta?.country,data.meta?.language,data.meta?.movement].filter(Boolean).join(' · ')}</small>
 </summary><fieldset disabled={!editable||busy} aria-label="문학 분류"><div className="literary-meta">{Object.entries(fields).map(([key,label])=><label key={key}>{label}{data.origins?.[key]?.by==='AI'?' · 초안':''}<input value={data.meta?.[key]||''} onChange={e=>update({meta:{...data.meta,[key]:e.target.value},origins:{...data.origins,[key]:{by:"직접 기록",at:new Date().toISOString()}}})}/></label>)}</div></fieldset></details>
 {data.references?.length>0&&<details className="lit-sources"><summary>참고 자료 · {data.references.length}</summary>{data.references.map(s=><p key={s.url}><a href={safeLink(s.url)} target="_blank" rel="noreferrer">{s.title} ↗</a></p>)}</details>}
 {ARCHIVE_SECTIONS.map(([key,title])=><details key={key} className="literary-section" open={focus?.field===key||undefined} ref={node=>{if(node&&focus?.field===key&&!node.dataset.located){node.dataset.located='1';requestAnimationFrame(()=>node.scrollIntoView({block:'nearest'}))}}}><summary>{title}{data.sections?.[key]?.personal||data.sections?.[key]?.ai?' · 기록 있음':''}</summary><div className="analysis-columns"><label className="personal-analysis">내가 쓴 기록<textarea disabled={!editable||busy} rows={5} value={data.sections?.[key]?.personal||''} onChange={e=>section(key,{personal:e.target.value})}/></label>{visible(data.sections?.[key]?.scope?data.sections[key]:{scope:key==='events'&&data.sections?.events?.ai?'full':'none'},scope,page)?<div className="ai-analysis"><label>가져온 분석{data.sections?.[key]?.ai?(data.sections[key].aiReviewed?' · 검토 완료':' · 초안'):''}<textarea disabled={!editable||busy} rows={5} value={data.sections?.[key]?.ai||''} onChange={e=>section(key,{ai:e.target.value,aiReviewed:false,editedAt:new Date().toISOString()})}/></label>{data.sections?.[key]?.ai&&<label><input type="checkbox" disabled={!editable||busy} checked={!!data.sections[key].aiReviewed} onChange={e=>section(key,{aiReviewed:e.target.checked})}/>검토 완료</label>}<details className="lit-sources"><summary>출처와 메모</summary><label>검토 메모와 링크<textarea disabled={!editable||busy} rows={2} value={data.sections?.[key]?.sources||''} onChange={e=>section(key,{sources:e.target.value})}/></label>{(data.sections?.[key]?.sources||'').split(/\s+/).filter(safeLink).map((url,i)=><a key={i} href={safeLink(url)} target="_blank" rel="noopener noreferrer">출처 {i+1} ↗ </a>)}</details></div>:<p>읽은 범위를 넓히면 가져온 분석이 표시됩니다.</p>}</div></details>)}
 </div>
 <div>
 <CastMap expanded={expanded} key={scope+page} data={data} update={update} editable={editable&&!busy} scope={scope} page={page}/>
 <details className="literary-section"><summary>문학 지도에 담을 장소</summary><p>근거가 있는 위도와 경도만 확인해 주세요. 확인 전 좌표는 점선으로 표시하며 상징적 공간은 목록에만 남습니다.</p>
 {(data.places||[]).filter(p=>visible(p,scope,page)).map(p=><fieldset key={p.id} disabled={!editable||busy}><legend>{p.name||'새 장소'}</legend><div className="literary-meta"><label>종류<select value={p.type} onChange={e=>placeChange(p,'type',e.target.value)}>{['배경','상징','작가 출생지','작가 국적'].map(t=><option key={t}>{t}</option>)}</select></label>
 {Object.entries({name:'장소',role:'작품 속 역할',people:'등장인물',url:'근거 링크',lat:'위도',lon:'경도'}).map(([k,l])=><label key={k}>{l}<input value={p[k]??''} onChange={e=>placeChange(p,k,e.target.value)}/></label>)}</div>
 {safeLink(p.url)&&<a href={safeLink(p.url)} target="_blank" rel="noreferrer">근거 확인 ↗</a>}<label><input type="checkbox" disabled={!located({...p,verified:true})} checked={!!p.verified} onChange={e=>placeChange(p,'verified',e.target.checked)}/>좌표 확인 완료</label><button onClick={()=>update({places:data.places.filter(x=>x.id!==p.id)})}>장소 삭제</button></fieldset>)}
 {editable&&<button onClick={()=>update({places:[...data.places||[],{id:crypto.randomUUID(),type:'배경',scope,page}]})}>장소 추가</button>}</details>
 </div>
 </NotebookSpread>}
 {view!=='analysis'&&<NotebookSpread initialPage={focus?.session?1:0} labels={['읽어 온 시간','독서 이력']}>
  <div className="history-overview">
   <h3>{book.title}</h3>
   <p>{[book.author,statusLabel(book.status)].filter(Boolean).join(' · ')}</p>
   <ol>{history.map((h,i)=><li key={h.id}><strong>{i+1}번째 읽기 · {statusLabel(h.status)}</strong>
    <div>{[h.start,h.end].filter(Boolean).join(' – ')||'날짜 미기록'}</div>
    {h.notes&&<p>{h.notes}</p>}{h.reading?.notes&&<p>{h.reading.notes}</p>}</li>)}</ol>
   {!history.length&&<p>첫 기록을 남기면 이곳에 읽은 날짜와 감상이 차곡차곡 쌓여요.</p>}
  </div>
 <SessionHistory history={history} active={currentSession(book,entry)?.id} update={update} focus={focus} editable={editable}/>
 </NotebookSpread>}
 {historyOnly&&!historyReview.ready&&<div className="reading-conflict">
  <strong>다른 곳에서도 같은 이력을 수정했습니다.</strong>
  {historyReview.conflicts.map(c=><p key={c.key}>새 기록 · {c.server&&typeof c.server==='object'?[c.server.status,c.server.start,c.server.end,c.server.notes].filter(Boolean).join(' · '):c.server??'삭제됨'}</p>)}
  <button onClick={()=>resolveHistory('server')}>새 기록 사용</button>
  <button onClick={()=>resolveHistory('mine')}>내가 쓴 내용 유지</button>
 </div>}
 {entry.revisions?.length>0&&<details><summary>최근 저장 이력</summary>{[...entry.revisions].reverse().map(r=><p key={r.at}>{new Date(r.at).toLocaleString('ko-KR')} · {[...r.fields,...r.sections].join(', ')||'기록 저장'}</p>)}</details>}
 </div>
 {editable&&<div className="record-submit"><span role="status">{historyOnly?message||draft.status:draft.status}</span><button className="accent" disabled={busy||historyOnly&&(!historyReview.ready||!draft.pending)} onClick={save}>{busy?'저장 중…':historyOnly?'독서 이력 저장':'문학 기록 저장'}</button></div>}
 </section>
}
