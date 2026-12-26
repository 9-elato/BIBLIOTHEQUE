import test from 'node:test'
import assert from 'node:assert/strict'
import {extras,mergeExtras} from '../src/literaryData.js'
import {mapEntries,hasPoint,project,unproject,moveView,viewport,world} from '../src/literaryPlaces.js'
import {bookHeight,shelfRow} from '../src/bookAppearance.js'
import {generatedEntry} from '../src/analysisFlow.js'

test('one imported analysis keeps the setting and author sites distinct and leaves guesses off the map',()=>{
 const items=extras({meta:{birthplace:'교토',activityPlace:'도쿄, 오사카'},places:[
  {name:'도쿄',type:'배경',lat:35.68,lon:139.69},
  {name:'도쿄',type:'작가 활동지',lat:35.68,lon:139.69},
  {name:'숲',type:'상징',lat:0,lon:0},
  {name:'공백',type:'배경',lat:'',lon:'-20'}
 ]},'none','')
 const entry=mergeExtras({},items)
 const rows=mapEntries([{id:'a',status:'읽고 싶음'}],{books:{a:entry}})
 assert.deepEqual(rows.filter(hasPoint).map(p=>p.type),['배경','작가 활동지'])
 assert.deepEqual(rows.filter(p=>p.seed).map(p=>p.name),['교토','오사카'])
 assert.equal(rows.find(p=>p.name==='교토').type,'작가 출생지')
 assert.ok(!rows.some(p=>p.verified))
 assert.ok(hasPoint({type:'배경',lat:0,lon:0}))
 assert.ok(!hasPoint({type:'배경',lat:-91,lon:1}))
})

test('book and volume progress protect locations unless the reader opts in',()=>{
 const book={id:'one',status:'읽는 중',pages:200}
 const entry={volume:{id:'volumes',no:1},journal:{progress:'36쪽'},places:[
  {id:'a',name:'기본',scope:'none'},{id:'b',name:'읽은 장',scope:'reading',page:'36'},
  {id:'c',name:'다음 장',scope:'reading',page:'37'},{id:'d',name:'결말',scope:'full'}
 ]}
 const archive={books:{one:entry}}
 const ids=(status,all)=>mapEntries([{...book,status}],archive,all).map(p=>p.id)
 assert.deepEqual(ids('읽는 중'),['a','b'])
 assert.deepEqual(ids('중단',true),['a','b','c','d'])
 assert.deepEqual(ids('완독'),['a','b','c','d'])
 assert.equal(entry.journal.progress,'36쪽')
 assert.equal(book.status,'읽는 중')
})

test('pinch stays on the anchor, zoom and pan stay inside the map and a pin round-trips',()=>{
 const point={lat:35.6811,lon:139.7667}
 assert.deepEqual(unproject(project(point)),point)
 const anchor=project(point)
 const zoomed=moveView(world,anchor,anchor,4)
 assert.equal(zoomed.x+(anchor.x-360)/zoomed.k,anchor.x)
 assert.equal(zoomed.y+(anchor.y-180)/zoomed.k,anchor.y)
 assert.deepEqual(viewport(-5,2,.1),world)
 assert.deepEqual(viewport(-5,500,100),{k:32,x:11.25,y:354.375})
 assert.equal(moveView(zoomed,{x:0,y:0},{x:20,y:0}).x,zoomed.x-5)
})

test('page-limited drafts and their original versions keep their own spoiler scope',()=>{
 const entry=generatedEntry({meta:{status:'읽는 중'}},{scope:'reading',page:42,generatedAt:'today',sections:[{key:'setting',text:'배경',sources:[]}]})
 for(const item of [entry.sections.setting,entry.generations[0]]){
  assert.equal(item.scope,'reading')
  assert.equal(item.page,42)
 }
 assert.equal(entry.meta.status,'읽는 중')
})

test('physical spines keep shelf clearance and room between different bindings, including empty slots',()=>{
 const books=Array.from({length:24},(_,i)=>i===2?null:{id:String(i),title:'판본'+i,pages:i===1?70:1000})
 for(let row=0;row<4;row++){
  let edge=-1.26
  for(const {book,x,thickness,index} of shelfRow(books,row)){
   assert.equal(book,books[index])
   assert.ok(x-thickness/2>edge)
   edge=x+thickness/2
   if(book)assert.ok(bookHeight(book)+.001<.65-.11)
  }
  assert.ok(edge<1.26)
 }
})
