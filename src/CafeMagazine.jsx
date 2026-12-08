import React,{useState} from 'react'
import {cafeMagazinePages,saveCafeMagazine} from './cafeMagazine.js'
import {importPoster,posterSource} from './cafePoster.js'
import './cafeMagazine.css'
export default function CafeMagazine({config,owner,onSave}){
 const [index,setIndex]=useState(0),[draft,setDraft]=useState(null),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 const pages=draft||cafeMagazinePages(config),current=Math.min(index,Math.max(0,pages.length-1)),page=pages[current]
 const change=(key,value)=>setDraft(list=>list.map((p,i)=>i===current?{...p,[key]:value}:p))
 const move=delta=>{const target=current+delta;if(target<0||target>=pages.length)return;setDraft(list=>{const next=[...list];[next[current],next[target]]=[next[target],next[current]];return next});setIndex(target)}
 return <section className="cafe-magazine" aria-label="BOOk 소식 파일철">
  <header><p className="eyebrow">BOOk · PAPER ARCHIVE</p><h3>책방 앞 소식 파일철</h3><p>기획 전시, 독서모임, 책 행사, 다음 상영작을 한 장씩 펼쳐보세요.</p></header>
  <nav aria-label="파일철 페이지"><button disabled={busy||current===0} onClick={()=>setIndex(current-1)}>← 이전</button><span aria-live="polite">{pages.length?current+1:0} / {pages.length}</span><button disabled={busy||current>=pages.length-1} onClick={()=>setIndex(current+1)}>다음 →</button></nav>
  {page?<article className="cafe-magazine-sheet"><div className="cafe-binder-rings" aria-hidden="true">{[0,1,2,3,4,5].map(i=><i key={i}/>)}</div><h4>{page.title}</h4>{posterSource(page.image)&&<img src={posterSource(page.image)} alt={page.title}/>}<p className="read-text">{page.note}</p></article>:<p>아직 끼워 둔 소식이 없습니다.</p>}
  {!draft&&pages.length>1&&<div className="cafe-magazine-index">{pages.map((p,i)=><button key={p.id} aria-pressed={i===current} onClick={()=>setIndex(i)}>{i+1}. {p.title}</button>)}</div>}
  {owner&&!draft&&<button onClick={()=>{setDraft(cafeMagazinePages(config).map(p=>({...p})));setMessage('')}}>파일철 편집 · 페이지 추가</button>}
  {owner&&draft&&<fieldset disabled={busy} className="cafe-magazine-editor"><legend>책방지기의 파일철 편집</legend>
   {page&&<>{page.id==='cafe-exhibition'&&<p>전시명과 일정은 기획 전시 편집에서 변경합니다. 포스터는 여기서도 교체할 수 있습니다.</p>}<label>제목<input disabled={page.id==='cafe-exhibition'} value={page.title} onChange={e=>change('title',e.target.value)}/></label><label>안내 글<textarea disabled={page.id==='cafe-exhibition'} rows={3} value={page.note} onChange={e=>change('note',e.target.value)}/></label><label>이미지 주소<input type="url" value={page.image.startsWith('data:')?'':page.image} placeholder={page.image.startsWith('data:')?'업로드한 이미지 사용 중':'https://…'} onChange={e=>change('image',e.target.value)}/></label><label>이미지 업로드<input type="file" accept="image/jpeg,image/png,image/webp" onChange={async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;setBusy(true);setMessage('');try{change('image',await importPoster(file))}catch(error){setMessage(error.message)}finally{setBusy(false)}}}/></label>
   <div className="choice-row"><button onClick={()=>change('image','')}>이미지 제거</button><button disabled={current===0} onClick={()=>move(-1)}>앞으로 옮기기</button><button disabled={current===pages.length-1} onClick={()=>move(1)}>뒤로 옮기기</button><button onClick={()=>{setDraft(list=>list.filter((_,i)=>i!==current));setIndex(Math.max(0,current-1))}}>페이지 제거</button></div></>}
   <button onClick={()=>{setDraft(list=>[...list,{id:crypto.randomUUID(),title:'새 소식',note:'',image:''}]);setIndex(pages.length)}}>＋ 새 페이지</button>
   <div className="choice-row"><button onClick={async()=>{setBusy(true);setMessage('');try{if(await onSave(saveCafeMagazine(config,draft))===false){setMessage('저장하지 못했습니다. 편집 내용은 유지됩니다.');return}setDraft(null);setMessage('파일철을 저장했습니다.')}catch(error){setMessage(error.message)}finally{setBusy(false)}}}>파일철 저장</button><button onClick={()=>{setDraft(null);setIndex(0);setMessage('')}}>취소</button></div>
  </fieldset>}
  <p role="status">{message}</p>
 </section>
}
