import test from 'node:test'
import assert from 'node:assert/strict'
import {guestSnapshot,recordStorage,recordSnapshot,setRecordAccount} from '../src/recordStorage.js'
import {CANDY_PROGRESS_KEY as candy,emptyCandyProgress,packCandyBox,collectMagicCandy} from '../src/candyFactoryState.js'
import {describeBackup,snapshotForBackup,readBackup,planRestore,applyBackup} from '../src/recordBackup.js'
import {readArchive} from '../src/libraryArchive.js'
import {mergeRecords} from '../src/recordMerge.js'
import {draftKey,writeEditorDraft} from '../src/editorDrafts.js'
globalThis.window=new EventTarget()
const store=new Map()
let fail
Object.defineProperty(globalThis,'localStorage',{value:{
 get length(){return store.size},key:i=>[...store.keys()][i],getItem:k=>store.get(k)??null,
 setItem(k,v){if(fail===k)throw Error('quota');store.set(k,v)},removeItem:k=>store.delete(k)
}})
const box=(id,previous=emptyCandyProgress())=>packCandyBox({...previous,selection:['jelly','toffee']},{id,random:()=>0})
test('new browser restores book, dated notes, placements, unsealed draft, favs and candy without account leakage',()=>{
 store.clear();setRecordAccount('')
 const p=collectMagicCandy(box('A'),'prism',{now:new Date('2026-01-02')})
 const data={ [candy]:p,'mll-alley-favourites':['bakery:B'],'virtual-library-v1':[{id:'b',title:'Book'}],
  'mll-library-archive-v1':{collections:{},books:{b:{journal:{entries:[{id:'a',day:'2026-02-03',kind:'quote',text:'abc'}]}}}},
  'mll-book-placements-v1:old':{version:1,placements:{b:{genre:'fiction',slot:3,kind:'shelf'}}}}
 for(const [k,v] of Object.entries(data))recordStorage.setItem(k,JSON.stringify(v))
 writeEditorDraft(localStorage,draftKey('','n'),{memo:'new'})
 writeEditorDraft(localStorage,draftKey('another','n'),{memo:'private'})
 assert.ok(guestSnapshot()[candy]&&recordSnapshot()[candy])
 const value=readBackup(JSON.stringify(snapshotForBackup()))
 assert.equal(Object.keys(value.drafts).length,1)
 assert.match(describeBackup(value),/날짜별 메모 1건/)
 store.clear()
 const before=snapshotForBackup()
 applyBackup(before,planRestore(before,value),'new')
 assert.deepEqual(snapshotForBackup(),value)
 assert.equal(localStorage.getItem('mll-book-placements-v1:new'),value.records['mll-book-placements'])
 assert.throws(()=>readBackup(JSON.stringify(value),'other'))
 assert.throws(()=>readBackup(JSON.stringify({...value,records:{...value.records,'login-key':'x'}})))
 assert.throws(()=>readBackup('{"records":{"mll-library-archive-v1":"[]"},"account":""}'))
})
test('two devices and repeated imports keep the ticket, earliest collection and distinct boxes',()=>{
 const b=box('common'),l=box('a',b),r=box('b',b)
 l.collection.prism='2026-01-02';r.collection.prism='2026-01-01'
 const state=p=>({[candy]:JSON.stringify(p)})
 const joined=mergeRecords(state(b),state(l),state(r))
 const result=JSON.parse(joined[candy])
 assert.equal(result.packedCount,3);assert.equal(result.ticket,true);assert.equal(result.collection.prism,'2026-01-01')
 assert.deepEqual(mergeRecords({},joined,state(r)),joined)
 let p=b
 for(let i=0;i<30;i++)p=box(String(i),p)
 assert.equal(p.boxes.length,31)
})
test('account-scoped restoration rolls back after quota and refuses stale reviews',()=>{
 store.clear();setRecordAccount('me')
 const before=snapshotForBackup(),incoming={...before,records:{'mll-world-note':'new',[candy]:JSON.stringify(box('b'))}}
 fail='library-account:me:'+candy
 assert.throws(()=>applyBackup(before,incoming,'local'),/quota/)
 assert.deepEqual(snapshotForBackup(),before)
 fail=null;recordStorage.setItem('mll-world-note','later')
 assert.throws(()=>applyBackup(before,incoming,'local'))
 assert.equal(recordSnapshot()['mll-world-note'],'later')
})
test('guest export prefers the active scope and rejects damaged letters and journals',()=>{
 store.clear();setRecordAccount('')
 const key='mll-book-placements'
 for(const [scope,slot] of [['local',1],['remote',4]])recordStorage.setItem(key+'-v1:'+scope,JSON.stringify({version:1,placements:{id:{kind:'shelf',genre:'fiction',slot}}}))
 assert.equal(JSON.parse(guestSnapshot('local')[key]).placements.id.slot,1)
 assert.equal(JSON.parse(guestSnapshot('remote')[key]).placements.id.slot,4)
 const bad=(k,data)=>JSON.stringify({account:'',records:{[k]:JSON.stringify(data)}})
 assert.throws(()=>readBackup(bad('mll-future-letters-v1',[{}])))
 assert.throws(()=>readBackup(bad('mll-library-archive-v1',{books:{b:{history:3}}})))
 assert.throws(()=>readBackup(bad('mll-reading-seconds-v1',{b:-1})))
 assert.throws(()=>readBackup(bad('mll-personal-books-v1',{b:42})))
 assert.throws(()=>readBackup(bad(candy,{...box('b'),boxes:[...box('b').boxes,...box('b').boxes]})))
})
test('an older archive without a collections field opens after restoring into a fresh library',()=>{
 store.clear();setRecordAccount('')
 const legacy={books:{first:{journal:{entries:[{id:'a',text:'기억하는 문장'}]}}}}
 const before=snapshotForBackup()
 const incoming=readBackup(JSON.stringify({account:'',records:{'mll-library-archive-v1':JSON.stringify(legacy)}}))
 applyBackup(before,planRestore(before,incoming),'local')
 assert.deepEqual(readArchive(recordStorage).collections,{})
 assert.deepEqual(readArchive(recordStorage).books,legacy.books)
})
