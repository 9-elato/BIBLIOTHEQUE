import React,{useEffect,useState} from 'react'
import {ARCHIVE_SECTIONS} from './libraryArchive.js'
import {emptyAnalysisSections,freeAnalysisPrompt,parseFreeAnalysis} from './bookAnalysis.js'
export default function BookAnalysisAssistant({book,entry,disabled,onApply}){
 const [spoilers,setSpoilers]=useState('none'),[raw,setRaw]=useState(''),[error,setError]=useState(''),[result,setResult]=useState(null),[selected,setSelected]=useState([])
 useEffect(()=>{setRaw('');setResult(null);setSelected([]);setError('')},[book.id,book.title,book.author])
 const eligible=emptyAnalysisSections(entry,spoilers),prompt=freeAnalysisPrompt(book,eligible,spoilers)
 function preview(){try{const value=parseFreeAnalysis(raw,book,eligible);setResult(value);setSelected(value.sections.map(s=>s.key));setError('')}catch(e){setResult(null);setError(e.message)}}
 return <details className="analysis-assistant"><summary>무료 ChatGPT 분석 가져오기</summary>
 <p className="help-text">ChatGPT에서 답변을 만든 뒤 여기에 붙여넣으면 빈 분석 칸에 나누어 넣습니다. 이 사이트는 유료 AI API를 호출하지 않습니다. ChatGPT 무료 이용에는 사용량 제한이 있습니다.</p>
 <label>스포일러 범위<select value={spoilers} disabled={disabled} onChange={e=>{setSpoilers(e.target.value);setResult(null)}}><option value="none">읽기 전 · 결말과 주요 사건 제외</option><option value="full">완독 후 · 결말과 주요 사건 포함</option></select></label>
 <a className="button" href={'https://chatgpt.com/?q='+encodeURIComponent(prompt)} target="_blank" rel="noopener noreferrer">ChatGPT에서 분석 시작 ↗</a>
 <details><summary>질문이 전달되지 않았다면</summary><label>이 질문을 복사해 ChatGPT에 보내세요<textarea readOnly value={prompt} rows={5}/></label></details>
 <label>ChatGPT의 JSON 답변 붙여넣기<textarea value={raw} maxLength={90000} rows={6} disabled={disabled} onChange={e=>{setRaw(e.target.value);setResult(null)}} placeholder="답변의 JSON 전체를 붙여넣으세요"/></label>
 <button type="button" disabled={disabled||!raw.trim()||!eligible.length} onClick={preview}>가져온 분석 검토</button>
 {!eligible.length&&<p>이 범위의 AI 분석 칸은 이미 채워져 있습니다.</p>}{error&&<p role="alert">{error}</p>}
 {result&&<section aria-label="AI 분석 검토"><h4>저장 전 검토</h4><p>{result.warning}</p>{result.sections.map(row=><article key={row.key}><label><input type="checkbox" checked={selected.includes(row.key)} onChange={e=>setSelected(v=>e.target.checked?[...v,row.key]:v.filter(k=>k!==row.key))}/>{ARCHIVE_SECTIONS.find(([k])=>k===row.key)?.[1]}</label><p className="read-text">{row.text}</p>{row.sources.map(s=><p key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title} ↗</a></p>)}</article>)}<button type="button" disabled={disabled||!selected.length} onClick={()=>{onApply(result,selected);setResult(null);setRaw('')}}>선택한 초안을 빈 분석 칸에 넣기</button><p className="help-text">초안 반영 후 ‘문학 기록 저장’을 눌러야 저장됩니다. 기존 AI 분석과 개인 기록은 덮어쓰지 않습니다.</p></section>}
 </details>
}
