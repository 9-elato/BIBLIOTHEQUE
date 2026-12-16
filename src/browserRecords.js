import {mergeRecords} from './recordMerge.js'
import {RECORD_KEYS} from './recordStorage.js'
import {PRIVATE_BOOK_NOTES} from './privateBookNotes.js'

const editsKey='mll-personal-books-v1',moviesKey='mll-movie-journal-v1'
const dictionary=(records,key)=>{
 const value=JSON.parse(records[key]??'{}')
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('이 브라우저의 기록 형식을 확인하세요.')
 return value
}

// The destination wins on conflicting fields, including an explicit deletion.
// Public rows only complete a guest's partial edits in a new, empty library.
export function prepareBrowserImport(account,guest,legacy=[],publicRows=[],usesPublic=false){
 if(!Array.isArray(legacy))throw Error('이전 서가의 형식을 확인하세요.')
 const incoming=Object.fromEntries(RECORD_KEYS.filter(key=>guest[key]!=null&&!['mll-editor-drafts','mll-content-imports','mll-last-visit'].includes(key)).map(k=>[k,guest[k]]))
 const existing=dictionary(account,editsKey),notes=dictionary(incoming,PRIVATE_BOOK_NOTES)
 const old=new Map(legacy.filter(b=>b?.id&&b.title).map(b=>[String(b.id),b]))
 const source=new Map(publicRows.map(b=>[String(b.id),b]))
 const guestEdits=dictionary(incoming,editsKey),edits=Object.create(null)
 const archive=dictionary(incoming,'mll-library-archive-v1')
 const referenced=Object.keys(archive.books||{})
 let books=0,skipped=0
 for(const id of new Set([...old.keys(),...Object.keys(guestEdits),...Object.keys(notes),...referenced])){
  const edit=guestEdits[id]
  if(edit===null||existing[id]===null){delete notes[id];continue}
  const row={...old.get(id),...edit}
  if(!Object.hasOwn(notes,id)&&(row.notes||row.quote))notes[id]={notes:row.notes||'',quote:row.quote||''}
  delete row.notes;delete row.quote
  if(!usesPublic&&!row.title&&!existing[id]?.title){
   const original=source.get(id)
   if(!original){skipped++;delete notes[id];continue}
   const {notes:unused,quote:unusedQuote,...base}=original
   edits[id]={...base,...row,id}
  }else if(Object.keys(row).length)edits[id]=row
  books++
 }
 delete incoming[editsKey]
 if(Object.keys(edits).length)incoming[editsKey]=JSON.stringify(edits)
 if(Object.keys(notes).length)incoming[PRIVATE_BOOK_NOTES]=JSON.stringify(notes)
 else delete incoming[PRIVATE_BOOK_NOTES]
 const films=dictionary(incoming,moviesKey),savedFilms=dictionary(account,moviesKey)
 for(const [id,row] of Object.entries(films))if(row?.deleted||savedFilms[id]?.deleted)delete films[id]
 if(Object.keys(films).length)incoming[moviesKey]=JSON.stringify(films)
 else delete incoming[moviesKey]
 const records=mergeRecords({},account,incoming)
 // Guest records may supplement an archive, but must never change login or device scope.
 return {records,books,films:Object.keys(films).length,skipped,changed:Object.keys(records).some(k=>records[k]!==account[k])}
}
