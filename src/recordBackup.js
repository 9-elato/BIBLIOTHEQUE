import {FILM_KEY,validateFilm} from './filmAlley/records.js'
import {recordAccount,recordSnapshot,guestSnapshot,physical,inVault,RECORD_KEYS,notifyRecords} from './recordStorage.js'
import {readLetters} from './futureLetters.js'
import {draftKey} from './editorDrafts.js'
import {CANDY_PROGRESS_KEY,checkedCandyProgress,normalizeCandyProgress} from './candyFactoryState.js'
import {mergeRecords} from './recordMerge.js'

const arrayKeys=['mll-library-attendance-v1','mll-future-letters-v1','mll-alley-favourites','mll-reading-reactions-v1']
const rawKeys=['mll-world-note','mll-study-lamp','mll-walk-mode','mll-quality','mll-character','mll-journey-introduced','mll-welcome-open']
const dict=value=>value&&typeof value==='object'&&!Array.isArray(value)
function requireData(ok){if(!ok)throw Error('백업의 형식이나 저장 항목을 확인하세요. 현재 기록은 유지됩니다.')}
function parse(raw){
 return JSON.parse(raw,(key,value)=>{
  requireData(!['__proto__','prototype','constructor'].includes(key))
  return value
 })
}
export function readBackup(raw,account=recordAccount()){
 const input=parse(raw)
 requireData(dict(input)&&dict(input.records)&&(!input.version||input.version===2))
 if(input.account!==account)throw Error('백업을 만들었던 계정 또는 로그인 전 서가에서 복원해 주세요.')
 for(const [key,text] of Object.entries(input.records)){
  requireData(RECORD_KEYS.includes(key)&&typeof text==='string')
  if(rawKeys.includes(key))continue
  const row=parse(text)
  requireData(arrayKeys.includes(key)?Array.isArray(row):dict(row)||Array.isArray(row))
  if(['mll-personal-books-v1','mll-library-archive-v1','mll-private-book-notes-v1','mll-editor-drafts'].includes(key))requireData(dict(row))
  if(key==='mll-future-letters-v1')readLetters({getItem:()=>text})
  if(key==='mll-book-placements')requireData(row.version===1&&dict(row.placements)&&Object.values(row.placements).every(dict))
  if(key==='mll-library-archive-v1'){
   requireData(dict(row.books)&&Object.values(row.books).every(b=>dict(b)&&(!b.history||Array.isArray(b.history))&&(!b.journal?.entries||Array.isArray(b.journal.entries))))
   requireData(row.collections===undefined||dict(row.collections))
   if(row.shelfPlan)requireData(Array.isArray(row.shelfPlan)&&row.shelfPlan.every(v=>typeof v?.name==='string'&&typeof v.id==='string'))
  }
  if(key==='mll-personal-books-v1')requireData(Object.values(row).every(b=>b===null||dict(b)))
  if(key==='mll-reading-seconds-v1')requireData(dict(row)&&Object.values(row).every(v=>Number.isFinite(v)&&v>=0))
  if(['mll-library-attendance-v1','mll-alley-favourites','mll-reading-reactions-v1'].includes(key))requireData(row.every(v=>typeof v==='string'))
  if(key===CANDY_PROGRESS_KEY)checkedCandyProgress(row)
  if(key===FILM_KEY)validateFilm(row)
  if(key==='mll-recent-book-v1')requireData(typeof row.id==='string'&&Number.isFinite(Date.parse(row.at)))

 }
 if(input.legacyBooks!=null)requireData(!account&&typeof input.legacyBooks==='string'&&Array.isArray(parse(input.legacyBooks))&&parse(input.legacyBooks).every(b=>b?.id&&typeof b.title==='string'))
 const drafts=input.drafts??{}
 requireData(dict(drafts))
 for(const [key,text] of Object.entries(drafts)){
  requireData(key.startsWith(draftKey(account,''))&&typeof text==='string')
  const item=parse(text)
  requireData(item.version===1&&dict(item.value))
 }
 requireData(Object.keys(input.records).length||input.legacyBooks||Object.keys(drafts).length)
 return {account,records:input.records,legacyBooks:input.legacyBooks??null,drafts}
}
export function snapshotForBackup(){
 const account=recordAccount(),records=account?recordSnapshot():guestSnapshot(),drafts={}
 if(!inVault()){
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i)
   if(key.startsWith(draftKey(account,'')))drafts[key]=localStorage.getItem(key)
  }
 }
 return {account,records,legacyBooks:account?null:localStorage.getItem('virtual-library-v1'),drafts}
}
export function describeBackup({records,legacyBooks,drafts}){
 const read=(k,fallback={})=>records[k]?JSON.parse(records[k]):fallback
 const candy=normalizeCandyProgress(read(CANDY_PROGRESS_KEY))
 const books=new Set(JSON.parse(legacyBooks||'[]').map(b=>b.id))
 for(const [id,row] of Object.entries(read('mll-personal-books-v1')))row?books.add(id):books.delete(id)
 const count=k=>Object.keys(read(k)).length
 const archive=Object.values(read('mll-library-archive-v1').books||{})
 const readings=archive.flatMap(b=>[b.journal,...(b.history||[]).map(r=>r.reading)])
 const notes=readings.reduce((n,r)=>n+(r?.entries?.length||0),0)
 const journal=read('mll-between-worlds-v1')
 return '기록 묶음 '+Object.keys(records).length+'개 · 개인 도서/수정 '+books.size+'권 · 독서 자료 '+archive.length+'권 · 날짜별 메모 '+notes+'건 · 저택 수첩 '+(journal.notes?.length||0)+'건 · 책 배치 '+Object.keys(read('mll-book-placements').placements||{}).length+'권 · 영화 '+count('mll-movie-journal-v1')+'편 · 편지 '+count('mll-future-letters-v1')+'통 · 초안 '+(Object.keys(drafts||{}).length+count('mll-editor-drafts'))+'건 · 사탕 상자 '+candy.boxes.length+'개 · 황금 티켓 '+(candy.ticket?'있음':'없음')+' · 특별 사탕 '+Object.keys(candy.collection).length+'종 · 직접 만든 사탕 '+(candy.creations?.length||0)+'개 · 공장 기념품 '+Object.keys(candy.finds||{}).length+'개 · 찜 '+count('mll-alley-favourites')+'개 · 영화 골목 기념표 '+Object.keys(read(FILM_KEY).tickets||{}).length+'장'
}
// A missing key in an old file never deletes a newer record family.
export function planRestore(before,incoming){
 if(before.account!==incoming.account)throw Error('다른 서가의 기록입니다.')
 const records=mergeRecords({},before.records,incoming.records)
 let legacyBooks=before.legacyBooks
 if(incoming.legacyBooks){
  const current=JSON.parse(legacyBooks||'[]'),ids=new Set(current.map(b=>b.id))
  legacyBooks=JSON.stringify([...current,...JSON.parse(incoming.legacyBooks).filter(b=>!ids.has(b.id))])
 }
 return {...before,records,legacyBooks,drafts:{...incoming.drafts,...before.drafts}}
}
export function applyBackup(before,plan,scope){
 if(inVault()||recordAccount()!==plan.account||JSON.stringify(snapshotForBackup())!==JSON.stringify(before))throw Error('검토 중 기록이 변경되었습니다. 파일을 다시 선택하세요.')
 const writes=new Map()
 for(const [k,v] of Object.entries(plan.records)){
  const path=!plan.account&&k==='mll-book-placements'?'mll-book-placements-v1:'+scope:physical(k)
  writes.set(path,v)
 }
 if(!plan.account&&plan.legacyBooks)writes.set('virtual-library-v1',plan.legacyBooks)
 for(const [k,v] of Object.entries(plan.drafts))writes.set(k,v)
 const undo=[]
 try{
  for(const [k,v] of writes){
   const old=localStorage.getItem(k)
   if(old===v)continue
   localStorage.setItem(k,v)
   undo.push([k,old])
  }
  for(const [k,v] of writes)if(localStorage.getItem(k)!==v)throw Error('복원 대조 실패')
 }catch(e){
  for(const [k,v] of undo.reverse())v===null?localStorage.removeItem(k):localStorage.setItem(k,v)
  throw e
 }
 notifyRecords()
 window.dispatchEvent(new Event('library-records-dirty'))
}
