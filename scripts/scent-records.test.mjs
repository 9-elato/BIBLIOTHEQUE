import test from 'node:test'
import assert from 'node:assert/strict'
import {SCENT_RECORD_KEY,readScentRecords,parseScentRecords,scentProfile,cleanScentProfile,saveScentProfile} from '../src/scentRecords.js'
import {recordStorage,recordSnapshot,setRecordAccount,applySnapshot} from '../src/recordStorage.js'
import {mergeRecords} from '../src/recordMerge.js'
let store
function setup(){store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};globalThis.window={dispatchEvent(){}};setRecordAccount('')}

test('product defaults keep supplied notes and tea-specific descriptions editable',()=>{
 const p=scentProfile('angeli-di-firenze');assert.match(p.top,/복숭아/);assert.match(p.background,/1966/);assert.deepEqual(p.tags,['Italy']);assert.match(p.duration,/예시/)
 assert.match(scentProfile('twg-happy-birthday').blend,/홍차/);assert.match(scentProfile('twg-white-sky').blend,/백차/)
 assert.equal(scentProfile('angeli-di-firenze',{'angeli-di-firenze':{image:'',description:'내 설명'}}).image,'')
})
test('saving, reloading and removing an image preserves descriptions and other items',()=>{
 setup();const id='angeli-di-firenze',base=scentProfile(id)
 saveScentProfile(id,{...base,notes:'첫 시향\n포근한 오후',tags:'Italy, #봄, Italy',image:'data:image/jpeg;base64,YWJj'},base)
 let profile=scentProfile(id,readScentRecords());assert.equal(profile.notes,'첫 시향\n포근한 오후');assert.deepEqual(profile.tags,['Italy','봄'])
 saveScentProfile('twg-white-sky',{...scentProfile('twg-white-sky'),brewing:'80도 · 3분'})
 saveScentProfile(id,{...profile,image:''},profile)
 profile=scentProfile(id,readScentRecords());assert.equal(profile.image,'');assert.equal(readScentRecords()['twg-white-sky'].brewing,'80도 · 3분')
})
test('invalid image schemes, malformed records and storage failures preserve originals',()=>{
 setup();assert.throws(()=>cleanScentProfile({image:'javascript:alert(1)'}));assert.throws(()=>cleanScentProfile({image:'data:image/svg+xml,<svg/>'}));assert.throws(()=>parseScentRecords('{broken'))
 assert.throws(()=>parseScentRecords(JSON.stringify({'angeli-di-firenze':{tags:null}})))
 store.set(SCENT_RECORD_KEY,'{broken');assert.throws(()=>saveScentProfile('angeli-di-firenze',scentProfile('angeli-di-firenze')));assert.equal(store.get(SCENT_RECORD_KEY),'{broken')
 setup();saveScentProfile('melograno',{...scentProfile('melograno'),notes:'원본'});const original=store.get(SCENT_RECORD_KEY)
 globalThis.localStorage.setItem=()=>{throw Error('quota')};assert.throws(()=>saveScentProfile('melograno',{...scentProfile('melograno'),notes:'새 글'}),/저장 공간/);assert.equal(store.get(SCENT_RECORD_KEY),original)
})
test('concurrent changes merge independent fields and reject conflicting edits',()=>{
 setup();const id='angeli-di-firenze',base=scentProfile(id)
 saveScentProfile(id,{...base,notes:'다른 기기의 메모'},base)
 saveScentProfile(id,{...base,features:'현재 기기의 인상'},base)
 assert.equal(readScentRecords()[id].notes,'다른 기기의 메모');assert.equal(readScentRecords()[id].features,'현재 기기의 인상')
 assert.throws(()=>saveScentProfile(id,{...base,notes:'동시에 바꾼 메모'},base),/다른 기기/)
 const key=SCENT_RECORD_KEY,b={[key]:JSON.stringify({[id]:{notes:'기존',tags:[]}})},l={[key]:JSON.stringify({[id]:{notes:'새 메모',tags:[]}})},r={[key]:JSON.stringify({[id]:{notes:'기존',tags:['France']}})}
 assert.deepEqual(JSON.parse(mergeRecords(b,l,r)[key])[id],{notes:'새 메모',tags:['France']})
})
test('images and descriptions participate in account backups and sync without crossing accounts',()=>{
 setup();setRecordAccount('A');saveScentProfile('melograno',{...scentProfile('melograno'),notes:'A의 메모'})
 const snapshot=recordSnapshot();assert.ok(snapshot[SCENT_RECORD_KEY]);setRecordAccount('B');assert.deepEqual(readScentRecords(),{})
 setRecordAccount('A');recordStorage.removeItem(SCENT_RECORD_KEY);applySnapshot(snapshot);assert.equal(readScentRecords().melograno.notes,'A의 메모')
 setRecordAccount('');assert.deepEqual(readScentRecords(),{})
})
