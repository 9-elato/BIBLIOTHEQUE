import test from 'node:test'
import assert from 'node:assert/strict'
import {stampPassport,readPassport,mergePassport,PASSPORT_KEY} from '../src/passport.js'
import {setRecordAccount,recordSnapshot,guestSnapshot,applySnapshot} from '../src/recordStorage.js'
import {mergeRecords} from '../src/recordMerge.js'
import {PASSPORT_CATALOG,PASSPORT_AREAS} from '../src/passportCatalog.js'
import {SEATS} from '../src/seating.js'
import {WING_FURNITURE} from '../src/stacksLayout.js'
import {completedSeatActivities} from '../src/passportProgress.js'
import {advanceCinemaSnack,returnCinemaSnack} from '../src/cinemaActions.js'
import {advanceBookBarRest,createBookBarRest} from '../src/bookBarRest.js'
import {collectDrink,orderDrink} from '../src/cafeDrink.js'

function storage(){
 const map=new Map(),events=[]
 globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k),key:i=>[...map.keys()][i],get length(){return map.size}}
 globalThis.window={dispatchEvent:e=>events.push(e)}
 setRecordAccount('')
 return {map,events}
}
const stamp=(at,character='fox')=>({at,character})
test('passport stamps the first completed date and character only once',()=>{
 const {map,events}=storage();map.set('mll-character','saha')
 assert.equal(stampPassport('sea:tea',new Date('2026-12-04T01:00:00Z')),true)
 map.set('mll-character','ghost')
 assert.equal(stampPassport('sea:tea',new Date('2026-12-05T01:00:00Z')),false)
 assert.deepEqual(readPassport()['sea:tea'],stamp('2026-12-04T01:00:00.000Z','saha'))
 assert.equal(events.filter(e=>e.type==='passport-stamped').length,1)
 assert.equal(events.filter(e=>e.type==='library-records-dirty').length,1)
})
test('passport isolates guest and accounts, includes backup and restores snapshots',()=>{
 storage();stampPassport('sea:tea');const guest=guestSnapshot()
 assert.ok(guest[PASSPORT_KEY]);setRecordAccount('A');assert.deepEqual(readPassport(),{})
 stampPassport('cinema:cola');const a=recordSnapshot()
 setRecordAccount('B');assert.deepEqual(readPassport(),{});applySnapshot(a)
 assert.ok(readPassport()['cinema:cola']);assert.equal(readPassport()['sea:tea'],undefined)
 setRecordAccount('');assert.ok(readPassport()['sea:tea'])
})
test('storage failure and malformed records do not award or overwrite data',()=>{
 const {map,events}=storage();map.set(PASSPORT_KEY,'invalid json')
 assert.equal(stampPassport('sea:tea'),false);assert.equal(map.get(PASSPORT_KEY),'invalid json')
 assert.ok(events.some(e=>e.type==='passport-error'));assert.throws(()=>readPassport())
 map.delete(PASSPORT_KEY);localStorage.setItem=()=>{throw Error('quota')}
 assert.equal(stampPassport('sea:tea'),false);assert.equal(map.has(PASSPORT_KEY),false)
 assert.equal(events.some(e=>e.type==='passport-stamped'),false)
})
test('invalid ids and invalid merged payloads are rejected',()=>{
 storage();for(const id of ['__proto__','constructor','prototype','',null,'x y'])assert.equal(stampPassport(id),false)
 assert.throws(()=>mergePassport({}, {'sea:tea':{at:'bad'}}))
 assert.throws(()=>mergePassport('broken',{}))
})
test('multi-device merge unions stamps and keeps earliest date with its character',()=>{
 const a={'sea:tea':stamp('2026-12-04T10:00:00+09:00'),'copy':stamp('2026-12-01T00:00:00Z')}
 const b={'sea:tea':stamp('2026-12-04T02:00:00Z','ghost'),'fold':stamp('2026-12-02T00:00:00Z')}
 const merged=mergePassport(a,b)
 assert.deepEqual(merged['sea:tea'],a['sea:tea']);assert.equal(Object.keys(merged).length,3)
 assert.deepEqual(mergePassport(b,a),merged);assert.deepEqual(mergePassport(merged,merged),merged)
 const result=mergeRecords({}, {[PASSPORT_KEY]:JSON.stringify(a)}, {[PASSPORT_KEY]:JSON.stringify(b)})
 assert.deepEqual(JSON.parse(result[PASSPORT_KEY]),merged)
})
test('catalogue has unique ids and covers every fixed and expanding shelf seat',()=>{
 assert.equal(new Set(PASSPORT_CATALOG.map(x=>x.id)).size,PASSPORT_CATALOG.length)
 for(const s of [...SEATS,...WING_FURNITURE])assert.ok(PASSPORT_CATALOG.some(x=>x.id==='seat:'+s.id),s.id)
 assert.ok(PASSPORT_AREAS.length>=14)
 for(const x of PASSPORT_CATALOG)assert.ok(x.title&&x.area&&x.hint)
})
test('only fully seated transitions count, not blocked entry or leaving',()=>{
 const before={phase:'entering',seat:SEATS[0]}
 assert.deepEqual(completedSeatActivities(before,{...before,phase:'entering'},false),[])
 assert.deepEqual(completedSeatActivities(before,{...before,phase:'seated'},false),['seat:'+SEATS[0].id])
 assert.deepEqual(completedSeatActivities(before,{...before,phase:'leaving'},false),[])
})
for(const kind of ['popcorn','cola'])test(`cinema ${kind} earns one stamp after full animation and none after cancellation`,()=>{
 let s={seat:{id:'cinema-recliner-0',recliner:true},phase:'seated',snack:{kind,elapsed:0}},ids=[]
 for(let i=0;i<100;i++){const next={...s,snack:advanceCinemaSnack(s.snack,.1)};ids.push(...completedSeatActivities(s,next,false));s=next}
 assert.deepEqual(ids,['cinema:'+kind])
 s={...s,snack:returnCinemaSnack({kind,elapsed:.8})};ids=[]
 for(let i=0;i<10;i++){const next={...s,snack:advanceCinemaSnack(s.snack,.1)};ids.push(...completedSeatActivities(s,next,false));s=next}
 assert.deepEqual(ids,[])
})
test('lost drink cannot award a sip; normal completed sip and coaster placement can',()=>{
 const before={seat:{id:'upper-0'},phase:'seated',bookbar:{...createBookBarRest(),stage:'sipping',elapsed:3.15}}
 assert.deepEqual(completedSeatActivities(before,{...before,bookbar:advanceBookBarRest(before.bookbar,.1,true,false)},false),[])
 assert.deepEqual(completedSeatActivities(before,{...before,bookbar:advanceBookBarRest(before.bookbar,.1,true,true)},true),['bookbar:sip'])
 before.bookbar={...before.bookbar,stage:'placing',elapsed:.95,cafe:true}
 assert.deepEqual(completedSeatActivities(before,{...before,bookbar:advanceBookBarRest(before.bookbar,.1,true,true)},true),['cafe:glass'])
})
test('leaning threshold is reachable and awarded once',()=>{
 let s={seat:{id:'upper-0'},phase:'seated',bookbar:createBookBarRest()},ids=[]
 for(let i=0;i<60;i++){const next={...s,bookbar:advanceBookBarRest(s.bookbar,.1)};ids.push(...completedSeatActivities(s,next,false));s=next}
 assert.deepEqual(ids,['bookbar:rest'])
})
test('pickup stamps only when an actual ordered drink is collected',()=>{
 storage();orderDrink(null);assert.equal(collectDrink(),false);assert.deepEqual(readPassport(),{})
 orderDrink({name:'tea'});assert.equal(collectDrink(),true);assert.ok(readPassport()['cafe:pickup'])
})
