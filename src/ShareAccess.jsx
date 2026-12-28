import React,{useEffect,useRef,useState} from 'react'
import {BookImagesView} from './BookImageFields.jsx'
import {MovieDetailsView} from './MovieRecordFields.jsx'
import {movieRatingLabel} from './movieDetails.js'
import SharedRecordEditor from './SharedRecordEditor.jsx'
import {validShareCode} from './shareCatalog.js'
import {recordStorage} from './recordStorage.js'
import {aladinLink} from './bookLinks.js'
import {readArchive} from './libraryArchive.js'
import BookLiteraryArchive from './BookLiteraryArchive.jsx'
import {openSharedNotes} from './manorAccess.js'
import ShareManager,{SharePin,ShareLink} from './ShareManager.jsx'

export default function ShareAccess({db,session,books=[],draftRef}){
 const initial=new URLSearchParams(location.search).get('share')||''
 const [code,setCode]=useState(validShareCode(initial)?initial:''),[pin,setPin]=useState('')
 const [preview,setPreview]=useState(null),[unlocked,setUnlocked]=useState(null)
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false)
 const timer=useRef(),request=useRef(0),access=useRef(null),ownDraft=useRef(null),panel=useRef(null)
 const draftCache=draftRef||ownDraft,manor=session?.manor
 const catalog=unlocked?.catalog||preview,privateData=unlocked?.notes
 function lock(){
  clearTimeout(timer.current)
  access.current=null;setUnlocked(null);setPin('')
 }
 function close(onlyCode){
  if(onlyCode&&onlyCode!==code)return
  request.current++;lock();draftCache.current=null;setBusy(false)
  setPreview(null);setCode('');setMessage('')
 }
 async function run(action){
  if(busy)return
  const id=++request.current
  setBusy(true);setMessage('')
  try{await action(()=>id===request.current)}
  catch(e){if(id===request.current)setMessage(e.message)}
  finally{if(id===request.current)setBusy(false)}
 }
 function load(value){
  if(!validShareCode(value))return setMessage('공유 번호 4자리를 입력하세요.')
  if(draftCache.current&&!confirm('저장하지 않은 공유 기록을 닫을까요?'))return
  lock();draftCache.current=null;setPreview(null);setCode(value)
  run(async live=>{
   const {data,error}=await db.rpc('read_shared_catalog',{p_code:value}).abortSignal(AbortSignal.timeout(20000))
   if(!live())return
   if(error)throw Error('공유 서가를 열지 못했습니다. 연결을 확인하세요.')
   if(!data)throw Error('번호가 없거나 공유가 해제되었습니다.')
   setPreview(data)
   panel.current?.scrollIntoView({block:'start'})
  })
 }
 useEffect(()=>{
  if(validShareCode(initial))load(initial)
  return()=>{request.current++;clearTimeout(timer.current);access.current=null}
 },[session?.user?.id])
 function unlock(e){
  e.preventDefault()
  if(!validShareCode(pin))return
  setPin('')
  run(async live=>{
   const data=manor?await manor.share('open',{code,pin}):await openSharedNotes(db,code,pin)
   if(!live())return
   if(!data.ok)throw Error('개인 기록 PIN을 확인하세요.')
   access.current={token:data.token,revision:data.revision}
   setUnlocked({catalog:data.catalog,notes:data.notes,editable:Boolean(manor&&data.token)})
   clearTimeout(timer.current)
   timer.current=setTimeout(()=>{lock();setMessage('10분이 지나 기록을 잠갔습니다. PIN으로 다시 열 수 있습니다.')},600000)
  })
 }
 async function save(next,revision,base){
  const credential=access.current
  if(busy||!manor||!credential?.token)throw Error('개인 기록을 다시 열어 주세요.')
  const id=request.current;setBusy(true)
  try{
   const result=await manor.share('save',{code,token:credential.token,revision:revision??credential.revision,catalog:next.catalog,notes:next.notes})
   if(id!==request.current||access.current!==credential)throw Error('잠금 상태가 바뀌었습니다. 다시 열어 확인하세요.')
   if(!result.ok){
    const error=Error(result.reason==='conflict'?'다른 기기의 수정과 비교해 주세요.':'편집 시간이 끝났습니다. PIN으로 다시 열어 주세요.')
    if(result.reason==='conflict')error.conflict={base:base||{catalog,notes:privateData},mine:next,server:{catalog:result.catalog,notes:result.notes},revision:result.revision}
    throw error
   }
   access.current={...credential,revision:result.revision}
   setUnlocked({...next,editable:true})
   setMessage('공유 서가에 저장했습니다.')
  }finally{if(id===request.current)setBusy(false)}
 }
 return <section className="share-access" ref={panel}>
  {manor&&!catalog&&<ShareManager manor={manor} books={books} open={load} close={close} busy={busy}/>}
  <h3>{catalog?'공유 서가':'공유받은 서가 열기'}</h3>
  {!catalog?<form onSubmit={e=>{e.preventDefault();load(code)}}>
   <p>공유 번호로 목록을 열고 별도 PIN으로 개인 기록을 읽을 수 있습니다.</p>
   <label>공유 번호 4자리<input type="text" autoComplete="off" inputMode="numeric" pattern="[0-9]{4}" maxLength={4}
    required disabled={busy} value={code} onChange={e=>{setCode(e.target.value.replace(/\D/g,''));setMessage('')}}/></label>
   <button disabled={busy||!db||!validShareCode(code)}>{busy?'여는 중…':'공유 서가 열기'}</button>
  </form>:<>
   <ShareLink code={code}/>
   {privateData?<><p>{unlocked.editable?'내 공유 기록 · 편집 가능':'공유받은 기록 · 읽기 전용'} · 10분 후 자동 잠금</p>
    <button onClick={lock}>개인 기록 잠그기</button></>:<form onSubmit={unlock}>
    <SharePin value={pin} onChange={setPin}/>
    <button disabled={busy||!validShareCode(pin)}>{busy?'확인 중…':'개인 기록 열기'}</button>
   </form>}
   <div className="journal-actions">
    <button disabled={busy} onClick={()=>load(code)}>최신 목록 불러오기</button>
    <button disabled={busy} onClick={()=>{if(!draftCache.current||confirm('저장하지 않은 공유 기록을 닫을까요?'))close()}}>공유 서가 닫기</button>
   </div>
  </>}
  <p role="status">{message}</p>
  {unlocked?.editable&&<SharedRecordEditor accountArchive={()=>readArchive(recordStorage)} draftCache={draftCache} catalog={catalog}
   notes={privateData} busy={busy} aiAccess={{db,sharedCode:code,getSharedToken:()=>access.current?.token}} onSave={save}/>}
  {catalog&&<>
   <h3>공유한 책</h3>
   {(catalog.books||[]).map(b=><article key={b.id}><strong>{b.title}</strong><p>{b.author}</p>
    {aladinLink(b.url)&&<a href={aladinLink(b.url)} target="_blank" rel="noopener noreferrer">알라딘 도서 정보 ↗</a>}
    {privateData?.books?.filter(n=>String(n.id)===String(b.id)).map(n=><div key={n.id}>
     <BookImagesView book={{...b,...n}}/><p className="read-text">{n.notes}</p>{n.quote&&<blockquote>{n.quote}</blockquote>}
     {n.literature&&<details><summary>문학 기록·관계도·독서 이력 보기</summary>
      <BookLiteraryArchive key={b.id+access.current?.revision} book={b} entry={n.literature} privateSession editable={false}/>
     </details>}
    </div>)}
   </article>)}
   <h3>공유한 영화</h3>
   {(catalog.films||[]).map(f=><article key={f.id}><strong>{f.title}</strong><p>{f.director}</p>
    {privateData&&<p>{[f.status,f.date,movieRatingLabel(f.rating)].filter(Boolean).join(' · ')}</p>}
    {privateData?.films?.filter(n=>String(n.id)===String(f.id)).map(n=><div key={n.id}>
     <MovieDetailsView record={{...f,...n}}/><p className="read-text">{n.notes}</p>
    </div>)}
   </article>)}
  </>}
 </section>
}
