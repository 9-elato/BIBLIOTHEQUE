import {reloadCameraSettings} from './cameraPreferences.js'
import {describeBackup,readBackup} from './recordBackup.js'
import {RECORD_KEYS} from './recordStorage.js'
import {openVault,recordSnapshot,applySnapshot} from './recordStorage.js'
import {mergeRecords} from './recordMerge.js'
import {recordReviewer} from './recordReview.js'
import {reloadInterface} from './interfacePreferences.js'

const encoder=new TextEncoder()
const hex=arr=>Array.from(arr,v=>v.toString(16).padStart(2,'0')).join('')
const bytes=str=>Uint8Array.from(str.match(/../g),x=>parseInt(x,16))
export const randomKey=()=>hex(crypto.getRandomValues(new Uint8Array(32)))
export const cleanKey=s=>s.replace(/[\s-]/g,'').toLowerCase()
export const validKey=k=>/^[a-f0-9]{64}$/.test(k||'')
export async function pinProof(pin){
 if(!/^\d{4}$/.test(pin))throw Error('숫자 4자리를 입력하세요.')
 return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode('manor-pin-v1:'+pin))))
}
const devicesKey='manor-devices-v1'
export function remembered(){
 try{return JSON.parse(localStorage.getItem(devicesKey)||'[]').filter(d=>validKey(d.device)&&d.id)}catch{return []}
}
export function remember(item){
 const rows=remembered().filter(d=>d.id!==item.id)
 // Do not persist PINs, session tokens, recovery codes or vault keys.
 localStorage.setItem(devicesKey,JSON.stringify([{id:item.id,name:item.name,device:item.device},...rows]))
}
const messages={invalid:'접속 정보가 맞지 않습니다. 연결된 기기와 번호를 확인하세요.',linked:'이미 연결된 계정입니다. 등록한 기기에서는 접속 번호를 입력하고, 새 기기는 복구 키로 연결하세요.',expired:'접속이 만료되었거나 이 기기의 연결이 해제되었습니다.',locked:'입력 오류가 5회 누적되어 15분 동안 잠겼습니다.',limit:'생성 요청이 많습니다. 한 시간 뒤 다시 시도하세요.',conflict:'다른 기기에서 기록이 변경되었습니다. 동기화 후 다시 시도하세요.',payload:'저장 용량 또는 기록 형식을 확인하세요.'}
export async function call(db,op,args){
 if(!db)throw Error('도서관 서버가 연결되지 않았습니다. 둘러보기로 시작할 수 있습니다.')
 const {data,error}=await db.rpc('manor_access',{op,args}).abortSignal(AbortSignal.timeout(20000))
 if(error)throw Object.assign(Error(error.code==='PGRST202'?'간편 입장 서버 준비가 필요합니다. 기존 기록은 유지됩니다.':'서버와 통신할 수 없습니다. 연결을 확인해 주세요.'),{code:error.code})
 if(!data||data.error)throw Object.assign(Error(messages[data?.error]||'도서관 요청에 실패했습니다.'),{code:data?.error})
 return data
}
const aes=key=>crypto.subtle.importKey('raw',bytes(key),'AES-GCM',false,['encrypt','decrypt'])
export async function seal(key,value){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const body=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await aes(key),encoder.encode(JSON.stringify(value))))
 const pieces=[]
 for(let i=0;i<body.length;i+=24576)pieces.push(btoa(String.fromCharCode(...body.subarray(i,i+24576))))
 return JSON.stringify({format:'manor-v1',iv:hex(iv),data:pieces.join('')})
}
export async function unseal(key,input){
 const box=JSON.parse(input)
 if(box.format!=='manor-v1'||!validKey(key))throw Error('백업 형식과 키를 확인하세요.')
 const body=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(box.iv)},await aes(key),Uint8Array.from(atob(box.data),x=>x.charCodeAt(0)))
 return JSON.parse(new TextDecoder().decode(body))
}
export function download(filename,content){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type:'application/octet-stream'}))
 a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
export async function backup(id,records,key){
 const data=await seal(key,{id,records})
 if(JSON.stringify((await unseal(key,data)).records)!==JSON.stringify(records))throw Error('백업 검증에 실패했습니다.')
 download('my-library-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json',data)
}
// Both first-time setup routes back up the authenticated owner's records before linking.
export async function linkAccount(db,userId,args){
 const row=await db.from('account_records').select('payload').eq('user_id',userId).maybeSingle()
 if(row.error)throw Error('원본 기록을 확인하지 못했습니다. 연결을 중단했습니다.')
 await backup(userId,row.data?.payload||{},args.newRecovery)
 return call(db,'link',args)
}
export function checkRecords(payload){
 if(!payload||typeof payload!=='object'||Array.isArray(payload)||Object.values(payload).some(v=>typeof v!=='string'))throw Error('기록을 해석할 수 없습니다. 원본을 보존합니다.')
 for(const k of ['mll-personal-books-v1','mll-library-archive-v1','mll-private-book-notes-v1','mll-editor-drafts']){
  if(payload[k]!==undefined){const obj=JSON.parse(payload[k]);if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error('서가 기록 형식을 확인하세요.')}
 }
 return payload
}
const same=(a,b)=>Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k])
// One serialized writer per tab. The server rejects stale revisions across devices.
export async function startManor(db,auth,report,lock){
 const {id,ticket,vaultKey}=auth
 const api=(op,args={})=>call(db,op,{...args,ticket})
 const first=await api('read')
 const reviewer=recordReviewer()
 let base=checkRecords(first.payload),rev=first.revision,alive=true,queue=Promise.resolve(),timer,dirty=false,serial=0
 const pending='manor-pending:'+id+':'+auth.deviceId
 let pendingValue=localStorage.getItem(pending)
 let restored=base
 if(pendingValue){
  const {before,after}=await unseal(vaultKey,pendingValue)
  // Recheck pending edits against the latest server copy, including same-field conflicts.
  base=checkRecords(before);restored=checkRecords(after);rev=-1
 }
 openVault(id,restored);reloadInterface();reloadCameraSettings()
 const stop=()=>{alive=false;reviewer.clear();clearTimeout(timer);clearInterval(poll);window.removeEventListener('library-records-dirty',changed);window.removeEventListener('online',wake);window.removeEventListener('offline',offline);document.removeEventListener('visibilitychange',wake);window.removeEventListener('beforeunload',warn)}
 const offline=()=>report('인터넷 연결 끊김 · 다시 연결하면 저장을 시도합니다.')
 const warn=e=>{if(dirty){e.preventDefault();e.returnValue=true}}
 async function cycle(){
  if(!alive)return false
  try{
   for(let tries=0;tries<3;tries++){
    const read=await api('read',{revision:rev})
    if(!alive)return false
    const remote=read.payload===null?base:checkRecords(read.payload)
    const before=recordSnapshot()
    const merged=same(remote,base)?before:same(before,base)?remote:reviewer.merge(base,before,remote)
    let next=read.revision
    if(!same(merged,remote)){
     try{next=(await api('save',{revision:next,payload:merged})).revision}
     catch(e){if(e.code==='conflict')continue;throw e}
    }
    if(!alive)return false
    const now=recordSnapshot()
    const result=same(now,before)?merged:mergeRecords(before,now,merged)
    if(!same(now,result)){
     applySnapshot(result)
     if(result['mll-interface-v1']!==now['mll-interface-v1'])reloadInterface()
     if(result['mll-camera-v2']!==now['mll-camera-v2'])reloadCameraSettings()
    }
    base=merged;rev=next;reviewer.clear()
    if(!same(result,merged)){changed();continue}
    dirty=false;serial++
    if(pendingValue&&localStorage.getItem(pending)===pendingValue)localStorage.removeItem(pending)
    pendingValue=null
    report('서버 저장 확인 · '+new Date().toLocaleTimeString('ko-KR'))
    return true
   }
   throw Error(messages.conflict)
  }catch(e){
   if(!alive)return false
   if(dirty&&e.code!=='expired')await cache(serial)
   if(e.code==='expired'){if(dirty)await cache(serial);stop();lock(e.message);return false}
   report('서버 저장 대기 · '+e.message)
   return false
  }
 }
 const sync=()=>queue=queue.then(cycle,cycle)
 function changed(){
  if(!alive)return
  const n=++serial
  dirty=true;report('변경 사항 · 서버 저장 대기')
  clearTimeout(timer)
  timer=setTimeout(()=>{cache(n);sync()},650)
 }
 async function cache(n){
  try{
   const encrypted=await seal(vaultKey,{before:base,after:recordSnapshot()})
   if(serial===n&&dirty){
    localStorage.setItem(pending,encrypted)
    pendingValue=encrypted
   }
  }catch{if(dirty)report('기기의 임시 저장 공간이 부족합니다. 서버 저장 완료 전에는 닫지 마세요.')}
 }
 function wake(){if(dirty)cache(serial);sync()}
 const poll=setInterval(()=>{if(document.visibilityState==='visible')sync()},15000)
 window.addEventListener('library-records-dirty',changed);window.addEventListener('online',wake)
 window.addEventListener('offline',offline);document.addEventListener('visibilitychange',wake);window.addEventListener('beforeunload',warn)
 if(pendingValue){dirty=true;sync()}
 else report('서버 기록 확인 완료')
 return {id,name:auth.name,catalog:auth.catalog,linked:auth.linked,deviceId:auth.deviceId,api,sync,stop,
  // The garden is local only. Keep the active account's key inside this session.
  garden:{
   seal(rows){if(!alive)throw Error('세션이 끝났습니다.');return seal(vaultKey,rows)},
   open(raw){if(!alive)throw Error('세션이 끝났습니다.');return unseal(vaultKey,raw)}
  },
  async share(method,args){
   if(!auth.linked||!['publish_shared_catalog','open_owner_notes','revoke_shared_catalog'].includes(method))throw Error('공유한 계정으로 입장하세요.')
   const {data,error}=await db.rpc(method,{...args,p_ticket:ticket})
   if(error)throw Error(error.code==='PGRST202'?'공유 서버 설정을 업데이트해 주세요.':'공유 서가를 확인하지 못했습니다.')
   return data
  },
  analyze:body=>db.functions.invoke('book-analysis',{body:{...body,ticket}}),
  async logout(){
   if(dirty&&!(await sync()))throw Error('서버 저장을 확인할 수 없습니다. 연결과 수정본 비교를 확인하세요.')
   await api('logout');stop();location.reload()
  },
  async restore(file,recovery){
   const raw=await file.text()
   const value=await unseal(vaultKey,raw).catch(()=>unseal(recovery,raw))
   if(value.id!==id)throw Error('다른 도서관의 백업입니다.')
   checkRecords(value.records)
   const known=Object.fromEntries(Object.entries(value.records).filter(([key])=>RECORD_KEYS.includes(key)))
   if(Object.keys(known).length)readBackup(JSON.stringify({records:known,account:id}),id)
   if(!await sync())throw Error('동기화가 필요합니다.')
   const initialRev=rev
   const restored={...base,...value.records}
   if(!confirm('현재 기록 · '+describeBackup({records:base})+'\n복원할 파일 · '+describeBackup(value)+'\n현재 상태를 백업한 뒤 파일에 있는 기록 묶음을 교체할까요? 파일에 없는 묶음은 그대로 둡니다.'))return
   await backup(id,base,vaultKey)
   const restore=async()=>{
    if(!alive||dirty||initialRev!==rev)throw Error('현재 기록이 바뀌었습니다. 다시 확인 후 복원해 주세요.')
    await api('restore',{recovery,revision:rev,payload:restored})
    stop();localStorage.removeItem(pending);location.reload()
   }
   queue=queue.then(restore);await queue
  },backup:()=>backup(id,recordSnapshot(),vaultKey)}
}
