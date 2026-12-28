import {test} from 'node:test'
import assert from 'node:assert/strict'
import {prepareBrowserImport} from '../src/browserRecords.js'
import {mergeRecords} from '../src/recordMerge.js'
import {currentReview,recordReviewer} from '../src/recordReview.js'
import {previousEdits,randomKey,startManor,unseal} from '../src/manorAccess.js'
import {recordStorage,recordSnapshot,setRecordAccount,applySnapshot} from '../src/recordStorage.js'

const notes='mll-private-book-notes-v1',books='mll-personal-books-v1',archive='mll-library-archive-v1',films='mll-movie-journal-v1'
const snapshot=payload=>Object.fromEntries(Object.entries(payload).map(([key,value])=>[key,JSON.stringify(value)]))
const read=(records,key)=>JSON.parse(records[key])
test('first ID login reconciles only unsynced changes for the original account',()=>{
 const disk=new Map([
  ['library-sync-base:a',JSON.stringify({[notes]:'{}',[books]:'{}',[archive]:'{}'})],
  ['library-account:a:'+notes,'{"one":"unsynced"}'],['library-account:b:'+notes,'{"two":"other"}'],
  ['library-account:a:'+books,'{}'],[films,'guest']
 ])
 const storage={getItem:key=>disk.get(key)??null}
 const remote={[notes]:'{"one":"server"}',[books]:'{"b":1}',[archive]:'{"year":2026}',future:'untouched'}
 const result=previousEdits('a',remote,storage)
 assert.deepEqual(result.before,{...remote,[notes]:'{}'})
 assert.deepEqual(result.after,{...remote,[notes]:'{"one":"unsynced"}'})
 assert.equal(previousEdits('b',remote,storage),null)
 disk.set('manor-reconciled:a','1')
 assert.equal(previousEdits('a',remote,storage),null)
})
test('explicit import keeps account writing, guest-only private fields, older local books and deletions',()=>{
 const account=snapshot({[notes]:{a:{notes:'keep',quote:''}},[books]:{removed:null},[films]:{gone:{id:'gone',deleted:true}}})
 const guest=snapshot({[books]:{a:{notes:'old',quote:'unwanted'},b:{notes:'personal',quote:'quote',rating:4},removed:{title:'old'}},
  [films]:{gone:{id:'gone',title:'old'},f:{id:'f',title:'film'}},[archive]:{books:{b:{history:[{id:'r1'}]}},collections:{}},'mll-editor-drafts':{x:'draft'},unknown:{secret:1}})
 const old=[{id:'c',title:'old shelf',notes:'old text'}]
 const source=[{id:'a',title:'first'},{id:'b',title:'second',author:'author',notes:'ignored'}]
 const {records,films:count}=prepareBrowserImport(account,guest,old,source)
 assert.equal(count,1)
 assert.deepEqual(read(records,notes),{a:{notes:'keep',quote:''},b:{notes:'personal',quote:'quote'},c:{notes:'old text',quote:''}})
 assert.equal(read(records,books).b.title,'second')
 assert.equal(read(records,books).b.notes,undefined)
 assert.equal(read(records,books).removed,null)
 assert.equal(read(records,films).gone.deleted,true)
 assert.equal(read(records,archive).books.b.history.length,1)
 assert.equal(records.unknown,undefined)
 assert.equal(records['mll-editor-drafts'],undefined)
 assert.equal(read(guest,books).b.notes,'personal')
 assert.deepEqual(prepareBrowserImport(records,guest,old,source).records,records)
})
test('new reading rounds and separate character edits survive across devices, including remote deletion',()=>{
 const rows=h=>snapshot({[archive]:{books:{one:{history:h}}}})
 const before=rows([{id:'1',text:'x'},{id:'gone'}])
 const a=rows([{id:'1',text:'x'},{id:'2'}])
 const b=rows([{id:'1',text:'new'},{id:'gone'},{id:'3'}])
 assert.deepEqual(read(mergeRecords(before,a,b),archive).books.one.history,[{id:'1',text:'new'},{id:'2'},{id:'3'}])
 const text={'mll-world-note':'"123"'}
 assert.deepEqual(mergeRecords({},text,{}),text)
})
test('same-field decisions apply only to the exact pair of versions',()=>{
 const reviewer=recordReviewer()
 const row=text=>snapshot({[notes]:{id:{notes:text}}})
 const merge=v=>reviewer.merge(row('before'),row('one'),row(v))
 assert.throws(()=>merge('two'),/비교/)
 const first=currentReview()
 assert.equal(first.conflicts.length,1)
 first.resolve({[first.conflicts[0].key]:'server'})
 assert.deepEqual(merge('two'),row('two'))
 assert.throws(()=>merge('three'),/비교/)
 assert.notEqual(first,currentReview())
 reviewer.clear()
 assert.equal(currentReview(),null)
})
test('offline PIN edits survive reconnect, require review on conflict and retain unrelated server records',async()=>{
 const disk=new Map()
 globalThis.window=new EventTarget()
 globalThis.document=new EventTarget()
 globalThis.localStorage={getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
 const auth={id:'a',deviceId:'d',ticket:randomKey(),vaultKey:randomKey()}
 let online=true,revision=1,payload=snapshot({[notes]:{b:{notes:'first'}}})
 const db={rpc:(_,body)=>({abortSignal:async()=>{
  if(!online)throw Error('offline')
  if(body.op==='save'){
   assert.equal(body.args.revision,revision)
   payload=body.args.payload
   return {data:{revision:++revision}}
  }
  return {data:{revision,payload:revision===body.args.revision?null:payload}}
 }})}
 const open=()=>startManor(db,auth,()=>{},assert.fail)
 const first=await open()
 try{
  online=false
  recordStorage.setItem(notes,JSON.stringify({b:{notes:'offline edit'}}))
  assert.equal(await first.sync(),false)
  const data=disk.get('manor-pending:a:d')
  assert.ok(!data.includes('offline edit'))
  assert.equal((await unseal(auth.vaultKey,data)).after[notes],recordSnapshot()[notes])
 }finally{first.stop()}
 online=true;revision++
 payload=snapshot({[notes]:{b:{notes:'phone edit'}},[films]:{f:{id:'f',title:'movie'}}})
 const second=await open()
 try{
  assert.equal(await second.sync(),false)
  assert.equal(read(payload,notes).b.notes,'phone edit')
  const review=currentReview()
  review.resolve({[review.conflicts[0].key]:'mine'})
  assert.ok(await second.sync())
  assert.equal(read(payload,notes).b.notes,'offline edit')
  assert.equal(read(recordSnapshot(),films).f.title,'movie')
  assert.equal(currentReview(),null)
  assert.equal(disk.size,0)
 }finally{second.stop();setRecordAccount('')}
})

test('analysis-only guest edits resolve a public book even without a title override',()=>{
 const guest=snapshot({[archive]:{books:{a:{sections:{overview:{personal:'memo'}}}},collections:{}}})
 const {records}=prepareBrowserImport({},guest,[],[{id:'a',title:'work'}])
 assert.equal(read(records,books).a.title,'work')
 assert.equal(read(records,archive).books.a.sections.overview.personal,'memo')
})
test('a failed browser write rolls earlier changes back without exposing another account',()=>{
 const storage=new Map()
 globalThis.window=new EventTarget()
 globalThis.localStorage={
  getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k),
  setItem(k,v){if(v==='too large')throw Error('quota');storage.set(k,v)}
 }
 setRecordAccount('first')
 recordStorage.setItem(books,'before')
 assert.throws(()=>applySnapshot({[books]:'after',[films]:'too large'}),/quota/)
 assert.equal(recordStorage.getItem(books),'before')
 setRecordAccount('second')
 assert.equal(recordStorage.getItem(books),null)
 setRecordAccount('')
})
