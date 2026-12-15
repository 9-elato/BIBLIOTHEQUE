import React,{useEffect,useState} from 'react'
import {fields} from './literaryData.js'
import {ARCHIVE_SECTIONS} from './libraryArchive.js'
import {emptyAnalysisSections,freeAnalysisPrompt,parseFreeAnalysis} from './bookAnalysis.js'
export default function BookAnalysisAssistant({book,entry,disabled,onApply,spoilers="none",page=""}){
 const [raw,setRaw]=useState(''),[error,setError]=useState(''),[result,setResult]=useState(null),[selected,setSelected]=useState([]),[notice,setNotice]=useState('')
 useEffect(()=>{setRaw('');setResult(null);setSelected([]);setError('');setNotice('')},[book.id,book.title,book.author])
 const eligible=emptyAnalysisSections(entry,spoilers),prompt=freeAnalysisPrompt(book,eligible,spoilers,page,entry),ready=spoilers!=='reading'||Number(page)>0
 function preview(input=raw,auto=false){
  setNotice('')
  try{
   const value=parseFreeAnalysis(input,book,eligible,spoilers,page)
   const keys=value.sections.map(s=>s.key)
   if(Object.keys(value.meta).length||value.characters.length||value.relations.length||value.places.length)keys.push('extras')
   if(value.newSynthesis)keys.push('synthesis')
   setError('')
   if(auto){onApply(value,keys);setRaw('');setResult(null);setNotice((Object.keys(value.meta).length?'분류와 분석을 가져왔습니다.':'답변에 문학 분류가 없습니다. 새 질문으로 빠진 분류를 보완할 수 있습니다.')+' 내용을 확인한 뒤 저장하세요.');return}
   setResult(value);setSelected(keys)
  }catch(e){setResult(null);setError(e.message)}
 }
 return <details className="analysis-assistant"><summary>문학 분석 도우미</summary>
 <p className="help-text">새 창의 답변 전체를 한 번 붙여넣으면 빈칸에 나뉘어 담깁니다. 직접 쓴 내용은 그대로 남습니다.</p>
 {!ready?<p>위에서 읽은 쪽수를 입력하세요.</p>:<a className="button" href={'https://chatgpt.com/?q='+encodeURIComponent(prompt)} target="_blank" rel="noopener noreferrer">문학 분석 시작 ↗</a>}
 <details><summary>질문이 전달되지 않았다면</summary><label>이 질문을 복사해 분석 창에 보내세요<textarea readOnly value={prompt} rows={5}/></label></details>
 {navigator.clipboard?.readText&&<button type="button" disabled={disabled||!ready} onClick={async()=>{try{const input=await navigator.clipboard.readText();preview(input,true)}catch{setError('아래 칸에 답변을 직접 붙여넣으세요.')}}}>복사한 답변으로 빈칸 채우기</button>}
 <label>분석 결과 붙여넣기<textarea value={raw} maxLength={90000} rows={6} disabled={disabled||!ready} onPaste={e=>{const input=e.clipboardData.getData("text/plain");if(input){e.preventDefault();setRaw(input);preview(input,true)}}} onChange={e=>{setRaw(e.target.value);setResult(null)}} placeholder="분석 창에서 받은 결과 전체를 붙여넣으세요"/></label>
 <button type="button" disabled={disabled||!raw.trim()||!ready} onClick={()=>preview()}>내용 살펴보기</button>
 {!eligible.length&&<p>본문이 채워져 있어 분류와 인물·장소만 보완합니다.</p>}{error&&<p role="alert">{error}</p>}
 {result&&<section aria-label="AI 분석 검토"><h4>저장 전 검토</h4><p>{result.warning}</p>{(Object.keys(result.meta).length>0||result.characters.length+result.relations.length+result.places.length>0)&&<label><input type="checkbox" checked={selected.includes("extras")} onChange={e=>setSelected(v=>e.target.checked?[...v,"extras"]:v.filter(k=>k!=="extras"))}/>분류와 인물·장소 · {Object.entries(result.meta).map(([k,v])=>fields[k]+" "+v).join(" · ")} / 인물 {result.characters.length}명 · 관계 {result.relations.length}개 · 장소 {result.places.length}곳</label>}{result.newSynthesis&&<label><input type="checkbox" checked={selected.includes('synthesis')} onChange={e=>setSelected(v=>e.target.checked?[...v,'synthesis']:v.filter(k=>k!=='synthesis'))}/>통합 해석 · {result.newSynthesis.text}</label>}{result.sections.map(row=><article key={row.key}><label><input type="checkbox" checked={selected.includes(row.key)} onChange={e=>setSelected(v=>e.target.checked?[...v,row.key]:v.filter(k=>k!==row.key))}/>{ARCHIVE_SECTIONS.find(([k])=>k===row.key)?.[1]}</label><p className="read-text">{row.text}</p>{row.sources.map(s=><p key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title} ↗</a></p>)}</article>)}<button type="button" disabled={disabled||!selected.length} onClick={()=>{onApply(result,selected);setResult(null);setRaw('');setNotice('선택한 내용을 기록에 담았습니다. 아래 저장 버튼을 눌러 마무리하세요.')}}>선택한 내용을 기록에 담기</button><p className="help-text">내용을 담은 뒤 아래 저장 버튼을 눌러 마무리하세요. 기존 분석과 개인 기록은 그대로 보관합니다.</p></section>}
 {notice&&<p role="status" className="help-text">{notice}</p>}
 </details>
}
