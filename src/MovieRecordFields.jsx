import React,{useEffect,useRef,useState} from 'react'
import {importPoster,posterSource} from './cafePoster.js'
import {MOVIE_FORMATS} from './movieDetails.js'
export function MoviePoster({src,title}){
 const [failed,setFailed]=useState(false)
 useEffect(()=>setFailed(false),[src])
 const source=posterSource(src||'')
 if(!source)return null
 return failed?<p role="status">포스터를 불러오지 못했습니다. 이미지 주소를 확인하거나 파일로 올려주세요.</p>:<img className="journal-poster" src={source} alt={`${title||'영화'} 포스터`} loading="lazy" onError={()=>setFailed(true)}/>
}
export default function MovieRecordFields({draft,onChange,onBusy,disabled=false}){
 const [message,setMessage]=useState(''),ticket=useRef(0),record=draft.id||''
 useEffect(()=>()=>{ticket.current++},[record])
 const field=(key,value)=>onChange({[key]:value})
 const format=draft.format||'free'
 return <>
 <label>기록 형식<select value={format} disabled={disabled} onChange={e=>field('format',e.target.value)}>{MOVIE_FORMATS.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
 <label>한 줄 감상<input maxLength={200} value={draft.summary||''} onChange={e=>field('summary',e.target.value)} placeholder="이 영화를 한 문장으로 기억한다면"/></label>
 <div className="movie-detail-grid"><label>남은 감정<input value={draft.mood||''} onChange={e=>field('mood',e.target.value)} placeholder="여운, 설렘, 먹먹함…"/></label><label>키워드<input value={draft.tags||''} onChange={e=>field('tags',e.target.value)} placeholder="성장, 여행, 우정…"/></label></div>
 <details open={format==='scene'||undefined}><summary>기억할 장면과 대사</summary><label>장면<textarea rows={3} value={draft.scene||''} onChange={e=>field('scene',e.target.value)}/></label><label>대사<textarea rows={2} value={draft.quote||''} onChange={e=>field('quote',e.target.value)}/></label></details>
 <details open={format==='questions'||undefined}><summary>나에게 남긴 질문</summary><label>영화를 보고 떠오른 질문<textarea rows={3} value={draft.question||''} onChange={e=>field('question',e.target.value)}/></label><label>다시 볼 때 살펴보고 싶은 것<textarea rows={2} value={draft.revisit||''} onChange={e=>field('revisit',e.target.value)}/></label></details>
 <fieldset disabled={disabled} className="movie-poster-fields"><legend>포스터 이미지</legend><label>이미지 주소<input type="url" value={draft.poster?.startsWith('data:')?'':draft.poster||''} placeholder="https://…" onChange={e=>{ticket.current++;field('poster',e.target.value);setMessage('')}}/></label>
 <label>파일 선택<input type="file" accept="image/jpeg,image/png,image/webp" onChange={async e=>{
  const file=e.target.files?.[0];e.target.value='';if(!file)return
  const current=++ticket.current;onBusy?.(true);setMessage('포스터를 준비하고 있습니다…')
  try{const poster=await importPoster(file,{maxEdge:720,quality:.76});if(current!==ticket.current)return;if(poster.length>260000)throw Error('이미지가 복잡해 저장 용량이 큽니다. 더 작은 이미지를 선택해주세요.');field('poster',poster);setMessage('포스터를 추가했습니다. 기록을 저장해주세요.')}
  catch(error){if(current===ticket.current)setMessage(error.message)}finally{onBusy?.(false)}
 }}/></label><small>JPG·PNG·WebP, 10MB 이하. 업로드한 포스터는 크기를 줄여 기록에 저장합니다.</small>
 <MoviePoster src={draft.poster} title={draft.title}/>{draft.poster&&<button type="button" onClick={()=>{ticket.current++;field('poster','');setMessage('')}}>포스터 제거</button>}
 </fieldset>{message&&<p role="status">{message}</p>}
 </>
}
export function MovieDetailsView({record}){
 return <div className="movie-details"><MoviePoster src={record.poster} title={record.title}/>{record.summary&&<p><strong>{record.summary}</strong></p>}{(record.mood||record.tags)&&<p>{[record.mood,record.tags].filter(Boolean).join(' · ')}</p>}{[['scene','기억할 장면'],['quote','기억할 대사'],['question','남긴 질문'],['revisit','다시 볼 때']].map(([key,label])=>record[key]&&<div key={key}><h4>{label}</h4><p className="read-text">{record[key]}</p></div>)}</div>
}
