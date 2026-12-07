import React,{useEffect,useRef,useState} from 'react'
import {db as defaultDb} from './backend.js'
import {ARCHIVE_SECTIONS} from './libraryArchive.js'
import {emptyAnalysisSections,requestBookAnalysis} from './bookAnalysis.js'
export default function BookAnalysisAssistant({book,entry,access,disabled,onApply}){
 const [spoilers,setSpoilers]=useState('none'),[busy,setBusy]=useState(false),[error,setError]=useState(''),[result,setResult]=useState(null),[selected,setSelected]=useState([]),controller=useRef(null)
 useEffect(()=>()=>controller.current?.abort(),[])
 const eligible=emptyAnalysisSections(entry,spoilers)
 async function generate(){
  if(busy)return
  const abort=new AbortController();controller.current=abort;setBusy(true);setError('');setResult(null)
  try{const value=await requestBookAnalysis(access?.db||defaultDb,book,eligible,spoilers,access,abort.signal);if(abort.signal.aborted)return;setResult(value);setSelected(value.sections.map(s=>s.key))}
  catch(e){if(!abort.signal.aborted)setError(e.message)}finally{if(!abort.signal.aborted)setBusy(false)}
 }
 return <details className="analysis-assistant"><summary>AI로 빈 분석 항목 채우기</summary><p className="help-text">제목·저자·분석 범위만 서버와 OpenAI에 보냅니다. 개인 감상·인용문·암호는 OpenAI에 보내지 않습니다. 검색 출처가 있는 초안을 검토한 뒤 저장하세요.</p>
 <label>스포일러 범위<select value={spoilers} disabled={busy||disabled} onChange={e=>{setSpoilers(e.target.value);setResult(null)}}><option value="none">읽기 전 · 결말과 주요 사건 제외</option><option value="full">완독 후 · 결말과 주요 사건 포함</option></select></label>
 <p className="help-text">기존 AI 분석과 개인 기록은 덮어쓰지 않습니다. 계정·공유 공간별 하루 5회, 사이트 전체 20회까지 요청할 수 있습니다. 출처와 스포일러는 직접 확인해 주세요.</p>
 <button type="button" disabled={disabled||busy||!eligible.length} onClick={generate}>{busy?'출처를 찾아 분석 중…':'빈 항목 분석 요청'}</button>{!eligible.length&&<p>이 범위의 AI 분석 칸은 이미 채워져 있습니다.</p>}
 {error&&<p role="alert">{error}</p>}
 {result&&<section aria-label="AI 분석 검토"><h4>저장 전 검토</h4>{result.warning&&<p>{result.warning}</p>}{result.sections.map(row=><article key={row.key}><label><input type="checkbox" checked={selected.includes(row.key)} onChange={e=>setSelected(v=>e.target.checked?[...v,row.key]:v.filter(k=>k!==row.key))}/>{ARCHIVE_SECTIONS.find(([k])=>k===row.key)?.[1]}</label><p className="read-text">{row.text}</p>{row.sources.map(s=><p key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title} ↗</a></p>)}</article>)}<button type="button" disabled={disabled||!selected.length} onClick={()=>{onApply(result,selected);setResult(null)}}>선택한 초안을 빈 분석 칸에 넣기</button><p className="help-text">초안 반영 후 ‘문학 기록 저장’을 눌러야 기록에 저장됩니다.</p></section>}
 </details>
}
