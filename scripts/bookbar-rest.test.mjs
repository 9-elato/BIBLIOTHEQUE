import test from 'node:test'
import assert from 'node:assert/strict'
import {createBookBarRest,advanceBookBarRest,applyBookBarAction,requestBookBarStand,bookBarCanStand,bookBarGlassMotion,bookBarCoaster,bookBarRestLabel} from '../src/bookBarRest.js'
import {READING_SOFA_SEATS} from '../src/readingLoungeLayout.js'
import {GARDEN_SEATING,TROPICALS} from '../src/greenhouseLayout.js'

const tick=(s,seconds,drink=true)=>{for(let i=0;i<seconds*60;i++)s=advanceBookBarRest(s,1/60,true,drink);return s}
const seated=()=>({seat:READING_SOFA_SEATS[0],phase:'seated',bookbar:tick(createBookBarRest(),2)})
test('bookbar sipping cannot overlap posture or placing and returns to held glass',()=>{
 const s=seated()
 assert.ok(applyBookBarAction(s,'sip',true))
 assert.equal(applyBookBarAction(s,'rest',true),false)
 assert.equal(applyBookBarAction(s,'glass',true),false)
 let previous=0
 for(let i=0;i<210;i++){
  s.bookbar=advanceBookBarRest(s.bookbar,1/60)
  const m=bookBarGlassMotion(s.bookbar)
  assert.ok(Math.abs(m.sip-previous)<.04,'smooth hand motion')
  assert.equal(m.shelf,0);previous=m.sip
 }
 assert.equal(s.bookbar.stage,'held')
})
test('standing during each glass action finishes the action and retrieves the glass first',()=>{
 for(const stage of ['held','sipping','placing','parked','lifting']){
  const s=seated();s.bookbar.stage=stage;s.bookbar.elapsed=.3
  assert.ok(requestBookBarStand(s));assert.equal(bookBarCanStand(s.bookbar),false)
  for(let i=0;i<360&&!bookBarCanStand(s.bookbar);i++)s.bookbar=advanceBookBarRest(s.bookbar,1/60)
  assert.ok(bookBarCanStand(s.bookbar),stage)
  assert.equal(bookBarGlassMotion(s.bookbar).shelf,0)
  assert.ok(s.bookbar.lean<.012)
 }
})
test('missing drink and unrelated seats cannot trigger a sip',()=>{
 const s=seated();assert.equal(applyBookBarAction(s,'sip',false),false)
 s.bookbar.stage='parked';s.bookbar=tick(s.bookbar,1,false)
 assert.equal(s.bookbar.stage,'held')
 s.seat={id:'conservatory-reading'}
 assert.equal(applyBookBarAction(s,'rest',true),false)
 assert.equal(requestBookBarStand(s),false)
})
test('parked glasses remain on separate side coasters and preserve posture labels',()=>{
 for(const seat of READING_SOFA_SEATS){
  const p=bookBarCoaster(seat.id)
  assert.ok(Math.abs(Math.hypot(p.x-seat.x,p.z-seat.z)-Math.hypot(.92,.1))<1e-8)
  assert.equal(p.y,8.05)
 }
 const s={...createBookBarRest(),stage:'parked',lean:.12}
 assert.equal(bookBarGlassMotion(s).shelf,1)
 assert.match(bookBarRestLabel(s),/기대어/)
})
test('greenhouse botanical and outlook seats are separated and clear of planting',()=>{
 const a=GARDEN_SEATING.find(s=>s.zone==='botanical'),b=GARDEN_SEATING.find(s=>s.zone==='outlook')
 assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>6)
 assert.equal(b.turn,-Math.PI/2)
 assert.ok(b.entry.z>b.z+1)
 for(const s of [a,b])for(const p of TROPICALS)assert.ok(Math.hypot(s.x-p.x,s.z-p.z)>1.5)
})
