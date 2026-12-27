import {fields} from './literaryData.js'
import {fullDate} from './completionDate.js'
import {recordStorage,notifyRecords} from './recordStorage.js'

export const PRIVATE_BOOK_NOTES='mll-private-book-notes-v1'
export function readPrivateBookNotes(){
 const value=JSON.parse(recordStorage.getItem(PRIVATE_BOOK_NOTES)||'{}')
 if(!value||Array.isArray(value)||typeof value!=='object')throw Error('개인 감상 저장 형식을 확인해 주세요. 원본은 유지됩니다.')
 return value
}
// Always strip private text before a row can enter the publicly readable table.
export function publicBook(book){const row=Object.fromEntries(Object.entries(book).filter(([k])=>k!=='link'&&!Object.hasOwn(fields,k)));return {...row,...(['잠시 중단','읽기 포기','중단','재독'].includes(row.status)?{status:'읽는 중'}:{}),notes:'',quote:'',completed:fullDate(book.completed)||null}}
export function withPrivateBookNotes(book,notes={}){
 return {...book,notes:notes[book.id]?.notes||'',quote:notes[book.id]?.quote||''}
}
export function savePrivateBookNotes(book){
 const notes=readPrivateBookNotes()
 notes[book.id]={notes:book.notes||'',quote:book.quote||''}
 recordStorage.setItem(PRIVATE_BOOK_NOTES,JSON.stringify(notes));notifyRecords()
}
export function importPrivateBookNotes(books){
 const notes=readPrivateBookNotes()
 // Do not overwrite an existing account entry, including an intentionally empty entry.
 for(const book of books)if(book.id&&!Object.hasOwn(notes,book.id)&&(book.notes||book.quote))notes[book.id]={notes:book.notes||'',quote:book.quote||''}
 recordStorage.setItem(PRIVATE_BOOK_NOTES,JSON.stringify(notes));notifyRecords()
}
