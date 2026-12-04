import test from 'node:test'
import assert from 'node:assert/strict'
import {updateSharedRecord,removeSharedRecord} from '../src/sharedRecordEdit.js'
test('shared editing keeps private text out of the public collection and preserves other rows',()=>{
 const catalog={books:[{id:'a',title:'A'},{id:'b',title:'B'}],films:[]},notes={books:[{id:'a',notes:'old'}],films:[]}
 const edit=updateSharedRecord(catalog,notes,'books','a',{title:'New'},{notes:'private'})
 assert.equal(edit.catalog.books[0].title,'New');assert.equal(edit.notes.books[0].notes,'private');assert.equal(edit.catalog.books[1].title,'B');assert.ok(!JSON.stringify(edit.catalog).includes('private'));assert.equal(catalog.books[0].title,'A')
 const added=updateSharedRecord(edit.catalog,edit.notes,'films','f',{title:'Film'},{notes:'secret'});assert.equal(added.catalog.films.length,1)
 const deleted=removeSharedRecord(added.catalog,added.notes,'books','a');assert.deepEqual(deleted.catalog.books,[{id:'b',title:'B'}]);assert.equal(deleted.notes.books.length,0)
})
