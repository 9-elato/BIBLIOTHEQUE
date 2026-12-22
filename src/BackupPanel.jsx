import React,{useState} from 'react'
import {applyBackup,describeBackup,planRestore,readBackup,snapshotForBackup} from './recordBackup.js'
import {recordAccount} from './recordStorage.js'
import {download} from './manorAccess.js'

function saveFile(value,prefix='library-records'){
 const data=JSON.stringify({version:2,created:new Date().toISOString(),...value})
 readBackup(data)
 download(prefix+'-'+Date.now()+'.json',data)
}
export function BackupContents({value}){
 try{return <p>{describeBackup(value||snapshotForBackup())}</p>}
 catch{return <p role="alert">일부 기록을 읽지 못했습니다. 원본을 유지하고 저장 상태를 확인하세요.</p>}
}
export default function BackupPanel({sync}){
 const [review,setReview]=useState(null),[msg,tell]=useState(''),[busy,setBusy]=useState(false)
 async function run(fn){
  if(busy)return
  tell('');setBusy(true)
  try{await fn()}catch(e){tell('확인 필요 · '+e.message)}finally{setBusy(false)}
 }
 async function preview(file){
  setReview(null)
  if(!file)return
  const incoming=readBackup(await file.text()),before=snapshotForBackup()
  const plan=planRestore(before,incoming)
  setReview({before,incoming,plan})
 }
 async function restore(){
  const {before,plan}=review
  if(JSON.stringify(before)===JSON.stringify(plan)){tell('추가할 기록이 없습니다. 같은 항목은 현재 기록을 유지합니다.');return}
  if(Object.keys(before.records).length||before.legacyBooks||Object.keys(before.drafts).length)saveFile(before,'before-restore')
  applyBackup(before,plan,import.meta.env.VITE_SUPABASE_URL||'local')
  setReview(null)
  const saved=!recordAccount()||await sync()
  tell('기기 저장값 대조 완료 · '+describeBackup(snapshotForBackup())+(saved?'':' · 서버 동기화 대기')+' · 다시 열면 모든 장면에 적용됩니다.')
 }
 return <details className="backup-panel"><summary>전체 기록 백업 및 복원</summary>
  <BackupContents/>
  <p>책 배치, 기록과 공간 설정, 편지 본문, 이 서가의 작성 중인 글을 포함하는 일반 JSON 파일입니다. 접속 번호, 공유 서가, 서버 공용 도서 원본과 기기의 전자책 파일은 제외합니다. 개인 파일로 보관하세요.</p>
  <button type="button" disabled={busy} onClick={()=>run(()=>{saveFile(snapshotForBackup());tell('백업 형식을 확인했습니다. 다운로드 목록을 확인하세요.')})}>전체 기록 백업 (편지 본문 포함)</button>
  <label>백업 파일 대조<input type="file" accept=".json" disabled={busy} onChange={e=>{const f=e.target.files[0];e.target.value='';run(()=>preview(f))}}/></label>
  {review&&<><strong>파일에 든 기록</strong><BackupContents value={review.incoming}/>
   <strong>합친 뒤의 예상 기록</strong><BackupContents value={review.plan}/>
   <p>현재 기록을 먼저 내려받습니다. 같은 책과 메모는 이 기기의 내용을 우선하고 없는 자료를 더합니다.</p>
   <button type="button" disabled={busy} onClick={()=>run(restore)}>현재 기록 보존 후 합치기</button>
   <button type="button" onClick={()=>setReview(null)}>취소</button></>}
  {msg&&<p role="status">{msg}</p>}
 </details>
}
