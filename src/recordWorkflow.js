import {currentSession,readingNow,noteFields} from './readingArchive.js'
import {localDateKey} from './activityRecords.js'

export function statusPatch(current,status,today=localDateKey()){
 return {status,completed:status==='완독'?(current.completed||today):''}
}

// Accept earlier free-form positions ("2장", "서문") as well as page numbers.
export function positionInBook(value,pages){
 const match=String(value??'').trim().match(/^(\d+)\s*쪽?$/)
 const page=match?Number(match[1]):null,total=Number(pages)
 if(!page||!Number.isSafeInteger(page))return {}
 if(total>0&&page>total)return {error:'전체 '+total+'쪽 이내로 입력하거나 책의 페이지 수를 수정해 주세요.'}
 return {page,percent:total>0?Math.round(page/total*100):null}
}

export function readingFields(book,entry={}){
 return {status:book.status||'읽고 싶음',completed:book.completed||'',rating:Number(book.rating)||0,
  notes:book.notes||'',quote:book.quote||'',progress:entry.journal?.progress||'',
  started:currentSession(book,entry)?.start||'',entries:entry.journal?.entries||[],free:entry.journal?.free||'',before:entry.journal?.before||'',question:entry.journal?.question||'',after:entry.journal?.after||''}
}

const same=(a,b)=>a===b||(a&&b&&typeof a==='object'&&JSON.stringify(a)===JSON.stringify(b))
export function editFields(current,draft,patch){
 const base={...draft.base},edits={...draft.edits}
 for(const [key,value] of Object.entries(patch)){
  if(same(value,current[key])){delete base[key];delete edits[key]}
  else{base[key]=current[key];edits[key]=value}
 }
 return {base,edits}
}

export function readingChanges(current,base,edits){
 const updates={},conflicts=[]
 for(const key of Object.keys(edits)){
  if(same(edits[key],base[key])||same(edits[key],current[key]))continue
  if(!same(current[key],base[key]))conflicts.push(key)
  updates[key]=edits[key]
 }
 return {updates,conflicts}
}

function matchingNote(reading,query,session){
 const find=(text,field,note)=>{
  if(!text)return
  const at=text.toLowerCase().indexOf(query)
  if(at<0)return
  const start=Math.max(0,at-14),end=at+query.length
  return {
   target:{tab:session?'history':'record',session,field,noteId:note?.id},
   label:[session&&'이전 회차',note?.day,noteFields[field]].filter(Boolean).join(' · '),
   before:(start?'…':'')+text.slice(start,at),hit:text.slice(at,end),
   after:text.slice(end,end+28)+(text.length>end+28?'…':'')
  }
 }
 for(const field of Object.keys(noteFields)){
  const match=find(reading[field],field)
  if(match)return match
 }
 for(const note of reading.entries||[]){
  const match=find(note.text,note.kind,note)
  if(match)return match
 }
}

// Show a book once, preferring the live journal to an older reading.
export function activityResults(books,archive,query=''){
 const term=query.trim().toLowerCase()
 const rows=[]
 for(const book of books){
  const entry=archive.books[book.id],journal=entry?.journal
  let match
  if(term){
   match=matchingNote({...journal,notes:book.notes??journal?.notes,quote:book.quote??journal?.quote},term)
   const history=entry?.history||[]
   for(let i=history.length-1;i>=0&&!match;i--){
    if(history[i].reading)match=matchingNote(history[i].reading,term,history[i].id)
   }
   if(!match&&![book.title,book.author,book.keywords].filter(Boolean).join(' ').toLowerCase().includes(term))continue
  }
  rows.push({book,match,rank:readingNow(book.status)?0:book.notes||book.quote||journal?1:2,date:journal?.updatedAt||book.completed||''})
 }
 return rows.sort((a,b)=>a.rank-b.rank||b.date.localeCompare(a.date))
}

export function activityBooks(books,archive,query=''){
 return activityResults(books,archive,query).map(row=>row.book)
}

export function movieStatusPatch(current,status,today=localDateKey()){
 return {status,date:status==='관람'?(current.status==='관람'&&current.date||today):''}
}
