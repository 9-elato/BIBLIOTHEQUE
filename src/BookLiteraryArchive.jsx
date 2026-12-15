import GroupAnalysis from './GroupAnalysis.jsx'
import {groupView} from './workGroups.js'
import CastMap from './CastMap.jsx'
import {fields,levels,visible,located} from './literaryData.js'
import './literature.css'
import React,{useState} from 'react'
import {ARCHIVE_SECTIONS} from './libraryArchive.js'
import BookAnalysisAssistant from './BookAnalysisAssistant.jsx'
import {applyAnalysisDraft} from './bookAnalysis.js'
import {RecordSaveStatus} from './AccountSync.jsx'
import {STATUSES} from './data.js'
import useEditorDraft from './useEditorDraft.js'
const safeLink=value=>{try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)?url.href:''}catch{return ''}}
export default function BookLiteraryArchive({book,entry={},onSave,editable,privateSession=false,onDraftChange,aiAccess,library=[],archive={},view='all'}){
 const draft=useEditorDraft('literary:'+book.id,()=>({meta:{},sections:{},characters:[],relations:[],history:[],...entry}),{persist:!privateSession}),data=draft.value
 const volume=entry.volume,group=React.useMemo(()=>groupView(archive,library,book.id),[archive,library,book.id])
 const volumeContext=group&&{...volume,prior:group.done.filter(m=>m.no<volume.no)}
 const [scope,setScope]=useState(volume&&book.status==='완독'?'full':'none'),[page,setPage]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false)
 const [before,setBefore]=useState(null)
 const change=next=>draft.set(v=>{setBefore(null);setMessage("");const value=typeof next==='function'?next(v):next;onDraftChange?.(value);return value})
 const update=patch=>change(v=>({...v,...patch})),section=(key,patch)=>change(v=>({...v,sections:{...v.sections,[key]:{...v.sections?.[key],...patch}}}))
 const save=async()=>{setBusy(true);try{
 const changed=Object.keys(fields).filter(k=>data.meta?.[k]!==entry.meta?.[k])
 const revisions=[...(entry.revisions||[]),{at:new Date().toISOString(),fields:changed.map(k=>fields[k]+' · '+(data.origins?.[k]?.by||'직접 기록')),sections:ARCHIVE_SECTIONS.filter(([k])=>JSON.stringify(data.sections?.[k])!==JSON.stringify(entry.sections?.[k])).map(([k,l])=>l+' · '+(data.sections[k]?.ai!==entry.sections?.[k]?.ai&&!data.sections[k]?.editedAt?'분석 가져오기':'직접 편집'))}].slice(-50)
 if(await onSave({...data,revisions})!==false){setBefore(null);if(data.newSynthesis){const next={...data};delete next.newSynthesis;draft.reset(next)}else draft.clear();setMessage('문학 기록을 저장했습니다.')}else setMessage('저장하지 못했습니다. 작성한 내용을 유지합니다.')}catch(e){setMessage(e.message)}finally{setBusy(false)}}
 const history=data.history||[]
 const placeChange=(p,k,v)=>update({places:data.places.map(x=>x.id===p.id?{...x,[k]:v,verified:k==='verified'?v:false}:x)})
 return <section className="literary-archive"><div hidden={['history','record'].includes(view)}><h3>문학 분석 아카이브</h3><p>필요한 항목부터 채워도 됩니다. 개인 기록과 가져온 AI 분석은 구분해 보관합니다.</p>
 {group&&<GroupAnalysis group={group} volume={volume}/>}
 {data.newSynthesis&&<p>통합 해석 초안 · {data.newSynthesis.text}</p>}
 <div className="literary-meta"><label>스포일러 범위<select value={scope} onChange={e=>setScope(e.target.value)}>{Object.entries(levels).filter(([k])=>!volume||book.status==='완독'||k==='none'||k==='reading'&&book.status==='읽는 중').map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></label>{scope==='reading'&&<label>읽은 쪽수<input type="number" min="1" value={page} onChange={e=>setPage(e.target.value)}/></label>}</div>
 {editable&&<BookAnalysisAssistant key={scope+page} spoilers={scope} page={page} book={{...book,volumeContext}} entry={data} access={aiAccess} disabled={busy} onApply={(result,selected)=>{change(v=>applyAnalysisDraft(v,result,selected));setBefore(data)}}/>}
 {before&&<div className="lit-tabs"><button onClick={()=>change(before)}>방금 가져온 내용 취소</button><button className="accent" disabled={busy} onClick={save}>검토한 기록 저장</button></div>}
 <fieldset disabled={!editable||busy}><legend>문학 분류</legend><div className="literary-meta">{Object.entries(fields).map(([key,label])=><label key={key}>{label}{data.origins?.[key]?.by==='AI'?' · 초안':''}<input value={data.meta?.[key]||''} onChange={e=>update({meta:{...data.meta,[key]:e.target.value},origins:{...data.origins,[key]:{by:"직접 기록",at:new Date().toISOString()}}})}/></label>)}</div></fieldset>
 {data.references?.map(s=><p key={s.url}><a href={safeLink(s.url)} target="_blank" rel="noreferrer">{s.title} ↗</a></p>)}
 {ARCHIVE_SECTIONS.map(([key,title])=><details key={key} className="literary-section"><summary>{title}{data.sections?.[key]?.personal||data.sections?.[key]?.ai?' · 기록 있음':''}</summary><div className="analysis-columns"><label className="personal-analysis">내가 쓴 기록<textarea disabled={!editable||busy} rows={5} value={data.sections?.[key]?.personal||''} onChange={e=>section(key,{personal:e.target.value})}/></label>{visible(data.sections?.[key]?.scope?data.sections[key]:{scope:key==='events'&&data.sections?.events?.ai?'full':'none'},scope,page)?<div className="ai-analysis"><label>가져온 AI 분석 · {data.sections?.[key]?.aiReviewed?"검토 완료":"검토 필요"}<textarea disabled={!editable||busy} rows={5} value={data.sections?.[key]?.ai||''} onChange={e=>section(key,{ai:e.target.value,aiReviewed:false,editedAt:new Date().toISOString()})}/></label>{data.sections?.[key]?.ai&&<label><input type="checkbox" disabled={!editable||busy} checked={!!data.sections[key].aiReviewed} onChange={e=>section(key,{aiReviewed:e.target.checked})}/>내용과 출처 확인</label>}<label>출처 링크·검토 메모<textarea disabled={!editable||busy} rows={2} value={data.sections?.[key]?.sources||''} onChange={e=>section(key,{sources:e.target.value})}/></label>{(data.sections?.[key]?.sources||'').split(/\s+/).filter(safeLink).map((url,i)=><a key={i} href={safeLink(url)} target="_blank" rel="noopener noreferrer">출처 {i+1} ↗ </a>)}</div>:<p>읽은 범위를 넓히면 가져온 분석이 표시됩니다.</p>}</div></details>)}
 <CastMap key={scope+page} data={data} update={update} editable={editable&&!busy} scope={scope} page={page}/>
 <details className="literary-section"><summary>문학 지도에 담을 장소</summary><p>근거가 있는 위도와 경도만 확인해 주세요. 확인 전 좌표는 점선으로 표시하며 상징적 공간은 목록에만 남습니다.</p>
 {(data.places||[]).filter(p=>visible(p,scope,page)).map(p=><fieldset key={p.id} disabled={!editable||busy}><legend>{p.name||'새 장소'}</legend><div className="literary-meta"><label>종류<select value={p.type} onChange={e=>placeChange(p,'type',e.target.value)}>{['배경','상징','작가 출생지','작가 국적'].map(t=><option key={t}>{t}</option>)}</select></label>
 {Object.entries({name:'장소',role:'작품 속 역할',people:'등장인물',url:'근거 링크',lat:'위도',lon:'경도'}).map(([k,l])=><label key={k}>{l}<input value={p[k]??''} onChange={e=>placeChange(p,k,e.target.value)}/></label>)}</div>
 {safeLink(p.url)&&<a href={safeLink(p.url)} target="_blank" rel="noreferrer">근거 확인 ↗</a>}<label><input type="checkbox" disabled={!located({...p,verified:true})} checked={!!p.verified} onChange={e=>placeChange(p,'verified',e.target.checked)}/>좌표 확인 완료</label><button onClick={()=>update({places:data.places.filter(x=>x.id!==p.id)})}>장소 삭제</button></fieldset>)}
 {editable&&<button onClick={()=>update({places:[...data.places||[],{id:crypto.randomUUID(),type:'배경',scope,page}]})}>장소 추가</button>}</details>
 </div>{view==='record'&&<fieldset disabled={!editable}><legend>나의 독서 노트</legend>{Object.entries({progress:'읽은 쪽',question:'읽으며 떠오른 질문',after:'책을 덮은 뒤의 생각'}).map(([k,l])=><label key={k}>{l}<textarea rows={k==='progress'?1:3} value={data.journal?.[k]||''} onChange={e=>update({journal:{...data.journal,[k]:e.target.value}})}/></label>)}</fieldset>}
 <div hidden={view==='analysis'}><details className="literary-section" open={view==='history'||view==='record'}><summary>독서·재독 이력 · {history.length}회</summary><p className="help-text">작품 정보에서 독서 상태를 바꾸면 이력도 이어집니다. 재독은 새 이력으로 보관하며, 지난 이력을 편집해도 현재 상태는 바뀌지 않습니다.</p>{history.map((h,i)=><fieldset key={h.id} disabled={!editable}><legend>{i+1}번째 읽기</legend>{[['start','읽기 시작'],['end','마친 날']].map(([k,label])=><label key={k}>{label}<input type="date" value={h[k]||''} onChange={e=>update({history:history.map(v=>v.id===h.id?{...v,[k]:e.target.value}:v)})}/></label>)}<label>상태<select value={h.status} onChange={e=>update({history:history.map(v=>v.id===h.id?{...v,status:e.target.value}:v)})}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label><label>이번 읽기의 기록<textarea value={h.notes||''} onChange={e=>update({history:history.map(v=>v.id===h.id?{...v,notes:e.target.value}:v)})}/></label><button onClick={()=>{if(confirm('이 독서 이력을 삭제할까요?'))update({history:history.filter(v=>v.id!==h.id)})}}>이력 삭제</button></fieldset>)}{editable&&<button onClick={()=>update({history:[...history,{id:crypto.randomUUID(),start:new Date().toLocaleDateString('sv-SE'),end:'',status:book.status||'읽는 중',notes:''}]})}>새 독서·재독 이력 추가</button>}</details></div>
 {entry.revisions?.length>0&&<details><summary>최근 저장 이력</summary>{[...entry.revisions].reverse().map(r=><p key={r.at}>{new Date(r.at).toLocaleString('ko-KR')} · {[...r.fields,...r.sections].join(', ')||'기록 저장'}</p>)}</details>}
 {editable&&<button className="accent" disabled={busy} onClick={save}>{busy?'저장 중…':'문학 기록 저장'}</button>}<p role="status">{message||draft.status}</p>{editable&&!privateSession&&<RecordSaveStatus/>}
 </section>
}
