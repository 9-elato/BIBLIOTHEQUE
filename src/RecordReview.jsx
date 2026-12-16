import React,{useState,useSyncExternalStore} from 'react'
import {currentReview,subscribeReview,recordNames} from './recordReview.js'

function display(value){
 if(value===undefined||value===null)return '삭제됨'
 if(typeof value==='string'&&value.startsWith('data:image/'))return <img src={value} alt="첨부 이미지" width="100"/>
 if(typeof value==='string')return value||'빈칸'
 return JSON.stringify(value,(k,v)=>typeof v==='string'&&v.startsWith('data:image/')?'[이미지]':v,2)
}
const names={title:'제목',text:'내용',notes:'감상',quote:'인용문',status:'상태',progress:'읽은 쪽',rating:'별점',question:'질문',after:'여운',completed:'완독일',date:'날짜',start:'읽기 시작',end:'마친 날',poster:'포스터'}
function RecordChoices({review,sync}){
 const [choices,setChoices]=useState({}),[busy,setBusy]=useState(false)
 return <div className="record-comparison">
  <h3>두 기기의 수정본 비교</h3>
  <p>같은 항목에서 남길 내용을 고르세요. 다른 항목의 변경은 함께 저장됩니다.</p>
  {review.conflicts.map((c,i)=><fieldset key={c.key}>
   <legend>{i+1}. {[recordNames[c.path[0]],names[c.path.at(-1)]].filter(v=>typeof v==='string').join(' · ')}</legend>
   {['mine','server'].map(value=><label key={value}>
    <span><input type="radio" name={c.key} checked={choices[c.key]===value} onChange={()=>setChoices(old=>({...old,[c.key]:value}))}/> {value==='mine'?'이 기기':'서버'}</span>
    <pre>{display(c[value])}</pre>
   </label>)}
  </fieldset>)}
  <button type="button" disabled={busy||!review.conflicts.every(c=>choices[c.key])} onClick={async()=>{
   setBusy(true)
   try{review.resolve(choices);await sync()}finally{setBusy(false)}
  }}>선택한 기록으로 동기화</button>
 </div>
}
export default function RecordReview({sync}){
 const review=useSyncExternalStore(subscribeReview,currentReview)
 return review?<RecordChoices key={review.id} review={review} sync={sync}/>:null
}
