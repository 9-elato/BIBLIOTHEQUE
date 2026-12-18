import {currentSession,readingNow} from './readingArchive.js'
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
  started:currentSession(book,entry)?.start||'',entries:entry.journal?.entries||[],free:entry.journal?.free||'',question:entry.journal?.question||'',after:entry.journal?.after||''}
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

export function activityBooks(books,archive,query=''){
 const match=query.trim().toLowerCase()
 const hasRecord=b=>readingNow(b.status)||b.notes||b.quote||archive.books[b.id]?.journal
 const rank=b=>readingNow(b.status)?0:hasRecord(b)?1:2
 const date=b=>archive.books[b.id]?.journal?.updatedAt||b.completed||''
 return books.filter(b=>{
  const j=archive.books[b.id]?.journal
  return [b.title,b.author,b.notes,b.quote,b.keywords,j?.question,j?.after,j?.free,...(j?.entries||[]).map(n=>n.text)].filter(Boolean).join(' ').toLowerCase().includes(match)
 }).sort((a,b)=>rank(a)-rank(b)||date(b).localeCompare(date(a)))
}

export function movieStatusPatch(current,status,today=localDateKey()){
 return {status,date:status==='관람'?(current.status==='관람'&&current.date||today):''}
}
