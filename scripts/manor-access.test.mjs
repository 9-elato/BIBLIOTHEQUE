import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lastVisit,arrivalStep,HALL} from '../src/arrival.js'
import {checkRecords,randomKey,seal,unseal,pinProof,cleanKey,validKey,remember,remembered} from '../src/manorAccess.js'
import {recordStorage,openVault,recordSnapshot,draftStorage} from '../src/recordStorage.js'
import {writeShelfEdit,shelfWithEdits} from '../src/personalShelf.js'

test('an approach waits for the door, then finishes at the central hall',()=>{
 const run={}
 for(let i=0;i<80;i++)arrivalStep(run,.1,{amount:0})
 const waiting=arrivalStep(run,.016,{amount:.5})
 assert.ok(waiting.open&&!waiting.finished&&waiting.z>12)
 let end
 for(let i=0;i<60;i++)end=arrivalStep(run,.1,{amount:1})
 assert.equal(end.finished,true)
 assert.ok(Math.abs(HALL[1]-end.z)<1e-6)
})
test('valid recent visits preserve position and both headings, corrupted locations fall back',()=>{
 const visit=v=>lastVisit({getItem:()=>v})
 for(const v of ['null','{',JSON.stringify({x:4,z:6,level:0,yaw:0}),JSON.stringify({x:1e6,z:0,level:0,yaw:0,bodyYaw:0})])assert.deepEqual(visit(v),HALL)
 assert.deepEqual(visit(JSON.stringify({x:1,z:-4,level:0,yaw:.4,bodyYaw:-.8})),[1,-4,0,.4,-.8])
})
test('backup round trip, authentication failure and record format validation',async()=>{
 const key=randomKey(),file=await seal(key,{id:'reader',records:{'mll-world-note':'비공개 원문'}})
 assert.equal(file.includes('비공개 원문'),false)
 assert.equal((await unseal(key,file)).records['mll-world-note'],'비공개 원문')
 await assert.rejects(unseal(randomKey(),file))
 const box=JSON.parse(file)
 box.iv=(box.iv.startsWith('1')?'0':'1')+box.iv.substring(1)
 await assert.rejects(unseal(key,JSON.stringify(box)))
 assert.throws(()=>checkRecords({'mll-library-archive-v1':'{'}))
 assert.throws(()=>checkRecords({notes:43}))
 assert.equal(cleanKey(key.match(/.{8}/g).join('-')),key)
 assert.equal(validKey(key),true)
})
test('device registry excludes the proof, recovery key and active ticket',async()=>{
 const map=new Map()
 globalThis.localStorage={setItem:(k,v)=>map.set(k,v),getItem:k=>map.get(k)}
 const offer={id:'one',name:'reader',device:randomKey(),ticket:randomKey(),vaultKey:randomKey(),recovery:randomKey(),proof:await pinProof('0307')}
 remember(offer)
 assert.deepEqual(remembered(),[{id:'one',name:'reader',device:offer.device}])
 await assert.rejects(pinProof('307'))
 assert.notEqual(await pinProof('0308'),offer.proof)
})
test('shelf edits remain private and drafts cannot cross between libraries',()=>{
 globalThis.window=new EventTarget()
 const catalog=[{id:'volume1',title:'공개 제목',author:'작가'}]
 openVault('one',{})
 writeShelfEdit(catalog,'volume1',{...catalog[0],title:'내가 붙인 제목'})
 writeShelfEdit(catalog,'volume2',{id:'volume2',title:'개인 소장본'})
 draftStorage().setItem('unfinished','메모')
 const one=recordSnapshot()
 assert.equal(catalog[0].title,'공개 제목')
 openVault('two',{})
 assert.deepEqual(shelfWithEdits(catalog),catalog)
 assert.equal(draftStorage().getItem('unfinished'),null)
 openVault('one',one)
 assert.equal(draftStorage().getItem('unfinished'),'메모')
 assert.equal(shelfWithEdits(catalog).length,2)
 assert.equal(shelfWithEdits(catalog)[0].title,'내가 붙인 제목')
 writeShelfEdit(catalog,'volume1',null)
 assert.deepEqual(shelfWithEdits(catalog).map(x=>x.id),['volume2'])
 assert.equal(recordStorage.getItem('mll-world-note'),null)
})

