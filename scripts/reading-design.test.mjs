import test from 'node:test'
import assert from 'node:assert/strict'
import {readingAlbum,buildArchive,bookView,changeReading,saveReadingEntry} from '../src/readingArchive.js'
import {mapEntries,settingRoute,routeView,project} from '../src/literaryPlaces.js'
import {readArchive} from '../src/libraryArchive.js'

test('before and after thoughts stay with the original round and are searchable on reread',()=>{
 const book={id:'a',title:'밤의 산책',author:'안',status:'읽고 싶음'}
 const first=saveReadingEntry({},null,book,{before:'여름의 기억'})
 const done={...book,status:'완독',completed:'2024-09-30'}
 const finish=saveReadingEntry(first,book,done,{after:'가을의 기억'})
 const again={...done,...changeReading(done,'재독','2025-01-02')}
 assert.equal(again.before,'')
 const entry=saveReadingEntry(finish,done,again,{before:'다시 읽는 날'},'2025-01-02')
 const archive={books:{a:entry}}
 const books=[bookView(again,entry)]
 const {sessions}=buildArchive(books,archive)
 assert.equal(sessions.length,2)
 assert.equal(sessions.find(r=>!r.current).reading.after,'가을의 기억')
 assert.equal(sessions.find(r=>r.current).reading.before,'다시 읽는 날')
 assert.equal(sessions.find(r=>r.current).reading.after,undefined)
 assert.equal(buildArchive(books,archive,'여름의 기억').drawers.thought[0].row.round,1)
})

test('annual album counts editions on completion, links the latest reading, and persists a choice by ID',()=>{
 const book={id:'a',country:'독일'}
 const sessions=[
  {book,status:'완독',end:'2024-03-05',date:'2026-01-05',round:1},
  {book,status:'완독',end:'2024-09-01',round:2,reread:true},
  {book:{id:'b',country:'일본'},status:'완독',end:'2024-05-12',round:1},
  {book:{id:'c',country:'영국'},status:'중단',end:'2024-01-01',round:1},
  {book,status:'완독',end:'',date:'2024-01-01',round:3}
 ]
 const archive=readArchive({getItem:()=>JSON.stringify({books:{},annualBooks:{2024:'a'}})})
 const report=readingAlbum(sessions,'2024',archive.annualBooks[2024])
 assert.equal(report.rows.length,2)
 assert.equal(report.rereads,1)
 assert.equal(report.countries,2)
 assert.equal(report.featured,sessions[1])
 assert.equal(readingAlbum(sessions,'2026','a').featured,undefined)
})

test('itineraries contain only confirmed visible settings of the selected book in saved order',()=>{
 const book={id:'a',pages:300,status:'읽는 중'}
 const stop={name:'도시',type:'배경',scope:'none',lat:37,lon:127,verified:true}
 const places=[stop,{...stop,type:'작가 출생지'},{...stop,verified:false},{...stop,lon:133,lat:35},{...stop,lon:140,scope:'full'}].map((p,i)=>({...p,id:String(i)}))
 const archive={books:{a:{places},b:{places}}}
 const books=[book,{...book,id:'b'}]
 const path=settingRoute(mapEntries(books,archive),'a')
 assert.deepEqual(path,[project(places[0]),project(places[3])])
 assert.ok(routeView(path).k>1)
 assert.equal(settingRoute(mapEntries(books,archive,true),'a').length,3)
 assert.deepEqual(settingRoute(mapEntries(books,archive),''),[])
})
