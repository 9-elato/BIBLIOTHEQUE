import React,{useState} from 'react'
import {backup,call,cleanKey,download,randomKey,remember,remembered,pinProof,startManor,validKey} from './manorAccess.js'
import {report} from './AccountSync.jsx'
import {resolvedSeason} from './seasonPalette.js'
import {reducedMotion} from './interfacePreferences.js'

const SharedShelf=React.lazy(()=>import('./SharedShelfEntrance.jsx'))
const labels={email:'기존 이메일로 입장',create:'새 도서관 만들기',login:'저택에 입장하기',link:'기존 도서관 연결',pair:'다른 기기 연결',reset:'복구 키로 PIN 재설정',relink:'기존 계정으로 재설정'}
export function PinFields({pin,setPin,confirm,setConfirm}){
 const [second,setSecond]=useState(false)
 const repeat=!!setConfirm
 React.useEffect(()=>{if(!pin&&!confirm)setSecond(false)},[pin,confirm])
 const field=(v,set,label,again)=><label>{label}<input type="password" autoComplete="off" inputMode="numeric" required maxLength="4" pattern="[0-9]{4}" value={v} placeholder="····" onFocus={()=>setSecond(again)} onChange={e=>{const next=e.target.value.replace(/\D/g,'');set(next);setSecond(again||repeat&&next.length===4)}}/></label>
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
// These coordinates follow the existing 16:9 estate render as it scales and crops.
const lamps=[[76,464],[171,465],[267,465],[84,568],[181,570],[370,465],[367,350],[374,581],[974,352],[972,472],[970,580],[1088,475],[1191,476],[1292,478],[1084,584],[1283,583]]
function ManorGarden(){
 const trees=React.useId().replace(/[^a-zA-Z0-9]/g,'')
 const id=name=>trees+name,paint=name=>'url(#'+id(name)+')'
 return <svg className="manor-garden" viewBox="-103 -17 1572 884" preserveAspectRatio="xMidYMid slice">
  <defs>
   <radialGradient id={id('light')}><stop stopColor="#ffd892" stopOpacity=".78"/><stop offset="1" stopColor="#ff9f30" stopOpacity="0"/></radialGradient>
   <linearGradient id={id('path')} x2="0" y2="1"><stop stopColor="#e0ba7a" stopOpacity=".43"/><stop offset="1" stopColor="#a69269" stopOpacity="0"/></linearGradient>
   <g id={id('cedar')}>
    <path d="M-3 0L0 -265L3 0Z"/>
    {Array.from({length:17},(_,i)=>{const w=8+i*3.5,y=i*13-260;return <path key={i} d={`M0 ${y-10} Q${w*.44} ${y+21} ${w} ${y+32}L${w*.63} ${y+29}L${w*.82} ${y+38}Q0 ${y+29} ${-w*.88} ${y+39}L${-w*.6} ${y+29}L${-w} ${y+32}Q${-w*.4} ${y+17} 0 ${y-10}Z`}/>})}
   </g>
  </defs>
  <path d="M-105 607Q335 650 665 638Q1000 651 1470 617V875H-105Z" className="garden-ground"/>
  <path d="M635 649H691L870 867H456Z" fill={paint('path')}/>
  {lamps.map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`} className="manor-lamp" style={{animationDelay:-1.3*i+'s'}}>
    <ellipse rx="58" ry="65" fill={paint('light')}/>
    <path d="M-12 26V-15A12 15 0 0 1 12 -15V26Z" fill="#ffd884"/>
    <path d="M-4 -28V26M4 -28V26M-12 2H12" stroke="#725335" strokeWidth="2"/>
   </g>)}
  {[1,-1].map(side=><g key={side} transform={`translate(${side===1?0:1360},0) scale(${side},1)`}>
   {[[40,666,1.55],[155,667,.62],[270,679,.47],[373,660,.39],[490,675,.47],[-64,714,2.55],[75,738,1.08],[203,736,.73],[324,764,.85]].map(([x,y,k],i)=><use key={i} href={'#'+id('cedar')} transform={`translate(${x} ${y}) scale(${k})`} fill={i<5?'var(--spruce)':'var(--pine)'}/>)}
   <path d="M-110 686Q170 676 464 714L538 867H-110Z" fill="var(--pine)"/>
   {[[561,657,.6],[498,702,1],[398,805,1.6]].map(([x,y,k],i)=><g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
    <circle cy="-44" r="46" fill={paint('light')}/><path d="M-2 0V-36L-8 -53L0 -61L8 -53L2 -36V0Z" fill="#241f19"/>
    <path d="M-5 -51H5L3 -40H-3Z" fill="#ffde94"/>
   </g>)}
  </g>)}
 </svg>
}
export function ManorSky(){
 const hour=new Date().getHours(),season=resolvedSeason('auto')
 const time=hour<6||hour>=20?'night':hour<10?'morning':hour<17?'day':'dusk'
 return <div className={'door-sky '+season+' '+time} aria-hidden="true"><div className="launch-backdrop"><ManorGarden/></div><div className="door-haze"/><div className="window-glow"/>{Array.from({length:16},(_,i)=><i key={i} style={{left:(i*17%101)+'%',animationDelay:-i*2.7+'s',animationDuration:12+i%7*1.9+'s'}}/>)}</div>
}
export function Desk(){
 return <div className="arrival-desk" aria-hidden="true"><div className="taper"/><div className="folio"><i/><i/></div><div className="nib">❧</div></div>
}
export default function ManorDoor({db,enter}){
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
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(''),[error,setError]=useState(''),[created,setCreated]=useState(null)
 React.useEffect(()=>{try{const note=sessionStorage.getItem('manor-session-notice');if(note){sessionStorage.removeItem('manor-session-notice');setOp('access');setError(note)}}catch{}},[])
 const legacy=['link','relink'].includes(op),issuing=['create','link','reset','relink'].includes(op)
 const switchTo=next=>{
  if(op==='shared'){
   const u=new URL(location.href);u.searchParams.delete('share');history.replaceState(history.state,'',u)
  }
  setOp(next);setError('');setPin('');setAgain('');setKey('');setPassword('')}
 const lock=message=>{try{sessionStorage.setItem('manor-session-notice',message)}catch{}location.reload()}
 async function finish(auth){
  setBusy('개인 서가와 독서 기록 · 문학 분석과 관계도 · 공간 설정')
  try{const manor=await startManor(db,auth,report,lock);enter({user:{id:manor.id},manor})}
  catch(e){setCreated(null);switchTo('login');setError('기록을 가져오지 못했습니다. 다시 입장해 주세요. '+e.message);setBusy('')}
 }
 async function submit(e){
  e.preventDefault();if(busy)return
  setError('');setBusy('도서관 열쇠 확인 중')
  try{
   if(!db)throw Error('서버 설정이 필요합니다. 둘러보기는 이용할 수 있습니다.')
   if(op==='email'){
    const {error}=await db.auth.signInWithPassword({email:email.trim(),password})
    setPassword('')
    if(error)throw Error('이메일과 비밀번호 또는 연결 상태를 확인하세요.')
    enter(null)
    return
   }
   if(!ready)throw Error('간편 입장 연결을 먼저 확인하세요.')
   if(issuing&&pin!==again)throw Error('접속 번호가 일치하지 않습니다.')
   if(['pair','reset'].includes(op)&&!validKey(cleanKey(key)))throw Error('복구 키 64자리를 확인해 주세요.')
   if(['create','link'].includes(op)&&!name.trim())throw Error('도서관 이름을 입력하세요.')
   const credential=op==='login'?devices.find(d=>d.id===device)?.device:randomKey(),newRecovery=issuing?randomKey():undefined
   if(!credential)throw Error('이 브라우저를 먼저 연결하세요.')
   localStorage.setItem('manor-storage-ok','1');localStorage.removeItem('manor-storage-ok')
   if(legacy){
    const {data,error}=await db.auth.signInWithPassword({email:email.trim(),password})
    setPassword('')
    if(error)throw Error('기존 계정의 이메일과 비밀번호를 확인해 주세요.')
    if(op==='link'){
     setBusy('기존 계정 백업과 복구 확인 중')
     const row=await db.from('account_records').select('payload').eq('user_id',data.user.id).maybeSingle()
     if(row.error)throw Error('원본 기록을 확인하지 못했습니다. 연결을 중단했습니다.')
     await backup(data.user.id,row.data?.payload||{},newRecovery)
    }
   }
   const auth=await call(db,op,{device:credential,proof:await pinProof(pin),name:name.trim(),label:(navigator.userAgentData?.platform||navigator.platform||'브라우저').slice(0,40),recovery:cleanKey(key),newRecovery})
   setPin('');setAgain('');setKey('')
   if(newRecovery)setCreated({auth,key:newRecovery})
   remember({...auth,device:credential});setDevices(remembered());setDevice(auth.id)
   if(!newRecovery)await finish(auth)
  }catch(e){setPin('');setAgain('');setError(e.message)}
  finally{if(legacy)await db.auth.signOut({scope:'local'}).catch(()=>{});setBusy('')}
 }
 const guest=()=>enter(null)
 const entry=()=>!db?guest():switchTo(ready&&devices.length?'login':'access')
 const availability=!ready&&db&&<div className="door-availability" role="status">
  {server==='checking'?'개인 도서관 연결 확인 중…':server==='missing'?'4자리 개인 접속은 준비 중입니다. 기존 기록은 아래에서 열 수 있습니다.':'개인 도서관 연결을 확인할 수 없습니다.'}
  {server!=='checking'&&<button className="door-link" onClick={()=>setRetry(n=>n+1)}>다시 확인</button>}
 </div>
 const option=(to,title,detail)=><button type="button" className="door-option" onClick={to==='guest'?guest:()=>switchTo(to)}><strong>{title}</strong><span>{detail}</span></button>
 if(op==='shared')return <React.Suspense fallback={<main className="game-launch" role="status">공유 서가를 열고 있습니다…</main>}><SharedShelf db={db} back={()=>switchTo('access')}/></React.Suspense>
 return <main className="game-launch manor-door" style={{'--launch-background':'url("'+import.meta.env.BASE_URL+'images/launch-manor.webp")'}} data-reduce-motion={reducedMotion()}>
 <ManorSky/><div className="launch-border"/><header className="launch-header"><span>MA PETITE BIBLIOTHÈQUE</span><span>THE MANOR</span></header>
 {busy?<section className="manor-card" role="status"><Desk/><p>{busy}</p></section>:created?<section className="manor-card"><RecoveryCard value={created.key} done={()=>finish(created.auth)}/>{error&&<p role="alert">{error}</p>}</section>:!op?<section className="invitation">
 <div className="gilt" aria-hidden="true">✦</div><h1>MY LITTLE<br/><strong>LIBRARY</strong></h1><p>A WORLD BETWEEN THE PAGES</p>
 <button className="enter-manor" onClick={entry}>저택에 입장하기</button>
 {db&&<><button className="door-link" onClick={()=>switchTo('access')}>이전 기록 이어가기</button>
 {ready&&<button className="door-link" onClick={()=>switchTo('create')}>새 도서관 만들기</button>}
 <button className="door-link" onClick={guest}>로그인 없이 둘러보기</button></>}
 </section>:<section className="manor-card">
 <button className="door-back" onClick={()=>switchTo(op==='access'?'':'access')}>{op==='access'?'← 처음으로':'← 입장 방법 선택'}</button>
 {op==='access'?<><h2>이전 기록 이어가기</h2>
 {availability}
 <div className="door-options">
 {ready&&devices.length>0&&option('login','4자리 접속 번호로 입장','이 기기에 연결한 개인 도서관')}
 {option('email','기존 이메일로 입장','예전에 이메일로 동기화한 서가와 개인 기록')}
 {option('shared','공유 번호로 열기','책·영화 목록 4자리 · 비공개 기록 6자리')}
 {option('guest','이 브라우저의 기록 열기','로그인 없이 이 기기에 저장한 기록')}
 {ready&&<>
 {option('link','기존 도서관 연결','기존 이메일 기록 그대로 4자리 접속 번호 설정')}
 {option('pair','다른 기기 연결','복구 키와 접속 번호로 이 브라우저 등록')}
 <details><summary>접속 번호를 잊으셨나요?</summary>
 {option('reset',labels.reset,'복구 키로 새 번호 발급')}
 {option('relink',labels.relink,'이미 연결한 이메일 계정으로 새 번호 발급')}
 </details>
 <button className="enter-manor" onClick={()=>switchTo('create')}>새 도서관 만들기</button></>}
 </div></>:<form onSubmit={submit}>
 <h2>{labels[op]}</h2>
 {op==='email'&&<p>전에 사용한 이메일과 비밀번호를 입력하세요. 기존 계정의 기록을 그대로 불러옵니다.</p>}
 {op==='create'&&<p>빈 서가로 시작합니다. 기존 이메일 기록을 이어 쓰려면 ‘기존 도서관 연결’을 선택하세요.</p>}
 {op==='pair'&&<p>처음에 보관한 복구 키와 현재 4자리 접속 번호를 입력하세요. 다음부터는 번호만 입력하면 됩니다.</p>}
 {op==='login'&&<label>이 기기의 도서관<select value={device} onChange={e=>setDevice(e.target.value)}>{devices.map((d,i)=><option key={d.id} value={d.id}>{d.name} · {i+1}</option>)}</select></label>}
 {['link','create'].includes(op)&&<label>도서관 이름<input autoComplete="off" required maxLength={60} value={name} onChange={e=>setName(e.target.value)}/></label>}
 {(legacy||op==='email')&&<>{legacy&&<p>{op==='link'?'기존 기록을 암호화해 백업하고 원본 계정에 연결합니다.':'기존 기기와 복구 키가 모두 해제됩니다.'}</p>}<label>기존 이메일<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>기존 비밀번호<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label></>}
 {['pair','reset'].includes(op)&&<RecoveryInput value={key} setValue={setKey}/>}
 {op==='reset'&&<p>모든 기기 연결과 이전 복구 키가 해제됩니다.</p>}
 {op!=='email'&&<PinFields key={op} pin={pin} setPin={setPin} confirm={again} setConfirm={issuing?setAgain:null}/>}
 <button className="enter-manor" disabled={op!=='email'&&(!ready||pin.length!==4||issuing&&again.length!==4)}>{op==='login'?'확인':labels[op]}</button></form>}
 {error&&<p role="alert">{error}</p>}
 {ready&&['email','create'].includes(op)&&<button className="door-link" onClick={()=>switchTo('link')}>기존 도서관 연결</button>}
 {op==='login'&&<button className="door-link" onClick={()=>switchTo('access')}>다른 기기 연결 · 번호 재설정</button>}
 </section>}
 <footer className="launch-footer"><span>AN INVITATION</span><span>당신을 위한 한 권의 세계</span></footer></main>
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
