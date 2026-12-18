import {flushAccountRecords} from './AccountSync.jsx'
import {usePasswordLogin,PasswordFields} from './mobile/PasswordFields.jsx'
import React,{useState} from 'react'
import {call,linkAccount,randomKey,remember,remembered,pinProof} from './manorAccess.js'
import {PinFields,RecoveryCard} from './ManorDoor.jsx'

function SetupPin({db,id}){
 const [open,show]=useState(false),[pin,setPin]=useState(''),[again,setAgain]=useState('')
 const [busy,wait]=useState(false),[error,fail]=useState(''),[key,setKey]=useState('')
 const dialog=React.useRef()
 React.useEffect(()=>{if(key)dialog.current?.showModal()},[key])
 if(key)return <dialog className="manor-reset" onKeyDown={e=>e.stopPropagation()} ref={dialog} onCancel={e=>e.preventDefault()}>
  <RecoveryCard value={key} done={()=>setKey('')}/>
  {error&&<p role="alert">{error}</p>}
 </dialog>
 if(remembered().some(item=>item.id===id))return <p>이 기기에 연결된 서가입니다. 다음부터 4자리 비밀번호로 입장하세요.</p>
 async function submit(e){
  e.preventDefault()
  if(busy)return
  wait(true);fail('')
  try{
   if(pin!==again)throw Error('비밀번호가 일치하지 않습니다.')
   await call(db,'status',{})
   if(!await flushAccountRecords())throw Error('먼저 기록 동기화를 완료해 주세요.')
   const device=randomKey(),newRecovery=randomKey()
   const auth=await linkAccount(db,id,{device,newRecovery,name:'나의 도서관',label:navigator.platform,proof:await pinProof(pin)})
   setKey(newRecovery)
   try{remember({...auth,device})}
   catch{fail('기기 등록을 저장하지 못했습니다. 복구 키를 보관하고 다른 기기 연결로 입장하세요.')}
   // The email session stays in use until the next visit.
   await call(db,'logout',{ticket:auth.ticket}).catch(()=>{})
  }catch(e){fail(e.code==='invalid'?'홈의 4자리 설정에서 계정을 다시 확인해 주세요.':e.message)}
  finally{wait(false);setPin('');setAgain('')}
 }
 return <details open={open} onToggle={e=>show(e.currentTarget.open)}>
  <summary>4자리 비밀번호 설정</summary>
  {open&&<form onSubmit={submit}>
   <p>이 계정의 기록을 백업하고 이 기기에 연결합니다. 다음 입장부터 번호만 입력하세요.</p>
   <fieldset disabled={busy}>
    <PinFields pin={pin} setPin={setPin} confirm={again} setConfirm={setAgain}/>
    <button disabled={pin.length!==4||again.length!==4}>{busy?'연결 중…':'비밀번호 저장'}</button>
   </fieldset>
   {error&&<p role="alert">{error}</p>}
  </form>}
 </details>
}

export default function AccountSettings({db,session,owner}){
 const reader=usePasswordLogin()
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('')
 async function login(event){
  event.preventDefault();if(!db||busy)return
  setBusy(true);setMessage('')
  try{await reader.authenticate(db)}
  catch(error){setMessage(error.message==='Invalid login credentials'?'이메일 또는 비밀번호를 확인해 주세요.':error.message)}
  finally{setBusy(false)}
 }
 return <section className="account-settings"><h3>계정 로그인</h3>
 <p>이메일로 동기화하던 서가와 개인 기록을 엽니다. 소유자가 공개 서재 관리로 전환할 때만 책 정보가 공개됩니다.</p>
 {db&&session?.user&&<SetupPin db={db} id={session.user.id} key={session.user.id}/>}
 {!db&&<p role="status">서버 연결 준비 중입니다. Supabase 프로젝트와 계정을 만든 뒤 배포 설정을 연결하면 아래 입력란을 사용할 수 있습니다. 현재 기록은 이 브라우저에 저장됩니다.</p>}
 {session?.user?<><p>{session.user.email} · {owner?'서재 소유자':'개인 기록 계정'}</p><button disabled={busy} onClick={async()=>{setBusy(true);try{if(!await flushAccountRecords())throw Error('먼저 동기화를 완료해 주세요. 인터넷 연결이나 두 기기의 수정본을 확인하세요.');const {error}=await db.auth.signOut({scope:'local'});if(error)throw error;location.reload()}catch(error){setMessage(error.message)}finally{setBusy(false)}}}>로그아웃</button></>:<form className="login" onSubmit={login}>
 <PasswordFields login={reader} disabled={!db||busy}/>
 <button className="accent" disabled={!db||busy}>{busy?'로그인 중…':'계정 로그인'}</button>
 <p className="help-text">공용 기기에서는 이메일을 저장하지 마세요.</p>
 </form>}{message&&<p role="alert">{message}</p>}</section>
}
