import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {publicBook,withPrivateBookNotes,savePrivateBookNotes,readPrivateBookNotes,importPrivateBookNotes,PRIVATE_BOOK_NOTES} from '../src/privateBookNotes.js'
import {recordStorage,setRecordAccount,recordSnapshot} from '../src/recordStorage.js'
import {mergeRecords} from '../src/recordMerge.js'

function storage(){const map=new Map();globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};globalThis.window={dispatchEvent(){}};setRecordAccount('owner');return map}
test('public book writes strip personal text without changing source or public metadata',()=>{
 const book={id:'book',title:'Title',notes:'private thoughts',quote:'private excerpt',completed:''}
 assert.deepEqual(publicBook(book),{...book,notes:'',quote:'',completed:null})
 assert.equal(book.notes,'private thoughts')
 assert.equal(withPrivateBookNotes(book).notes,'')
 assert.equal(withPrivateBookNotes(book,{book:{notes:'mine'}}).notes,'mine')
})
test('private notes are account scoped and included in record synchronization',()=>{
 storage();savePrivateBookNotes({id:'book',notes:'mine',quote:'quote'})
 assert.equal(JSON.parse(recordSnapshot()[PRIVATE_BOOK_NOTES]).book.notes,'mine')
 setRecordAccount('another');assert.deepEqual(readPrivateBookNotes(),{})
 setRecordAccount('');assert.deepEqual(readPrivateBookNotes(),{})
 setRecordAccount('owner');assert.equal(readPrivateBookNotes().book.notes,'mine')
})
test('legacy note imports preserve existing entries and malformed local data',()=>{
 storage();savePrivateBookNotes({id:'book',notes:''})
 importPrivateBookNotes([{id:'book',notes:'old'},{id:'other',notes:'imported'}])
 assert.equal(readPrivateBookNotes().book.notes,'');assert.equal(readPrivateBookNotes().other.notes,'imported')
 recordStorage.setItem(PRIVATE_BOOK_NOTES,'broken')
 assert.throws(()=>savePrivateBookNotes({id:'book',notes:'new'}))
 assert.equal(recordStorage.getItem(PRIVATE_BOOK_NOTES),'broken')
})
test('independent private book edits on two devices merge without losing either',()=>{
 const wrap=v=>({[PRIVATE_BOOK_NOTES]:JSON.stringify(v)})
 const result=mergeRecords(wrap({a:{notes:'old'},b:{notes:'old'}}),wrap({a:{notes:'PC1'},b:{notes:'old'}}),wrap({a:{notes:'old'},b:{notes:'mobile'}}))
 assert.deepEqual(JSON.parse(result[PRIVATE_BOOK_NOTES]),{a:{notes:'PC1'},b:{notes:'mobile'}})
})
test('new-project SQL prevents private text in public rows and scopes account rows',()=>{
 const schema=readFileSync(new URL('../supabase/schema.sql',import.meta.url),'utf8')
 const records=readFileSync(new URL('../supabase/account-records-migration.sql',import.meta.url),'utf8')
 assert.match(schema,/check \(notes = ''\)/);assert.match(schema,/check \(quote = ''\)/)
 assert.match(records,/revoke all on public.account_records from anon/)
 assert.match(records,/using \(auth.uid\(\)=user_id\) with check \(auth.uid\(\)=user_id\)/)
})
