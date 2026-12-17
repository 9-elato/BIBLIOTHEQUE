import {flushAccountRecords} from './AccountSync.jsx'
import {usePasswordLogin,PasswordFields} from './mobile/PasswordFields.jsx'
import React,{useState} from 'react'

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
 {!db&&<p role="status">서버 연결 준비 중입니다. Supabase 프로젝트와 계정을 만든 뒤 배포 설정을 연결하면 아래 입력란을 사용할 수 있습니다. 현재 기록은 이 브라우저에 저장됩니다.</p>}
 {session?.user?<><p>{session.user.email} · {owner?'서재 소유자':'개인 기록 계정'}</p><button disabled={busy} onClick={async()=>{setBusy(true);try{if(!await flushAccountRecords())throw Error('먼저 동기화를 완료해 주세요. 인터넷 연결이나 두 기기의 수정본을 확인하세요.');const {error}=await db.auth.signOut({scope:'local'});if(error)throw error;location.reload()}catch(error){setMessage(error.message)}finally{setBusy(false)}}}>로그아웃</button></>:<form className="login" onSubmit={login}>
 <PasswordFields login={reader} disabled={!db||busy}/>
 <button className="accent" disabled={!db||busy}>{busy?'로그인 중…':'계정 로그인'}</button>
 <p className="help-text">공용 기기에서는 이메일을 저장하지 마세요.</p>
 </form>}{message&&<p role="alert">{message}</p>}</section>
}
