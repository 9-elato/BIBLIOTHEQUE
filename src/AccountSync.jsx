import RecordReview from './RecordReview.jsx'
import {recordReviewer} from './recordReview.js'
import {reloadCameraSettings} from './cameraPreferences.js'
import {reloadInterface} from './interfacePreferences.js'
import BrowserRecordImport from './BrowserRecordImport.jsx'
import {RefreshCw,Download} from 'lucide-react'
import './recordActions.css'
import React,{useEffect,useState} from 'react'
import {guestSnapshot,RECORD_KEYS,applySnapshot,recordAccount,recordSnapshot,setRecordAccount} from './recordStorage'
import {mergeRecords} from './recordMerge'
const sameRecords=(a,b)=>Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k])
export const flushAccountRecords=()=>runSync()
let runSync=()=>{},status='로그인하면 같은 계정의 기록이 연동됩니다.'
export function report(text){status=text;window.dispatchEvent(new Event('library-sync-status'))}
export function RecordSaveStatus(){
 const [text,setText]=useState(()=>recordAccount()?status:'이 브라우저에만 저장')
 useEffect(()=>{const update=()=>setText(recordAccount()?status:'이 브라우저에만 저장'),dirty=()=>setText(recordAccount()?'변경 사항 · 서버 저장 대기':'이 브라우저에만 저장');window.addEventListener('library-sync-status',update);window.addEventListener('library-records-dirty',dirty);return()=>{window.removeEventListener('library-sync-status',update);window.removeEventListener('library-records-dirty',dirty)}},[])
 return <p className="record-save-status" role="status">{text}</p>
}
export function SyncStatus(){
 const [text,setText]=useState(status)
 useEffect(()=>{
  const fn=()=>setText(status)
  window.addEventListener('library-sync-status',fn)
  return()=>window.removeEventListener('library-sync-status',fn)
 },[])
 const backup=()=>{
  const account=recordAccount()
  const payload={account,records:account?recordSnapshot():guestSnapshot(),...(!account?{legacyBooks:localStorage.getItem('virtual-library-v1')}:{})}
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}))
  a.href=url;a.download='library-records-backup.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <section className="sync-card">
  <h3>기기 간 기록 동기화</h3>
  <p role="status">{text}</p>
  <p>같은 계정으로 입장하면 서가, 독서·영화 기록, 문학 분석, 편지와 공간 설정이 이어집니다. 공유 서가에서 쓴 기록은 해당 공유 번호로 열어 주세요.</p>
  <RecordReview sync={flushAccountRecords}/>
  <div className="sync-actions">
   {recordAccount()&&<>
    <button type="button" className="record-action record-action-primary" onClick={flushAccountRecords}><RefreshCw aria-hidden="true"/>지금 동기화</button>
    <BrowserRecordImport sync={flushAccountRecords}/>
   </>}
   <button type="button" className="record-action" onClick={backup}><Download aria-hidden="true"/>전체 기록 백업 (편지 본문 포함)</button>
  </div>
 </section>
}
export default function AccountSync({db,children,renderPending=false}){
 const [session,setSession]=useState(undefined),[hydrated,setHydrated]=useState(''),[startupError,setStartupError]=useState(''),[startupWarning,setStartupWarning]=useState(''),[attempt,setAttempt]=useState(0)
 useEffect(()=>{
  setStartupError('')
  if(!db){setRecordAccount('');setSession(null);report('서버 연결 설정이 없습니다. 현재 브라우저에만 저장됩니다.');return}
  let live=true,received=false
  const timer=setTimeout(()=>{if(live&&!received)setStartupError('로그인 상태 확인이 지연되고 있습니다. 연결을 확인하고 다시 시도해 주세요.')},20000)
  db.auth.getSession().then(({data,error})=>{
   if(!live||received)return
   clearTimeout(timer)
   if(error){setStartupError('로그인 상태 확인 실패: '+error.message);return}
   setRecordAccount(data.session?.user?.id);setSession(data.session);setStartupError('')
  }).catch(error=>{if(live&&!received){clearTimeout(timer);setStartupError('로그인 상태 확인 실패: '+error.message)}})
  const {data:{subscription}}=db.auth.onAuthStateChange((_,s)=>{if(!live)return;received=true;clearTimeout(timer);setRecordAccount(s?.user?.id);setSession(s);setStartupError('')})
  return()=>{live=false;clearTimeout(timer);subscription.unsubscribe()}
 },[db,attempt])
 useEffect(()=>{
  const reviewer=recordReviewer()
  reloadInterface();reloadCameraSettings()
  const id=session?.user?.id;if(!db||!id){if(db)report('로그인이 필요합니다. 로그아웃 상태의 기록은 이 브라우저에만 저장됩니다.');return}
  setStartupWarning('')
  let disposed=false,running,timer,lastRevision=-1,lastRemote={};const baseKey=`library-sync-base:${id}`
  const hydrationTimer=setTimeout(()=>{if(!disposed){setStartupWarning('서버 응답이 늦어 이 계정의 기기 내 기록으로 준비했습니다. 동기화는 연결 후 계속됩니다.');setHydrated(id)}},20000)
  const active=()=>!disposed&&recordAccount()===id
  async function sync(){
   if(!active()||document.visibilityState==='hidden')return false
   if(running)return running
   running=navigator.locks?navigator.locks.request(`library-sync:${id}`,cycle):cycle()
   try{return await running}finally{running=null}
  }
  async function cycle(){
   if(!active())return
   report('기록을 동기화하고 있습니다…')
   try{
    for(let attempt=0;attempt<4;attempt++){
     let {data,error}=await db.from('account_records').select('revision').eq('user_id',id).maybeSingle();if(!active())return;if(error)throw error
     if((data?.revision||0)!==lastRevision){const full=await db.from('account_records').select('revision,payload').eq('user_id',id).maybeSingle();if(!active())return;if(full.error)throw full.error;data=full.data;lastRevision=data?.revision||0;lastRemote=data?.payload||{}}
     // Preserve server-only fields when a legacy client cannot store them locally.
     const known=payload=>Object.fromEntries(Object.entries(payload).filter(([k])=>RECORD_KEYS.includes(k)))
     const remote=known(lastRemote),base=known(JSON.parse(localStorage.getItem(baseKey)||'{}')),before=recordSnapshot(),merged=reviewer.merge(base,before,remote)
     const payload={...Object.fromEntries(Object.entries(lastRemote).filter(([k])=>!RECORD_KEYS.includes(k))),...merged}
     let accepted=true
     if(!sameRecords(merged,remote)){const result=await db.rpc('save_account_records',{expected_revision:lastRevision,new_payload:payload});if(!active())return;if(result.error)throw result.error;accepted=result.data===true;if(accepted){lastRevision++;lastRemote=payload}}
     if(!accepted)continue
     // Preserve edits made while the request was in flight, including reading seconds.
     const now=recordSnapshot(),rebased=mergeRecords(before,now,merged)
     if(!sameRecords(now,rebased)){
      localStorage.setItem(`library-sync-backup:${id}`,JSON.stringify({at:new Date().toISOString(),records:now}))
      applySnapshot(rebased)
      if(rebased['mll-interface-v1']!==now['mll-interface-v1'])reloadInterface()
      if(rebased['mll-camera-v2']!==now['mll-camera-v2'])reloadCameraSettings()
     }
     localStorage.setItem(baseKey,JSON.stringify(merged));reviewer.clear()
     setStartupWarning('');report(sameRecords(rebased,merged)?'동기화 완료 · '+new Date().toLocaleTimeString():'새 기록 저장됨 · 다음 동기화 대기')
     return sameRecords(rebased,merged)
    }
    throw Error('다른 기기에서 수정 중입니다. 잠시 후 다시 시도합니다.')
   }catch(e){if(active()){setStartupWarning('이 계정의 기기 내 기록을 사용합니다. 동기화 대기: '+e.message);report('동기화 대기 · 로컬 기록 보존 중. '+e.message)}}finally{clearTimeout(hydrationTimer);if(active())setHydrated(id)}
  }
  const schedule=()=>{report('이 기기에 저장 · 서버 동기화 대기');clearTimeout(timer);timer=setTimeout(sync,1500)},wake=()=>sync(),otherTab=e=>{if(e.key?.startsWith(`library-account:${id}:`)){window.dispatchEvent(new Event('library-records-updated'));schedule()}}
  runSync=sync;sync();const interval=setInterval(sync,15000)
  window.addEventListener('storage',otherTab);window.addEventListener('library-records-dirty',schedule);window.addEventListener('online',wake);window.addEventListener('focus',wake);document.addEventListener('visibilitychange',wake)
  return()=>{disposed=true;reviewer.clear();clearTimeout(hydrationTimer);clearTimeout(timer);clearInterval(interval);runSync=()=>{};window.removeEventListener('storage',otherTab);window.removeEventListener('library-records-dirty',schedule);window.removeEventListener('online',wake);window.removeEventListener('focus',wake);document.removeEventListener('visibilitychange',wake)}
 },[db,session?.user?.id])
 const ready=session!==undefined&&(!session?.user?.id||hydrated===session.user.id)
 const startup={ready,error:startupError,warning:startupWarning,retry:()=>setAttempt(v=>v+1)}
 return renderPending||ready?<React.Fragment key={session?.user?.id||'guest'}>{children(session,startup)}</React.Fragment>:<p role="status">{startupError||'기록을 준비하고 있습니다…'}</p>
}
