import React,{useState} from 'react'
import {linkAccount,call,cleanKey,download,randomKey,remember,remembered,pinProof,startManor,validKey} from './manorAccess.js'
import {recentBook} from './recentBook.js'
import {report} from './AccountSync.jsx'
import {reducedMotion} from './interfacePreferences.js'
import {SheetHandle,compactScreen} from './mobile/SheetHandle.jsx'
import DisplayOptions from './mobile/DisplayOptions.jsx'
import {hasBrowserLock,setBrowserLock,unlockBrowser} from './mobile/browserLock.js'
import {entryMethod} from './mobile/rememberLogin.js'
import {PasswordFields,usePasswordLogin} from './mobile/PasswordFields.jsx'
import {useVisualViewport} from './ResponsiveInterface.jsx'
import {manorArt} from './preloadManor.js'

const SharedShelf=React.lazy(()=>import('./SharedShelfEntrance.jsx'))
const labels={localSetup:'4자리 비밀번호 설정',localLogin:'4자리 비밀번호로 입장',email:'기존 이메일로 입장',create:'새 도서관 만들기',login:'저택에 입장하기',link:'기존 도서관 연결',pair:'다른 기기 연결',reset:'복구 키로 PIN 재설정',relink:'기존 계정으로 재설정'}
export function PinFields({pin,setPin,confirm,setConfirm}){
 const [second,setSecond]=useState(false),confirmInput=React.useRef()
 const repeat=!!setConfirm
 React.useEffect(()=>{if(!pin&&!confirm)setSecond(false)},[pin,confirm])
 const field=(v,set,label,again)=><label>{label}<input ref={again?confirmInput:undefined} type="password" autoComplete="off" inputMode="numeric" required maxLength="4" pattern="[0-9]{4}" value={v} placeholder="····" onFocus={()=>setSecond(again)} onChange={e=>{const next=e.target.value.replace(/\D/g,'');set(next);setSecond(again||repeat&&next.length===4);if(!again&&repeat&&next.length===4)confirmInput.current?.focus()}}/></label>
 return <><div className="pin-fields">{field(pin,setPin,'접속 번호',false)}{repeat&&field(confirm,setConfirm,'번호 확인',true)}</div>
 <div className="pin-pad">{[1,2,3,4,5,6,7,8,9,'지움',0,'⌫'].map(k=><button type="button" key={k} aria-label={k==='⌫'?'한 자리 지우기':String(k)} onClick={()=>{
  const again=repeat&&second,v=again?confirm:pin,edit=again?setConfirm:setPin
  if(k==='지움'){setPin('');setConfirm?.('');setSecond(false);return}
  if(k==='⌫'){if(again&&!v){setSecond(false);setPin(pin.slice(0,-1))}else edit(v.slice(0,-1));return}
  if(v.length<4){edit(v+k);if(v.length===3&&repeat&&!again)setSecond(true)}
 }}>{k}</button>)}</div></>
}
export function RecoveryCard({value,done}){
 return <div className="key-card"><h2>도서관 복구 키</h2><p>새 기기 연결과 번호 변경에 필요합니다. 이 창을 닫으면 다시 볼 수 없습니다. 다른 사람에게 전달하지 마세요.</p>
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
 const reader=usePasswordLogin()
 const [quick,setQuick]=useState(false)
 const [devices,setDevices]=useState(remembered),[device,setDevice]=useState(devices[0]?.id||'')
 const [server,setServer]=useState(db?'checking':'local'),[retry,setRetry]=useState(0)
 React.useEffect(()=>{
  if(!db)return
  let active=true
  setServer('checking')
  call(db,'status',{}).then(result=>{if(active)setServer(result.version===1?'ready':'missing')})
   .catch(e=>{if(active)setServer(e.code==='PGRST202'?'missing':'offline')})
  return()=>{active=false}
 },[db,retry])
 const ready=server==='ready'
 const [op,setOp]=useState(()=>db&&new URLSearchParams(location.search).has('share')?'shared':'' ),[name,setName]=useState(''),[pin,setPin]=useState(''),[again,setAgain]=useState(''),[key,setKey]=useState('')
 const [email,setEmail]=useState(reader.saved),[password,setPassword]=useState(''),[busy,setBusy]=useState(''),[error,setError]=useState(''),[created,setCreated]=useState(null)
 const form=React.useRef(null)
 React.useEffect(()=>{
  if((op==='login'&&ready||op==='localLogin')&&!busy&&pin.length===4)form.current?.requestSubmit()
 },[op,ready,busy,pin])
 React.useEffect(()=>{try{const note=sessionStorage.getItem('manor-session-notice');if(note){sessionStorage.removeItem('manor-session-notice');setOp('access');setError(note)}}catch{}},[])
 const local=!db,unlocking=op==='login'||op==='localLogin'
 const legacy=['link','relink'].includes(op),issuing=['localSetup','create','link','reset','relink'].includes(op)
 const switchTo=next=>{
  if(op==='shared'){
   const u=new URL(location.href);u.searchParams.delete('share');history.replaceState(history.state,'',u)
  }
  reader.useSaved()
  if(!next)setQuick(false)
  setOp(next);setError('');setPin('');setAgain('');setKey('');setPassword('')}
 const lock=message=>{try{sessionStorage.setItem('manor-session-notice',message)}catch{}location.reload()}
 async function finish(auth){
  setBusy('개인 서가와 독서 기록 · 문학 분석과 관계도 · 공간 설정')
  try{const manor=await startManor(db,auth,report,lock);enter({user:{id:manor.id},manor},quick)}
  catch(e){setCreated(null);switchTo('login');setError('기록을 가져오지 못했습니다. 다시 입장해 주세요. '+e.message);setBusy('')}
 }
 async function submit(e){
  e.preventDefault();if(busy)return
  setError('');setBusy('도서관 열쇠 확인 중')
  try{
   if(local){
    if(op==='localSetup'){
     if(pin!==again)throw Error('비밀번호가 일치하지 않습니다.')
     await setBrowserLock(pin)
    }else await unlockBrowser(pin)
    enter(null,quick);return
   }
   if(op==='email'){
    await reader.authenticate(db)
    enter(null,quick)
    return
   }
   if(!ready)throw Error('간편 입장 연결을 먼저 확인하세요.')
   if(issuing&&pin!==again)throw Error('접속 번호가 일치하지 않습니다.')
   if(['pair','reset'].includes(op)&&!validKey(cleanKey(key)))throw Error('복구 키 64자리를 확인해 주세요.')
   const credential=op==='login'?devices.find(d=>d.id===device)?.device:randomKey(),newRecovery=issuing?randomKey():undefined
   if(!credential)throw Error('이 브라우저를 먼저 연결하세요.')
   localStorage.setItem('manor-storage-ok','1');localStorage.removeItem('manor-storage-ok')
   let owner
   if(legacy){
    const {data,error}=await db.auth.signInWithPassword({email:email.trim(),password})
    setPassword('')
    if(error)throw Error('기존 계정의 이메일과 비밀번호를 확인해 주세요.')
    owner=data.user.id
    if(op==='link')setBusy('기존 계정 백업과 복구 확인 중')
   }
   const args={device:credential,proof:await pinProof(pin),name:name.trim()||'나의 도서관',label:(navigator.userAgentData?.platform||navigator.platform||'브라우저').slice(0,40),recovery:cleanKey(key),newRecovery}
   const auth=op==='link'?await linkAccount(db,owner,args):await call(db,op,args)
   setPin('');setAgain('');setKey('')
   if(newRecovery)setCreated({auth,key:newRecovery})
   remember({...auth,device:credential});setDevices(remembered());setDevice(auth.id)
   if(!newRecovery)await finish(auth)
  }catch(e){setPin('');setAgain('');setError(e.message)}
  finally{if(legacy)await db.auth.signOut({scope:'local'}).catch(()=>{});setBusy('')}
 }
 const guest=()=>enter(null,quick)
 const entry=fast=>{
  if(local&&!hasBrowserLock())return enter(null,fast)
  setQuick(fast)
  switchTo(local?'localLogin':entryMethod(server,devices.length,reader.saved))
 }
 const availability=!ready&&db&&<div className="door-availability" role="status">
  {server==='checking'?'개인 도서관 연결 확인 중…':server==='missing'?'서버에 4자리 입장 설정이 필요합니다. 기존 이메일로 기록을 열 수 있습니다.':'개인 도서관 연결을 확인할 수 없습니다.'}
  {server!=='checking'&&<button type="button" className="door-link" onClick={()=>setRetry(n=>n+1)}>다시 확인</button>}
 </div>
 const option=(to,title,detail)=><button type="button" className="door-option" onClick={to==='guest'?guest:()=>switchTo(to)}><strong>{title}</strong><span>{detail}</span></button>
 if(op==='shared')return <React.Suspense fallback={<main className="game-launch" role="status">공유 서가를 열고 있습니다…</main>}><SharedShelf db={db} back={()=>switchTo('access')}/></React.Suspense>
 return <main className="game-launch manor-door" data-reduce-motion={reducedMotion()}>
 <ManorSky/>
 <header className="launch-header">
  {!op&&!busy&&!created?<DisplayOptions compact/>:<span lang="fr">MA PETITE BIBLIOTHÈQUE</span>}
 </header>
 {busy?<section className="manor-card" role="status"><p>{busy}</p></section>:created?<section className="manor-card"><SheetHandle/><RecoveryCard value={created.key} done={()=>finish(created.auth)}/>{error&&<p role="alert">{error}</p>}</section>:!op?<section className="invitation">
 <Brand/>
 <div className="invitation-actions">
  <EntryActions enter={entry}/><HomeStatus local={local}/>
  {local&&!hasBrowserLock()&&<div className="invitation-links"><button className="door-link" onClick={()=>switchTo('localSetup')}>4자리 비밀번호 설정</button></div>}
  {db&&<div className="invitation-links">
   {ready&&!devices.length&&<button className="door-link" aria-label="4자리 비밀번호 설정" onClick={()=>switchTo('link')}>4자리 설정</button>}
   <button className="door-link" aria-label="이전 기록 이어가기" onClick={()=>switchTo('access')}>입장 방법</button>
   {ready&&<button className="door-link" aria-label="새 도서관 만들기" onClick={()=>switchTo('create')}>새 도서관</button>}
   <button className="door-link" aria-label="로그인 없이 둘러보기" onClick={guest}>둘러보기</button>
  </div>}
 </div>
 </section>:<section key={op} className="manor-card"><SheetHandle initial={op==='email'?.67:unlocking?.75:.88}/>
 <button className="door-back" onClick={()=>switchTo(local||op==='access'?'':'access')}>{local||op==='access'?'← 처음으로':'← 입장 방법 선택'}</button>
 {op==='access'?<><h2>{quick?'서가·기록 바로 열기':'이전 기록 이어가기'}</h2>
 {availability}
 <div className="door-options">
 {ready&&devices.length>0&&option('login','4자리 접속 번호로 입장','이 기기에 연결한 개인 도서관')}
 {ready&&option('link','기존 도서관 연결','처음 한 번 계정 확인 후 4자리 비밀번호 설정')}
 {ready&&option('create','새 도서관 만들기','이메일 없이 4자리 비밀번호로 시작')}
 {option('email','기존 이메일로 입장','계정 비밀번호로 열기')}
 {option('shared','공유 번호로 열기','공개된 책·영화 목록만 보기')}
 {option('guest','이 브라우저의 기록 열기','로그인 없이 이 기기에 저장한 기록')}
 {ready&&<>

 {option('pair','다른 기기 연결','복구 키와 접속 번호로 이 브라우저 등록')}
 <details><summary>접속 번호를 잊으셨나요?</summary>
 {option('reset',labels.reset,'복구 키로 새 번호 발급')}
 {option('relink',labels.relink,'이미 연결한 이메일 계정으로 새 번호 발급')}
 </details>
 </>}
 </div></>:<form ref={form} onSubmit={submit}>
 <h2>{op==='email'&&reader.simple?'비밀번호로 입장':op==='login'?'4자리 번호로 입장':labels[op]}</h2>
 {op==='localSetup'&&<p>이 브라우저의 서가를 잠급니다. 기기 간 동기화와 번호 복구는 지원하지 않습니다.</p>}
 {op==='email'&&<PasswordFields legacy login={reader}/>}
 {op==='create'&&<p>이메일 없이 4자리 번호로 빈 서가를 만듭니다. 기존 기록은 ‘기존 도서관 연결’에서 이어가세요.</p>}
 {op==='pair'&&<p>처음에 보관한 복구 키와 현재 4자리 접속 번호를 입력하세요. 다음부터는 번호만 입력하면 됩니다.</p>}
 {op==='login'&&<>{availability}{devices.length===1?<p>{devices[0].name}</p>:<label>이 기기의 도서관<select value={device} onChange={e=>{setPin('');setDevice(e.target.value)}}>{devices.map((d,i)=><option key={d.id} value={d.id}>{d.name} · {i+1}</option>)}</select></label>}</>}
 {['link','create'].includes(op)&&<label>도서관 이름 (선택)<input autoComplete="off" placeholder="나의 도서관" maxLength={60} value={name} onChange={e=>setName(e.target.value)}/></label>}
 {legacy&&<><p>{op==='link'?'처음 한 번만 이메일 계정을 확인하고 기록을 백업합니다. 다음부터 이 기기에서는 4자리 비밀번호로 입장합니다.':'기존 기기와 복구 키가 모두 해제됩니다.'}</p><label>기존 이메일<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>기존 비밀번호<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label></>}
 {['pair','reset'].includes(op)&&<RecoveryInput value={key} setValue={setKey}/>}
 {op==='reset'&&<p>모든 기기 연결과 이전 복구 키가 해제됩니다.</p>}
 {op!=='email'&&<PinFields key={op} pin={pin} setPin={setPin} confirm={again} setConfirm={issuing?setAgain:null}/>}
 {!unlocking&&<button className="enter-manor" disabled={op!=='email'&&(!local&&!ready||pin.length!==4||issuing&&again.length!==4)}>{op==='email'&&reader.simple?'입장하기':labels[op]}</button>}</form>}
 {error&&<p role="alert">{error}</p>}
 {ready&&['email','create'].includes(op)&&<button className="door-link" onClick={()=>switchTo('link')}>기존 도서관 연결</button>}
 {op==='login'&&<button className="door-link" onClick={()=>switchTo('access')}>다른 기기 연결 · 번호 재설정</button>}
 {db&&quick&&op!=='access'&&<button className="door-link" onClick={guest}>로그인 없이 이 기기의 서가 열기</button>}
 </section>}
 </main>
}

export function RecoveryInput({value,setValue}){
 const [error,setError]=useState('')
 return <div className="recovery-input">
  <label>복구 키<input type="password" autoComplete="off" value={value} onChange={e=>{setError('');setValue(e.target.value)}}/></label>
  <label>복구 키 파일로 입력<input type="file" accept=".txt,text/plain" onChange={async e=>{
   const file=e.target.files[0];e.target.value='';if(!file)return
   setValue('');setError('')
   try{
    const key=file.size<=1024?cleanKey(await file.text()):''
    if(!validKey(key))throw Error()
    setValue(key)
   }catch{setError('복구 키를 저장한 텍스트 파일을 선택하세요.')}
  }}/></label>
  {error&&<p role="alert">{error}</p>}
 </div>
}
