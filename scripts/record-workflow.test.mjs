import {test} from 'node:test'
import assert from 'node:assert/strict'
import {currentReview,recordReviewer} from '../src/recordReview.js'
import {editFields,statusPatch,positionInBook,readingFields,readingChanges,activityResults,activityBooks,movieStatusPatch} from '../src/recordWorkflow.js'
import {readingStateEntry} from '../src/libraryArchive.js'

test('current page accepts Korean page labels and preserves older non-numeric bookmarks',()=>{
 assert.deepEqual(positionInBook(' 120 쪽 ',300),{page:120,percent:40})
 assert.deepEqual(positionInBook('234',''),{page:234,percent:null})
 for(const location of ['2장','서문',''])assert.deepEqual(positionInBook(location,300),{})
 assert.match(positionInBook('333',300).error,/300쪽/)
})
test('completing a book retains its history and opening a new reading clears only the current date',()=>{
 const today='2026-12-14',done=statusPatch({},'완독',today)
 const first=readingStateEntry({},done,'읽고 싶음',today)
 const edited=readingStateEntry(first,{...done,completed:'2026-12-09'},'완독',today)
 assert.equal(edited.history.length,1)
 assert.equal(edited.history[0].end,'2026-12-09')
 const again=statusPatch(done,'읽는 중',today)
 assert.equal(again.completed,'')
 const next=readingStateEntry(edited,again,'완독',today)
 assert.deepEqual(next.history.map(r=>r.end),['2026-12-09',''])
 assert.equal(first.history[0].end,today)
})
test('a note draft only overlays edited fields and flags competing edits to the same field',()=>{
 const latest=readingFields({notes:'원본',status:'완독',quote:'인용 B'},{journal:{progress:'123',after:'여운'}})
 const base={notes:'원본',question:'질문'},edits={notes:'감상 A',question:'질문'}
 assert.deepEqual(readingChanges(latest,base,edits),{updates:{notes:'감상 A'},conflicts:[]})
 assert.deepEqual(readingChanges({...latest,notes:'감상 B'},base,edits).conflicts,['notes'])
 assert.deepEqual(readingChanges({...latest,notes:'감상 A'},base,edits),{updates:{},conflicts:[]})
})
test('personal reading list prioritises current books and can search notes, quotes and questions',()=>{
 const books=[{id:'a',title:'A',quote:'장미'}, {id:'b',notes:'이야기'}, {id:'c',status:'읽는 중'}, {id:'d',title:'D'}]
 const archive={books:{b:{journal:{question:'다음 장은?',updatedAt:'2026-12-14'}}}}
 const ids=q=>activityBooks(books,archive,q).map(b=>b.id)
 assert.deepEqual(ids(''),['c','b','a','d'])
 assert.deepEqual(ids('장미'),['a'])
 assert.deepEqual(ids('다음 장'),['b'])
 assert.deepEqual(ids('이야기'),['b'])
 assert.deepEqual(ids(' d '),['d'])
 assert.equal(books[0].id,'a')
})
test('a matching excerpt links to its exact dated note or past round without duplicate rows',()=>{
 const books=[{id:'a',title:'산책'}],past={id:'old',reading:{after:'작은 새와 걸었다'}}
 const archive={books:{a:{history:[past],journal:{entries:[{id:'today',day:'2026-01-02',kind:'quote',text:'오늘도 작은 새를 보았다'}]}}}}
 const results=activityResults(books,archive,'작은 새')
 assert.equal(results.length,1)
 assert.equal(results[0].match.target.noteId,'today')
 assert.equal(results[0].match.hit,'작은 새')
 assert.equal(results[0].match.target.tab,'record')
 const old=activityResults(books,archive,'걸었다')[0].match
 assert.equal(old.target.tab,'history')
 assert.equal(old.target.session,'old')
 assert.equal(old.target.field,'after')
 assert.equal(activityResults(books,archive,'산책')[0].match,undefined)
})

test('a planned movie does not acquire a viewing date until watched',()=>{
 const today='2026-12-15'
 const planned=movieStatusPatch({date:'2026-12-01'},'보고 싶음',today)
 assert.equal(planned.date,'')
 assert.equal(movieStatusPatch(planned,'관람',today).date,today)
 assert.equal(movieStatusPatch({status:'관람',date:'2026-11-01'},'관람',today).date,'2026-11-01')
})

test('a book information draft never restores stale reviews or overwrites a new rating',()=>{
 const before={title:'old',notes:'initial',rating:2,link:{id:'g',no:1}}
 const changed=editFields(before,{}, {title:'new',pages:420,link:{id:'g',no:1}})
 const saved=JSON.parse(JSON.stringify(changed))
 const current={...before,rating:4,notes:'later'}
 assert.deepEqual(readingChanges(current,saved.base,saved.edits),{updates:{title:'new',pages:420},conflicts:[]})
})
test('the manor journal reviews conflicting text while merging links, other notes and discoveries',()=>{
 const key='mll-between-worlds-v1',review=recordReviewer()
 const pack=(text,found,extra=[])=>({[key]:JSON.stringify({found,notes:[{id:'one',text},...extra]})})
 const merge=()=>review.merge(pack('처음',{}),pack('여기',{a:'1'}),pack('저기',{b:'2'},[{id:'two',text:'추가'}]))
 assert.throws(merge,/비교/)
 const decision=currentReview()
 assert.equal(decision.conflicts.length,1)
 decision.resolve({[decision.conflicts[0].key]:'mine'})
 const result=JSON.parse(merge()[key])
 assert.deepEqual(result.found,{a:'1',b:'2'})
 assert.deepEqual(result.notes.map(n=>n.text),['여기','추가'])
 review.clear()
})
