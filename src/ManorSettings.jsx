import React,{useEffect,useRef,useState} from 'react'
import {BackupContents} from './BackupPanel.jsx'
import RecordReview from './RecordReview.jsx'
import BrowserRecordImport from './BrowserRecordImport.jsx'
import {PinFields,RecoveryCard,RecoveryInput} from './ManorDoor.jsx'
import {randomKey,cleanKey,validKey,validPassword,browserHandle} from './manorAccess.js'
import {RecordSaveStatus} from './AccountSync.jsx'
import {hasBrowserLock,setBrowserLock} from './mobile/browserLock.js'

function BrowserLockSettings(){
 const [old,previous]=useState(''),[pin,change]=useState(''),[again,repeat]=useState('')
 const [busy,wait]=useState(false),[status,tell]=useState('')
 const locked=hasBrowserLock()
 async function submit(e){
  e.preventDefault()
  if(busy)return
  wait(true)
  try{
   if(pin!==again)throw Error('비밀번호가 일치하지 않습니다.')
   await setBrowserLock(pin,old)
   tell('다음부터 이 브라우저에서 4자리 비밀번호로 입장합니다.')
  }catch(e){tell(e.message)}
  finally{previous('');change('');repeat('');wait(false)}
 }
 return <details><summary>4자리 비밀번호 {locked?'변경':'설정'}</summary>
  <p>이 브라우저의 입장 화면을 잠급니다. 다른 기기와 동기화되지 않으며 분실 시 복구할 수 없습니다.</p>
  <form onSubmit={submit}><fieldset disabled={busy}>
   {locked&&<label>현재 비밀번호<input type="password" autoComplete="off" inputMode="numeric" required pattern="[0-9]{4}" maxLength={4} value={old} onChange={e=>previous(e.target.value)}/></label>}
   <PinFields pin={pin} setPin={change} confirm={again} setConfirm={repeat}/>
   <button disabled={pin.length!==4||again.length!==4}>비밀번호 저장</button>
  </fieldset></form>
  <p role="status">{status}</p>
 </details>
}

export default function ManorSettings({manor,db}){
 const [key,setKey]=useState(''),[pin,setPin]=useState(''),[again,setAgain]=useState(''),[next,setNext]=useState('')
 const [devices,setDevices]=useState([]),[busy,setBusy]=useState(false),[status,setStatus]=useState(''),[file,setFile]=useState()
 const resetDialog=useRef()
 useEffect(()=>{if(next)resetDialog.current?.showModal()},[next])
 if(!manor)return <section><h3>{db?'둘러보기':'이 기기의 서가'}</h3>
  {db?<p>이 브라우저에 기록합니다. 개인 도서관을 만들거나 기존 계정에 연결하려면 처음 화면으로 돌아가세요.</p>:<BrowserLockSettings/>}
  <button onClick={()=>location.reload()}>처음 화면으로</button></section>
 async function run(fn){
  if(busy)return
  setBusy(true);setStatus('')
  try{await fn()}catch(e){setStatus(e.message||'키와 백업 파일을 확인하세요.')}finally{setBusy(false)}
 }
 const recovery=cleanKey(key)
 const list=async()=>setDevices((await manor.api('devices')).devices||[])
 const reset=async()=>{
  if(!validPassword(pin)||pin!==again||!validKey(recovery))throw Error('복구 키와 새 비밀번호 6자리를 확인하세요.')
  if(!confirm('모든 기기의 연결이 해제되고 새 복구 키가 발급됩니다. 진행할까요?'))return
  if(!await manor.sync())throw Error('서버 저장을 먼저 확인하세요.')
  const newRecovery=randomKey()
  await manor.api('reset',{username:manor.username,password:pin,recovery,newRecovery,device:browserHandle(),label:navigator.platform})
  manor.stop();setNext(newRecovery);setKey('');setPin('');setAgain('')
 }
 return <section className="manor-settings"><h3>{manor.name}</h3>
 <p>{manor.linked?'기존 계정의 원본 기록에 연결됨':'개인 도서관 · 이 기기 연결됨'}</p>
 <p>다른 기기에서도 아이디 <strong>{manor.username}</strong>와 6자리 비밀번호로 입장할 수 있습니다.</p>
 <RecordSaveStatus/>
 <RecordReview sync={manor.sync}/>
 <fieldset disabled={busy||!!next}><button onClick={()=>run(()=>manor.sync())}>지금 동기화</button>
 <BrowserRecordImport sync={manor.sync} manor={manor} db={db}/>
 <details><summary>암호화 백업 저장</summary><BackupContents/><p>개인 기록, 편지 본문과 수집 기록을 포함합니다. 다른 계정, 공용 원본과 기기의 전자책 파일은 제외합니다.</p><button onClick={()=>run(()=>manor.backup())}>암호화 백업 저장</button></details>
 <button onClick={()=>run(()=>manor.logout())}>로그아웃</button>
 <details><summary>비밀번호 변경 · 복원 · 기기 관리</summary>
 <p>비밀번호 변경, 기록 복원, 기기 해제에는 복구 키가 필요합니다.</p>
 <RecoveryInput value={key} setValue={setKey}/>
 <details><summary>6자리 비밀번호 변경</summary>
 <PinFields digits={6} pin={pin} setPin={setPin} confirm={again} setConfirm={setAgain}/>
 <button disabled={!validPassword(pin)||pin!==again||!validKey(recovery)} onClick={()=>run(reset)}>비밀번호 변경 및 복구 키 교체</button></details>
 <details><summary>백업에서 복원</summary><input type="file" accept=".json" onChange={e=>setFile(e.target.files[0])}/>
 <button disabled={!file||!validKey(recovery)} onClick={()=>run(()=>manor.restore(file,recovery))}>검증 후 복원</button></details>
 <button onClick={()=>run(list)}>연결된 기기 확인</button>
 {devices.map(d=><p key={d.id}>{d.label} · {new Date(d.seen).toLocaleString('ko-KR')} {d.id===manor.deviceId?'이 기기':<button onClick={()=>run(async()=>{if(!validKey(recovery))throw Error('기기 해제에는 복구 키를 입력하세요.');if(!confirm('선택한 기기의 접속을 해제할까요?'))return;await manor.api('revoke',{id:d.id,recovery});await list()})}>연결 해제</button>}</p>)}
 </details></fieldset>{status&&<p role="alert">{status}</p>}
 {next&&<dialog ref={resetDialog} className="manor-reset" onCancel={e=>e.preventDefault()} onKeyDown={e=>e.stopPropagation()}><RecoveryCard value={next} done={()=>location.reload()}/></dialog>}
 </section>
}
