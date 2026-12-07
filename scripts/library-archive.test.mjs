import test from 'node:test'
import assert from 'node:assert/strict'
import {moveLibraryBooks,sortLibrary,applyLibrarySort,discussionLink,readArchive,readingStateEntry,ARCHIVE_KEY} from '../src/libraryArchive.js'
import {placementKey,normalizePlacements} from '../src/placements.js'
import {makeStacks} from '../src/layout.js'
import {recordStorage,setRecordAccount,recordSnapshot,applySnapshot} from '../src/recordStorage.js'
import {mergeRecords} from '../src/recordMerge.js'
import {publicBook} from '../src/privateBookNotes.js'
const books=[{id:'a',title:'Z',category:'소설',publicationYear:'1890'},{id:'b',title:'A',category:'소설',publicationYear:'1810'},{id:'c',title:'C',category:'소설'}]
test('group move shifts occupied books without duplicates and updates physical shelves',()=>{
 const start=normalizePlacements(books),next=moveLibraryBooks(start,['a','b','a'],{kind:'shelf',genre:'science',slot:6})
 assert.equal(Object.keys(next).length,3);assert.equal(new Set(Object.values(next).map(placementKey)).size,3)
 assert.equal(next.a.slot,6);assert.equal(next.b.slot,7);assert.equal(start.a.genre,'literature')
 const stacks=makeStacks(books,next,{'science:0':'vase'}),science=stacks.sections.find(s=>s.genre.id==='science').cases[0]
 assert.equal(science.books[6].id,'a');assert.equal(science.books[7].id,'b');assert.equal(science.decoration,'vase')
 const occupied=moveLibraryBooks(start,['c'],{kind:'shelf',genre:'literature',slot:0});assert.equal(new Set(Object.values(occupied).map(placementKey)).size,3)
})
test('full shelf move rejects atomically and automatic view order preserves manual placement',()=>{
 const start=normalizePlacements(books),copy=JSON.stringify(start)
 assert.throws(()=>moveLibraryBooks(start,['a','b'],{kind:'shelf',genre:'science',slot:2399}));assert.equal(JSON.stringify(start),copy)
 assert.equal(sortLibrary(books,'title',start)[0].id,'b');assert.equal(JSON.stringify(start),copy)
 assert.equal(sortLibrary(books.slice(0,2),'year')[0].id,'b')
 const sorted=applyLibrarySort(books,start,'title');assert.equal(sorted.b.slot,0);assert.equal(JSON.stringify(start),copy)
})
test('collections reference one canonical book, archive is private-account synced and merged',()=>{
 const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};globalThis.window={dispatchEvent(){}}
 setRecordAccount('alice');const data={books:{a:{sections:{themes:{personal:'비공개'}}}},collections:{one:{name:'문학',ids:['a']},two:{name:'아끼는 책',ids:['a']}},decorations:{}}
 recordStorage.setItem(ARCHIVE_KEY,JSON.stringify(data));const snap=recordSnapshot();assert.ok(snap[ARCHIVE_KEY]);assert.equal(readArchive(recordStorage).collections.two.ids[0],'a')
 setRecordAccount('bob');assert.equal(readArchive(recordStorage).books.a,undefined);setRecordAccount('alice');applySnapshot(snap)
 const local={...data,decorations:{'literature:0':'vase'}},remote={...data,books:{...data.books,b:{sections:{themes:{personal:'다른 기기'}}}}}
 const merged=mergeRecords(snap,{[ARCHIVE_KEY]:JSON.stringify(local)},{[ARCHIVE_KEY]:JSON.stringify(remote)})
 assert.equal(JSON.parse(merged[ARCHIVE_KEY]).books.b.sections.themes.personal,'다른 기기');assert.equal(JSON.parse(merged[ARCHIVE_KEY]).decorations['literature:0'],'vase')
 recordStorage.setItem(ARCHIVE_KEY,'broken');assert.throws(()=>readArchive(recordStorage));assert.equal(recordStorage.getItem(ARCHIVE_KEY),'broken');setRecordAccount('')
})
test('discussion passes title and reading progress but never personal notes or quote',()=>{
 const link=new URL(discussionLink({title:'A & B',author:'작가',status:'읽는 중',notes:'SECRET',quote:'PRIVATE'}));assert.equal(link.origin,'https://chatgpt.com');assert.match(link.searchParams.get('q'),/A & B/);assert.match(link.searchParams.get('q'),/스포일러/);assert.doesNotMatch(link.href,/SECRET|PRIVATE/)
})
test('private literary metadata never reaches the public SQL book row',()=>{
 const row=publicBook({id:'a',country:'France',movement:'my category',publicationYear:'1800',language:'fr',status:'잠시 중단',notes:'secret',quote:'private'})
 for(const field of ['country','movement','publicationYear','language'])assert.equal(row[field],undefined)
 assert.equal(row.notes,'');assert.equal(row.quote,'');assert.equal(row.status,'읽는 중')
})
test('reading status continues a reading session and rereading adds a separate history',()=>{
 let entry=readingStateEntry({}, {status:'읽는 중'},'읽고 싶음','2026-12-01')
 entry=readingStateEntry(entry,{status:'잠시 중단'},'읽는 중','2026-12-02');assert.equal(entry.history.length,1)
 entry=readingStateEntry(entry,{status:'완독',completed:'2026-12-03'},'잠시 중단','2026-12-03');assert.equal(entry.history[0].end,'2026-12-03')
 entry=readingStateEntry(entry,{status:'읽는 중'},'완독','2026-12-07');assert.equal(entry.history.length,2);assert.equal(entry.history[1].start,'2026-12-07')
 assert.equal(readingStateEntry(entry,{status:'읽는 중'},'읽는 중').history.length,2)
})
