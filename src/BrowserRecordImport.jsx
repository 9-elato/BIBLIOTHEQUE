import React,{useState} from 'react'
import {Combine} from 'lucide-react'
import {applySnapshot,guestSnapshot,recordAccount,recordSnapshot} from './recordStorage.js'
import {prepareBrowserImport} from './browserRecords.js'
import {checkRecords} from './manorAccess.js'

export default function BrowserRecordImport({manor,db,sync}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('')
 async function importRecords(){
  const id=recordAccount()
  if(!id||busy)return
  setBusy(true);setMessage('')
  try{
   if(!await sync()||id!==recordAccount())throw Error('계정의 최신 기록을 확인한 뒤 다시 시도하세요.')
   const guest=guestSnapshot(),legacy=JSON.parse(localStorage.getItem('virtual-library-v1')||'[]')
   let source=[]
   if(manor&&!manor.catalog&&db&&(guest['mll-personal-books-v1']||guest['mll-private-book-notes-v1']||guest['mll-library-archive-v1'])){
    const {data,error}=await db.from('books').select('*')
    if(error)throw Error('기존 도서 정보를 불러오지 못했습니다. 연결을 확인하세요.')
    source=data
   }
   if(id!==recordAccount())return
   const before=recordSnapshot()
   const {records,books,films,skipped,changed}=prepareBrowserImport(before,guest,legacy,source,!manor||manor.catalog)
   checkRecords(records)
   const warning=skipped?' 원본을 찾지 못한 책 '+skipped+'권은 건너뜁니다.':''
   if(!changed)return setMessage('새로 합칠 기록이 없습니다.'+warning)
   if(!confirm('이 기기의 로그인 전 기록을 현재 도서관에 합칠까요?\n대상 도서 '+books+'권 · 영화 '+films+'편과 문학 분석, 개인 메모, 편지, 공간 설정을 포함합니다. 같은 항목은 계정 기록을 우선하며 브라우저 원본을 유지합니다.'+warning))return
   if(manor)await manor.backup()
   if(id!==recordAccount()||JSON.stringify(before)!==JSON.stringify(recordSnapshot()))throw Error('기록이 바뀌었습니다. 최신 상태에서 다시 합쳐 주세요.')
   applySnapshot(records)
   window.dispatchEvent(new Event('library-records-dirty'))
   setMessage((await sync()?'합치기 완료 · 서버 저장 확인':'이 기기에 반영됨 · 서버 저장 대기')+warning)
  }catch(e){setMessage('합치기 확인 필요 · '+e.message+' 브라우저 원본은 유지됩니다.')}
  finally{setBusy(false)}
 }
 return <><button type="button" className="record-action" disabled={busy} onClick={importRecords}><Combine aria-hidden="true"/>{busy?'기록 확인 중…':'이 브라우저의 기존 기록 합치기'}</button>{message&&<p role="status">{message}</p>}</>
}
