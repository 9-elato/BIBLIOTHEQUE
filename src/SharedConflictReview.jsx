import React,{useState} from 'react'
import {reconcileSharedRecords} from './sharedRecordConflict.js'
const show=value=>value===undefined?'삭제됨':typeof value==='string'?value:JSON.stringify(value,null,2)
const labels={books:'책',films:'영화',catalog:'기본 정보',notes:'개인 기록',literature:'문학 기록',sections:'분석',overview:'작품 개요',period:'시대 배경',setting:'공간 배경',events:'사건',themes:'주제',author:'저자',personal:'내 기록',ai:'AI 분석',sources:'출처',history:'독서 이력',characters:'인물',relations:'관계',title:'제목',quote:'인용문'}
const fieldTitle=(conflict,path)=>path.map((key,i)=>i===1?(conflict.mine.catalog?.[path[0]]||conflict.server.catalog?.[path[0]]||[]).find(r=>r.id===key)?.title||key:labels[key]||key).join(' · ')
export default function SharedConflictReview({conflict,onResolve,onCancel,busy}){
 const [choices,setChoices]=useState({}),result=reconcileSharedRecords(conflict.base,conflict.mine,conflict.server,choices)
 return <section className="shared-conflict" role="region" aria-label="다른 기기와 기록 비교"><h3>다른 기기에서 먼저 저장했습니다</h3><p>서로 다른 항목의 수정은 합쳤습니다. 같은 항목이 바뀐 경우 남길 내용을 선택하세요.</p>
 {result.conflicts.map(c=><fieldset key={c.key}><legend>{fieldTitle(conflict,c.path)}</legend><div className="analysis-columns">{[['mine','내 수정본'],['server','서버 수정본']].map(([key,label])=><label key={key}><input type="radio" name={c.key} checked={choices[c.key]===key} onChange={()=>setChoices(v=>({...v,[c.key]:key}))}/>{label}<pre>{show(c[key])}</pre></label>)}</div></fieldset>)}
 <div className="journal-actions"><button disabled={busy||!result.ready} onClick={()=>onResolve(result.value,conflict.revision,conflict.server)}>선택한 내용으로 서버에 저장</button><button disabled={busy} onClick={onCancel}>비교 닫기 · 내 수정본 유지</button></div></section>
}
