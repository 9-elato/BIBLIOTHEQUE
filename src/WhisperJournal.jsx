import React,{useEffect,useRef,useState} from 'react'
import {SheetHandle} from './mobile/SheetHandle.jsx'
import {canes} from './whisperGarden.js'
import {gardenKey,openGarden} from './gardenJournal.js'
import './whisperJournal.css'

// This component is mounted only during one visit beyond the wooden gate.
export default function WhisperJournal({owner,box,station,close}){
 const [journal,setJournal]=useState(null)
 useEffect(()=>{
  const invalidate=e=>{if(!e.key||e.key===gardenKey(owner))setJournal(null)}
  window.addEventListener('storage',invalidate)
  window.addEventListener('pagehide',invalidate)
  return ()=>{window.removeEventListener('storage',invalidate);window.removeEventListener('pagehide',invalidate)}
 },[owner])
 if(!station)return null
 return <Entry key={station} {...{owner,box,station,close,journal,setJournal}}/>
}
function Entry({owner,box,station,close,journal,setJournal}){
 const basin=station==='basin',title=basin?'기억의 그릇':canes.find(c=>c.id===station)?.name
 const [busy,setBusy]=useState(false),[error,warn]=useState(''),[phrase,setPhrase]=useState(''),[repeat,confirm]=useState('')
 const [draft,write]=useState(''),[reading,read]=useState(null),[removing,ask]=useState(false)
 let fresh=false
 if(!journal)try{fresh=localStorage.getItem(gardenKey(owner))===null}catch{/* storage may be blocked */}
 const dialog=useRef(),alive=useRef(true)
 useEffect(()=>{
  alive.current=true
  const previous=document.activeElement
  dialog.current?.focus()
  return ()=>{alive.current=false;previous?.focus?.()}
 },[])
 async function unlock(e){
  e?.preventDefault()
  if(busy)return
  if(!box&&fresh&&phrase!==repeat){warn('두 문구가 일치하지 않습니다.');return}
  setBusy(true);warn('')
  try{
   const book=await openGarden(owner,box,phrase)
   if(alive.current){setJournal(book);setPhrase('');confirm('');read(null);ask(false)}
  }catch{warn(fresh?'보관함을 만들지 못했습니다. 브라우저 저장 공간을 확인해 주세요.':'기록을 열지 못했습니다. 잠금 문구와 접속한 계정을 확인해 주세요.')}
  finally{setBusy(false)}
 }
 useEffect(()=>{
  if(!journal){
   read(null);ask(false)
   if(box)unlock()
  }
 },[box,journal])
 async function save(e){
  e.preventDefault()
  if(!journal||!draft.trim()||busy)return
  setBusy(true);warn('')
  try{
   await journal.add(station,draft)
   if(alive.current){
    window.dispatchEvent(new CustomEvent('whisper-saved',{detail:station}))
    close()
   }
  }catch{warn('저장하지 못했습니다. 입력한 글은 그대로 두었습니다. 저장 공간과 다른 창의 변경 사항을 확인해 주세요.')}
  finally{setBusy(false)}
 }
 async function erase(){
  setBusy(true);warn('')
  try{await journal.remove(reading.id);read(null);ask(false)}
  catch{warn('삭제하지 못했습니다. 기록을 다시 열어 확인해 주세요.')}
  finally{setBusy(false)}
 }
 const keys=e=>{
  if(e.key==='Escape'){e.stopPropagation();if(!busy)close()}
  if(e.key==='Tab'){
   const items=[...dialog.current.querySelectorAll('button:not(:disabled),input,textarea,summary')]
   e.preventDefault()
   items[(items.indexOf(document.activeElement)+(e.shiftKey?-1:1)+items.length)%items.length]?.focus()
  }
 }
 const rows=journal?.list(station)||[]
 return <div className="quiet-backdrop"><section className="quiet-dialog whisper-journal" tabIndex={-1}
  role="dialog" ref={dialog} aria-modal="true" aria-labelledby="whisper-title" onKeyDown={keys}>
  <SheetHandle initial={.72}/><button className="quiet-close" disabled={busy} onClick={close}>닫기 ×</button>
  <p className="eyebrow">LE JARDIN SECRET</p><h2 id="whisper-title">{title}</h2>
  {!journal?<form onSubmit={unlock}>
   {!box&&<>
    <p>{fresh?'정원에서 쓸 잠금 문구를 정해 주세요. 잊으면 기록을 다시 열 수 없습니다.':'이 브라우저에 남긴 정원 기록을 잠금 문구로 열어 주세요.'}</p>
    <label>잠금 문구<input type="password" autoComplete="off" value={phrase} onChange={e=>setPhrase(e.target.value)} required/></label>
    {fresh&&<label>문구 확인<input type="password" autoComplete="off" value={repeat} onChange={e=>confirm(e.target.value)} required/></label>}
   </>}
   <button className="whisper-primary" disabled={busy||!box&&!phrase.trim()}>{busy?'열고 있습니다…':fresh?'나만의 보관함 만들기':'보관함 열기'}</button>
  </form>:reading?<>
   <p>{new Date(reading.saved).toLocaleString('ko-KR')}</p>
   <div className="whisper-text">{reading.text}</div>
   {removing?<><p>이 글을 영구 삭제할까요? 삭제하면 되돌릴 수 없습니다.</p>
    <button disabled={busy} onClick={()=>ask(false)}>취소</button> <button disabled={busy} onClick={erase}>영구 삭제</button></>:
    <><button className="whisper-primary" onClick={()=>read(null)}>그대로 보관하기</button> <button onClick={()=>ask(true)}>삭제하기</button></>}
  </>:<>
   <form onSubmit={save}>
    <label>{basin?'잠시 내려놓고 싶은 기억을 적어 보세요.':'이 대나무에만 들려주고 싶은 이야기가 있나요?'}
     <textarea rows={5} maxLength={8000} value={draft} onChange={e=>write(e.target.value)} disabled={busy}
      spellCheck={false} autoComplete="off" autoCorrect="off" placeholder={basin?'물결 아래에 맡길 기억':'바람에 실어 보낼 비밀'}/></label>
    <button className="whisper-primary" disabled={busy||!draft.trim()}>{busy?'보관 중…':basin?'물속에 맡기기':'대나무에 속삭이기'}</button>
   </form>
   {!!rows.length&&<details><summary>{basin?'맡겨 둔 기억':'여기에 남긴 비밀'} · {rows.length}</summary>
    {rows.map((row,i)=><button className="whisper-row" key={row.id} onClick={()=>read(row)}>{new Date(row.saved).toLocaleString('ko-KR')}　·　{rows.length-i}번째 글</button>)}
   </details>}
   {!box&&<button disabled={busy} onClick={()=>{setJournal(null);close()}}>보관함 잠그기</button>}
  </>}
  {error&&<p role="alert">{error}</p>}
  <small>이 브라우저에만 암호화해 보관합니다. 공유·동기화·도서관 백업에서 제외되며, 사이트 데이터를 지우면 사라집니다.</small>
 </section></div>
}
