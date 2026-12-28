import React,{useState} from 'react'
import {call,cleanKey,download,randomKey,startManor,validKey,readerId,validReaderId,validPassword,preferredReader,browserHandle} from './manorAccess.js'
import {recentBook} from './recentBook.js'
import {report} from './AccountSync.jsx'
import {reducedMotion} from './interfacePreferences.js'
import {SheetHandle,compactScreen} from './mobile/SheetHandle.jsx'
import DisplayOptions from './mobile/DisplayOptions.jsx'
import {hasBrowserLock,setBrowserLock,unlockBrowser} from './mobile/browserLock.js'
import {useVisualViewport} from './ResponsiveInterface.jsx'
import {manorArt} from './preloadManor.js'

const SharedShelf=React.lazy(()=>import('./SharedShelfEntrance.jsx'))
const labels={localSetup:'4자리 비밀번호 설정',localLogin:'4자리 비밀번호로 입장',create:'새 아이디 만들기',login:'아이디로 입장',setup:'첫 비밀번호 설정',reset:'비밀번호 재설정'}
export function PinFields({pin,setPin,confirm,setConfirm,digits=4}){
 const [second,setSecond]=useState(false),confirmInput=React.useRef()
 const repeat=!!setConfirm
 React.useEffect(()=>{if(!pin&&!confirm)setSecond(false)},[pin,confirm])
 const field=(v,set,label,again)=><label>{label}<input ref={again?confirmInput:undefined} type="password" autoComplete="off" inputMode="numeric" required maxLength={digits} pattern={"[0-9]{"+digits+"}"} value={v} placeholder={"·".repeat(digits)} onFocus={()=>setSecond(again)} onChange={e=>{const next=e.target.value.replace(/\D/g,'').slice(0,digits);set(next);setSecond(again||repeat&&next.length===digits);if(!again&&repeat&&next.length===digits)confirmInput.current?.focus()}}/></label>
 return <><div className="pin-fields">{field(pin,setPin,digits===6?'비밀번호 6자리':'접속 번호',false)}{repeat&&field(confirm,setConfirm,digits===6?'비밀번호 확인':'번호 확인',true)}</div>
 <div className="pin-pad">{[1,2,3,4,5,6,7,8,9,'지움',0,'⌫'].map(k=><button type="button" key={k} aria-label={k==='⌫'?'한 자리 지우기':String(k)} onClick={()=>{
  const again=repeat&&second,v=again?confirm:pin,edit=again?setConfirm:setPin
  if(k==='지움'){setPin('');setConfirm?.('');setSecond(false);return}
  if(k==='⌫'){if(again&&!v){setSecond(false);setPin(pin.slice(0,-1))}else edit(v.slice(0,-1));return}
  if(v.length<digits){edit(v+k);if(v.length===digits-1&&repeat&&!again)setSecond(true)}
 }}>{k}</button>)}</div></>
}
export function RecoveryCard({value,done}){
 return <div className="key-card"><h2>도서관 복구 키</h2><p>비밀번호나 공유 PIN을 바꿀 때 필요합니다. 이 창을 닫으면 다시 볼 수 없습니다. 다른 사람에게 전달하지 마세요.</p>
 <code>{value.match(/.{8}/g).join('-')}</code>
 <button onClick={()=>download('library-recovery.txt',value)}>복구 키 파일 저장</button>
 <button className="enter-manor" onClick={done}>안전한 곳에 보관했습니다</button></div>
}

export {manorArt}
export function ManorSky(){
 return <picture className="door-sky" data-season={manorArt.season} aria-hidden="true">
  <source media="(orientation: portrait)" srcSet={manorArt.portrait}/>
  <img className="launch-backdrop" src={manorArt.landscape} alt="" fetchPriority="high"/>
 </picture>
}
export function Brand(){
 return <div className="launch-brand" lang="fr">
  <h1><span>MA PETITE</span> <strong>BIBLIOTHÈQUE</strong></h1>
 </div>
}

// The first action follows the reading or exploration layout, including tab order.
function HomeStatus({local}){
 let recent
 if(local&&!hasBrowserLock())try{
  const id=recentBook()
  recent=JSON.parse(localStorage.getItem('virtual-library-v1')||'[]').find(b=>String(b.id)===id)
 }catch{}
 return <small style={{fontSize:'12px',lineHeight:1.5,textAlign:'center',maxWidth:'100%',overflowWrap:'anywhere'}}>{local?'이 브라우저에 저장':'개인 서가 동기화 · 둘러보기는 이 기기만'}{recent?' · 최근 '+recent.title.slice(0,24):''}</small>
}
function EntryActions({enter}){
 const compact=React.useMemo(()=>matchMedia(compactScreen),[])
 const [readingFirst,setReadingFirst]=useState(compact.matches)
 React.useEffect(()=>{
  const update=()=>setReadingFirst(compact.matches)
  compact.addEventListener('change',update)
  return ()=>compact.removeEventListener('change',update)
 },[compact])
 return [readingFirst,!readingFirst].map(direct=>
  <button key={String(direct)} type="button" className={direct?'direct-library':'enter-manor'} onClick={()=>enter(direct)}>
   {direct?'서가·기록 바로 열기':'저택에 입장하기'}
  </button>
 )
}
export default function ManorDoor({db,enter}){
 useVisualViewport()
 const local=!db
 const [quick,setQuick]=useState(false),[op,setOp]=useState(()=>{
  const params=new URLSearchParams(location.search)
  return !db?'':params.has('share')?'shared':params.has('setup')?'setup':''
 })
 React.useEffect(()=>{
  const u=new URL(location.href)
  if(u.searchParams.has('setup')){u.searchParams.delete('setup');history.replaceState(history.state,'',u)}
 },[])
 const [ids,setIds]=useState(null),[username,setUsername]=useState(''),[retry,setRetry]=useState(0),[offline,setOffline]=useState(false)
 const [pin,setPin]=useState(''),[again,setAgain]=useState(''),[key,setKey]=useState('')
 const [busy,setBusy]=useState(''),[error,setError]=useState(''),[created,setCreated]=useState(null)
 const form=React.useRef(null),submitting=React.useRef(false)
 const unlocking=op==='login'||op==='localLogin'
 const issuing=!unlocking,digits=local?4:6
 const registering=op==='create',changing=op==='reset'||op==='setup'
 React.useEffect(()=>{
  if(!db||!(op==='login'||changing))return
  let active=true,version=0
  const refresh=async()=>{
   const seq=++version
   try{
    const result=await call(db,'directory',{})
    if(!active||seq!==version)return
    if(result.version!==2||!Array.isArray(result.ids))throw Error()
    setOffline(false)
    setIds(result.ids)
    setUsername(old=>result.ids.includes(old)?old:preferredReader(result.ids))
   }catch{if(active&&version===seq)setOffline(true)}
  }
  refresh()
  window.addEventListener('focus',refresh)
  return()=>{active=false;window.removeEventListener('focus',refresh)}
 },[db,op,retry])
 React.useEffect(()=>{
  if(unlocking&&!busy&&pin.length===digits&&(local||ids?.includes(username)))form.current?.requestSubmit()
 },[unlocking,busy,pin,digits,username,ids,local])
 React.useEffect(()=>{try{const note=sessionStorage.getItem('manor-session-notice');if(note){sessionStorage.removeItem('manor-session-notice');setOp('login');setError(note)}}catch{}},[])
 const switchTo=next=>{
  if(op==='shared'){
   const u=new URL(location.href);u.searchParams.delete('share');history.replaceState(history.state,'',u)
  }
  if(!next)setQuick(false)
  if(next==='login'){setIds(null);setOffline(false)}
  if(next==='create'||next==='login')setUsername('')
  setOp(next);setError('');setPin('');setAgain('');setKey('')
 }
 const lock=message=>{try{sessionStorage.setItem('manor-session-notice',message)}catch{}location.reload()}
 async function finish(auth){
  setBusy('개인 서가와 기록을 열고 있습니다…')
  try{
   const manor=await startManor(db,auth,report,lock)
   try{localStorage.setItem('manor-last-reader',auth.username)}catch{}
   enter({user:{id:manor.id},manor},quick)
  }catch(e){setCreated(null);switchTo('login');setError('기록을 가져오지 못했습니다. 다시 입장해 주세요. '+e.message);setBusy('')}
 }
 async function submit(e){
  e.preventDefault()
  if(busy||submitting.current)return
  submitting.current=true
  setError('');setBusy('입장 정보를 확인하고 있습니다…')
  try{
   if(issuing&&pin!==again)throw Error('비밀번호가 일치하지 않습니다.')
   if(local){
    if(op==='localSetup')await setBrowserLock(pin)
    else await unlockBrowser(pin)
    enter(null,quick);return
   }
   if(!validReaderId(username))throw Error('아이디는 한글, 영문, 숫자, 마침표, 밑줄, 붙임표로 2~20자까지 입력하세요.')
   if(!validPassword(pin))throw Error('비밀번호는 숫자 6자리입니다.')
   if(changing&&!validKey(cleanKey(key)))throw Error('해당 아이디의 키 파일을 선택하세요.')
   const newRecovery=issuing?randomKey():undefined
   const args={username:readerId(username),password:pin,device:browserHandle(),name:readerId(username)+'의 도서관',
    label:(navigator.userAgentData?.platform||navigator.platform||'브라우저').slice(0,40),
    recovery:changing?cleanKey(key):undefined,newRecovery}
   const auth=await call(db,changing?'reset':op,args)
   if(newRecovery)setCreated({auth,key:newRecovery})
   else await finish(auth)
  }catch(e){setError(e.message)}
  finally{submitting.current=false;setPin('');setAgain('');setKey('');setBusy('')}
 }
 const guest=()=>enter(null,quick)
 const entry=fast=>{
  if(local&&!hasBrowserLock())return enter(null,fast)
  setQuick(fast);switchTo(local?'localLogin':'login')
 }
 const action=(to,title)=><button type="button" className="door-link" onClick={()=>switchTo(to)}>{title}</button>
 if(op==='shared')return <React.Suspense fallback={<main className="game-launch" role="status">공유 서가를 열고 있습니다…</main>}><SharedShelf db={db} back={()=>switchTo('login')}/></React.Suspense>
 return <main className="game-launch manor-door" data-reduce-motion={reducedMotion()}>
 <ManorSky/>
 <header className="launch-header">
  {!op&&!busy&&!created?<DisplayOptions compact/>:<span lang="fr">MA PETITE BIBLIOTHÈQUE</span>}
 </header>
 {busy?<section className="manor-card" role="status"><p>{busy}</p></section>:created?<section className="manor-card"><SheetHandle/><RecoveryCard value={created.key} done={()=>finish(created.auth)}/></section>:!op?<section className="invitation">
 <Brand/>
 <div className="invitation-actions">
  <EntryActions enter={entry}/><HomeStatus local={local}/>
  {local&&!hasBrowserLock()&&<div className="invitation-links">{action('localSetup','4자리 비밀번호 설정')}</div>}
  {db&&<div className="invitation-links">
   {action('setup',labels.setup)}{action('create','새 아이디')}{action('shared','공유 서가')}
   <button className="door-link" aria-label="로그인 없이 둘러보기" onClick={guest}>둘러보기</button>
  </div>}
 </div>
 </section>:<section key={op} className="manor-card reader-door"><SheetHandle initial={.95}/>
 <button className="door-back" onClick={()=>switchTo(local||unlocking?'':'login')}>{local||unlocking?'← 처음으로':'← 로그인으로'}</button>
 <h2>{op==='login'&&quick?'서가·기록 바로 열기':labels[op]}</h2>
 {error&&<p role="alert">{error}</p>}
 {(op==='login'||changing)&&(!ids?.length||offline)&&<div className="door-availability" role="status">
  {offline?'아이디 목록을 불러오지 못했습니다. 연결을 확인해 주세요.':ids?'처음이라면 새 아이디를 만들어 주세요.':'아이디 목록을 불러오고 있습니다…'}
  {(offline||ids)&&<button type="button" className="door-link" onClick={()=>setRetry(n=>n+1)}>다시 확인</button>}
 </div>}
 {((op!=='login'&&!changing)||!!ids?.length)&&<form ref={form} onSubmit={submit}>
  {op==='localSetup'&&<p>이 브라우저의 서가를 잠급니다. 기기 간 동기화와 번호 복구는 지원하지 않습니다.</p>}
  {(op==='login'||changing)&&<label>아이디<select required autoComplete="off" value={username} onChange={e=>{setError('');setPin('');setAgain('');setKey('');setUsername(e.target.value)}}>
   <option value="" disabled>아이디를 선택하세요</option>{ids.map(id=><option key={id} value={id}>{id}</option>)}
  </select></label>}
  {registering&&<>
   <label>새 아이디<input autoComplete="off" autoCapitalize="none" spellCheck={false} required minLength={2} maxLength={20} placeholder="한글·영문·숫자· . _ -  2~20자" value={username} onChange={e=>setUsername(e.target.value)}/></label>
   <p>아이디는 모든 이용자에게 표시됩니다. 영문은 소문자로 저장됩니다.</p>
  </>}
  {changing&&<>
   <p>{op==='setup'?'첫 입장 키 파일을 선택하고 새 비밀번호를 정해 주세요. 기존 기록은 그대로 이어집니다.':'모든 기기에서 로그아웃되고 복구 키가 바뀝니다.'}</p>
   <RecoveryInput value={key} setValue={setKey} setup={op==='setup'}/>
  </>}
  {(!unlocking||local||!!username)&&<>
   <PinFields pin={pin} setPin={setPin} confirm={again} setConfirm={issuing?setAgain:null} digits={digits}/>
   {!unlocking&&<button className="enter-manor" disabled={pin.length!==digits||again.length!==digits||changing&&(!username||!validKey(cleanKey(key)))}>{labels[op]}</button>}
   {unlocking&&<small>마지막 숫자를 누르면 바로 입장합니다.</small>}
  </>}
 </form>}
 {op==='login'&&<>
  <div className="reader-actions">{action('setup',labels.setup)}{action('create','새 아이디 만들기')}{action('shared','공유 서가')}</div>
  <details><summary>비밀번호를 잊으셨나요?</summary>
   {action('reset',labels.reset)}
  </details>
 </>}
 {op==='create'&&action('setup','기존 아이디의 첫 비밀번호 설정')}
 {db&&quick&&<button className="door-link" onClick={guest}>이 브라우저의 기록 열기</button>}
 </section>}
 </main>
}

export function RecoveryInput({value,setValue,setup=false}){
 const [error,setError]=useState('')
 return <div className="recovery-input">
  {!setup&&<label>복구 키<input type="password" autoComplete="off" value={value} onChange={e=>{setError('');setValue(e.target.value)}}/></label>}
  <label>{setup?'첫 입장 키 파일':'복구 키 파일로 입력'}<input type="file" accept=".txt,text/plain" onChange={async e=>{
   const file=e.target.files[0];if(!file)return
   setValue('');setError('')
   try{
    const key=file.size<=1024?cleanKey(await file.text()):''
    if(!validKey(key))throw Error()
    setValue(key)
   }catch{e.target.value='';setError('키를 저장한 텍스트 파일을 선택하세요.')}
  }}/></label>
  {error&&<p role="alert">{error}</p>}
 </div>
}
