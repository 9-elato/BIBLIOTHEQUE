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
export const readerId=value=>value.trim().toLowerCase()
export const validReaderId=value=>/^[가-힣a-z0-9_.-]{2,20}$/.test(readerId(value))
export const validPassword=value=>typeof value==='string'&&/^\d{6}$/.test(value)
// A browser label for the encrypted offline queue. It never authenticates a user.
export function browserHandle(){
 const key='manor-browser-v2'
 const existing=localStorage.getItem(key)
 if(validKey(existing))return existing
 const device=randomKey()
 localStorage.setItem(key,device)
 return device
}
export function preferredReader(ids){
 try{const last=localStorage.getItem('manor-last-reader');if(ids.includes(last))return last}catch{}
 return ids.length===1?ids[0]:''
}
const messages={
 username:'아이디는 한글, 영문, 숫자, 마침표, 밑줄, 붙임표로 2~20자까지 입력하세요.',
 taken:'이미 사용 중인 아이디입니다. 다른 아이디를 입력해 주세요.',
 invalid:'아이디와 6자리 비밀번호를 확인해 주세요.',
 setup:'첫 비밀번호 설정에서 키 파일로 이 아이디의 비밀번호를 정해 주세요.',
 expired:'접속이 만료되었거나 이 기기의 연결이 해제되었습니다.',
 locked:'5회 연속 틀려 15분 동안 잠겼습니다. 잠시 후 다시 시도해 주세요.',
 limit:'생성 요청이 많습니다. 한 시간 뒤 다시 시도하세요.',
 conflict:'다른 기기에서 기록이 변경되었습니다. 동기화 후 다시 시도하세요.',
 payload:'저장 용량 또는 기록 형식을 확인하세요.',
 denied:'공유 서가를 관리하려면 소유자 아이디로 다시 입장하세요.',
 pin:'개인 기록 PIN 4자리를 다시 확인하세요.',
 same:'공유 번호와 다른 PIN을 정해 주세요.',
 unconfigured:'아직 개인 기록이 열려 있지 않습니다. 소유자가 공유 설정에서 PIN을 정하면 볼 수 있습니다.',
 recovery:'도서관 복구 키를 확인해 주세요.',
 exists:'이미 공유 중입니다. 내 공유 번호를 다시 확인해 주세요.',
 full:'발급할 수 있는 공유 번호가 없습니다.'
}
async function request(db,method,op,args){
 if(!db)throw Error('도서관 서버가 연결되지 않았습니다. 둘러보기로 시작할 수 있습니다.')
 const {data,error}=await db.rpc(method,{op,args}).abortSignal(AbortSignal.timeout(20000))
 if(error)throw Object.assign(Error(error.code==='PGRST202'?'간편 입장 서버 준비가 필요합니다. 기존 기록은 유지됩니다.':'서버와 통신할 수 없습니다. 연결을 확인해 주세요.'),{code:error.code})
 if(!data||data.error){
  const invalidRecovery=data?.error==='invalid'&&['reset','restore','revoke'].includes(op)
  throw Object.assign(Error(invalidRecovery?'아이디와 키 파일을 다시 확인하세요.':messages[data?.error]||'도서관 요청에 실패했습니다.'),{code:data?.error})
 }
 return data
}
export const call=(db,op,args)=>request(db,'manor_access',op,args)
export const openSharedNotes=(db,code,pin)=>request(db,'reader_share','open',{code,pin})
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
export function checkRecords(payload){
 if(!payload||typeof payload!=='object'||Array.isArray(payload)||Object.values(payload).some(v=>typeof v!=='string'))throw Error('기록을 해석할 수 없습니다. 원본을 보존합니다.')
 for(const k of ['mll-personal-books-v1','mll-library-archive-v1','mll-private-book-notes-v1','mll-editor-drafts']){
  if(payload[k]!==undefined){const obj=JSON.parse(payload[k]);if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error('서가 기록 형식을 확인하세요.')}
 }
 return payload
}
const same=(a,b)=>Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k])
// A pre-migration browser may have edits newer than its last successful email
// sync. Reconcile only changed keys from this exact UUID. Missing cache keys
// are never treated as instructions to delete remote records.
export function previousEdits(id,remote,storage=localStorage){
 const baseline=storage.getItem('library-sync-base:'+id)
 if(!baseline||storage.getItem('manor-reconciled:'+id))return null
 const previous=checkRecords(JSON.parse(baseline))
 const before={...remote},after={...remote}
 for(const key of RECORD_KEYS){
  const value=storage.getItem('library-account:'+id+':'+key)
  if(value===null||value===previous[key]||value===remote[key])continue
  if(previous[key]===undefined)delete before[key]
  else before[key]=previous[key]
  after[key]=value
 }
 return {before,after:checkRecords(after)}
}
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
 let previous=null,cacheWarning=''
 if(auth.linked&&!pendingValue){
  try{previous=previousEdits(id,base)}
  catch{cacheWarning='이전 기기의 임시 기록 형식을 확인하세요. 서버 기록을 열었습니다.'}
 }
 if(pendingValue){
  const {before,after}=await unseal(vaultKey,pendingValue)
  // Recheck pending edits against the latest server copy, including same-field conflicts.
  base=checkRecords(before);restored=checkRecords(after);rev=-1
 }else if(previous){
  base=previous.before;restored=previous.after;rev=-1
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
    if(previous){
     localStorage.setItem('manor-reconciled:'+id,'1')
     previous=null
    }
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
 if(pendingValue||previous){dirty=true;sync()}
 else report(cacheWarning||'서버 기록 확인 완료')
 return {id,name:auth.name,username:auth.username,managesCatalog:auth.managesCatalog,catalog:auth.catalog,linked:auth.linked,deviceId:auth.deviceId,api,sync,stop,
  async writeBooks(action,value){
   try{
    const result=await api('catalog',action==='remove'?{action,id:value}:{action,rows:value})
    return result.ok?{}:{error:Error('공개 도서를 확인하지 못했습니다.')}
   }catch(error){return {error}}
  },
  // The garden is local only. Keep the active account's key inside this session.
  garden:{
   seal(rows){if(!alive)throw Error('세션이 끝났습니다.');return seal(vaultKey,rows)},
   open(raw){if(!alive)throw Error('세션이 끝났습니다.');return unseal(vaultKey,raw)}
  },
  async share(op,args={}){
   if(!alive)throw Error(messages.expired)
   return request(db,'reader_share',op,{...args,ticket})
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
