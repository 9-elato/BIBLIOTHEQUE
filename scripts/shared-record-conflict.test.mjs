import test from 'node:test'
import assert from 'node:assert/strict'
import {reconcileSharedRecords} from '../src/sharedRecordConflict.js'
import {catalogSnapshot} from '../src/shareCatalog.js'
const base={catalog:{books:[{id:'b',title:'Book',author:'A'}],films:[]},notes:{books:[{id:'b',notes:'old',literature:{sections:{themes:{personal:'original'}},history:[{id:'h',notes:'old'}]}}],films:[]}}
test('snapshot preserves literary archive in private sharing only',()=>{
 const archive={books:{b:{characters:[{id:'person'}],relations:[{id:'relation'}],history:[{id:'read'}],sections:{themes:{personal:'secret'}}}}}
 const snapshot=catalogSnapshot([{id:'b',title:'Book',pages:200}],{}, {},archive)
 assert.equal(snapshot.privateData.books[0].pages,200);assert.deepEqual(snapshot.privateData.books[0].literature,archive.books.b);assert.ok(!JSON.stringify(snapshot.publicData).includes('secret'))
 snapshot.privateData.books[0].literature.history[0].notes='new';assert.equal(archive.books.b.history[0].notes,undefined)
})
test('independent title and private note edits merge without overwriting either device',()=>{
 const mine=structuredClone(base),server=structuredClone(base);mine.notes.books[0].notes='mine';server.catalog.books[0].title='Server'
 const result=reconcileSharedRecords(base,mine,server);assert.equal(result.ready,true);assert.equal(result.value.notes.books[0].notes,'mine');assert.equal(result.value.catalog.books[0].title,'Server');assert.equal(base.notes.books[0].notes,'old')
})
test('same field requires explicit choice and preserves edits made elsewhere',()=>{
 const mine=structuredClone(base),server=structuredClone(base);mine.notes.books[0].notes='mine';server.notes.books[0].notes='server';server.catalog.books[0].author='B'
 const result=reconcileSharedRecords(base,mine,server);assert.equal(result.ready,false);assert.equal(result.conflicts.length,1)
 const picked=reconcileSharedRecords(base,mine,server,{[result.conflicts[0].key]:'mine'});assert.equal(picked.ready,true);assert.equal(picked.value.notes.books[0].notes,'mine');assert.equal(picked.value.catalog.books[0].author,'B')
})
test('delete versus private edit resolves the entire book without orphaning new notes',()=>{
 const mine=structuredClone(base),server={catalog:{books:[],films:[]},notes:{books:[],films:[]}};mine.notes.books[0].literature.sections.themes.personal='new'
 const conflict=reconcileSharedRecords(base,mine,server);assert.equal(conflict.ready,false)
 for(const choice of ['mine','server']){const result=reconcileSharedRecords(base,mine,server,{[conflict.conflicts[0].key]:choice});assert.equal(result.ready,true);assert.equal(result.value.catalog.books.length,choice==='mine'?1:0);assert.equal(result.value.notes.books.length,result.value.catalog.books.length)}
})
test('independent new history entries are both preserved',()=>{
 const mine=structuredClone(base),server=structuredClone(base);mine.notes.books[0].literature.history.push({id:'m'});server.notes.books[0].literature.history.push({id:'s'})
 const result=reconcileSharedRecords(base,mine,server);assert.equal(result.ready,true);assert.deepEqual(result.value.notes.books[0].literature.history.map(x=>x.id).sort(),['h','m','s'])
})
