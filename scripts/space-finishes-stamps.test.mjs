import test from 'node:test'
import assert from 'node:assert/strict'
import {stampVisit,readMembership} from '../src/cafeMembership.js'
import {mergeRecords} from '../src/recordMerge.js'
import {SPRING_FINISH,TERRACE_GUARD,ATTIC_SILL,BOOKBAR_LIGHTS,stacksFinishes} from '../src/spaceFinishes.js'
import {SPRING_WATER_HEIGHT,SPRING_BATH,BASEMENT_HEIGHT} from '../src/basementLayout.js'
import {walkHeight} from '../src/navigation.js'
import {findClickPath,clearClickSegment} from '../src/clickNavigation.js'
const world={end:45,gateReady:true,entranceOpen:true}
test('stamps retain each visiting character after switching, reload and coupon renewal',()=>{
 let record=stampVisit({visits:[],giftChoice:'keyring'},new Date('2026-12-03T01:00:00Z'),'fox')
 assert.equal(stampVisit(record,new Date('2026-12-03T02:00:00Z'),'ghost'),record)
 record=stampVisit(record,new Date('2026-12-04T01:00:00Z'),'ghost')
 for(let i=5;i<=11;i++)record=stampVisit(record,new Date(`2026-12-${String(i).padStart(2,'0')}T01:00:00Z`),'labrador')
 const loaded=readMembership({getItem:()=>JSON.stringify(record)})
 assert.equal(loaded.visits.length,9)
 assert.equal(loaded.stamps['2026-12-03'].character,'fox')
 assert.equal(loaded.stamps['2026-12-04'].character,'ghost')
 assert.equal(loaded.stamps['2026-12-11'].character,'labrador')
 assert.equal(loaded.giftChoice,'keyring')
})
test('offline stamp merges preserve different days and choose first stamp on the same day',()=>{
 const key='cafe-membership-v1',wrap=r=>({[key]:JSON.stringify(r)})
 const fox=stampVisit({visits:[]},new Date('2026-12-03T01:00:00Z'),'fox')
 const ghost=stampVisit(stampVisit({visits:[]},new Date('2026-12-03T02:00:00Z'),'ghost'),new Date('2026-12-03T15:00:00Z'),'ghost')
 const a=JSON.parse(mergeRecords({},wrap(fox),wrap(ghost))[key]),b=JSON.parse(mergeRecords({},wrap(ghost),wrap(fox))[key])
 assert.deepEqual(a.stamps,b.stamps)
 assert.equal(a.stamps['2026-12-03'].character,'fox');assert.equal(a.stamps['2026-12-04'].character,'ghost')
 assert.deepEqual(JSON.parse(mergeRecords(wrap(a),wrap(a),wrap(a))[key]),a)
 const old=readMembership({getItem:()=>JSON.stringify({visits:['2026-12-01'],stamps:{'2026-12-02':{character:'fox',at:'bad'}}})})
 assert.deepEqual(old,{visits:['2026-12-01']})
})
test('finishes preserve clear stack exits, spring access and close deck elevations',()=>{
 assert.equal(SPRING_FINISH.waterTop,SPRING_WATER_HEIGHT)
 assert.ok(SPRING_FINISH.copingTop-SPRING_FINISH.waterTop<=.08)
 assert.ok(SPRING_FINISH.deckTop>0&&SPRING_FINISH.deckTop<.003,'tiny offset avoids coplanar tile flicker')
 assert.equal(ATTIC_SILL.position[1]+ATTIC_SILL.size[1]/2,0)
 for(const end of [45,70]){
  const trims=stacksFinishes(end)
  assert.ok(trims.every(t=>t.s.every(v=>v>0)))
  for(const t of trims)assert.ok(Math.abs(t.p[2])>2.3+t.s[2]/2,'exit arch stays clear')
  const start={x:end+3,z:0,level:0},goal={x:end+13,z:0,level:0}
  const path=findClickPath(start,goal,{...world,end});assert.ok(path)
 }
 const target={...SPRING_BATH.entry,level:BASEMENT_HEIGHT}
 assert.equal(walkHeight(target.x,target.z,target.level,world),BASEMENT_HEIGHT)
 assert.ok(clearClickSegment({...target,z:target.z+.6},target,world))
})
test('terrace retains guard height while reducing opaque obstruction; book bar remains brighter',()=>{
 assert.equal(TERRACE_GUARD.height,1.2)
 const opaqueShare=TERRACE_GUARD.posts*TERRACE_GUARD.postWidth/15.8
 assert.ok(opaqueShare<.06)
 assert.ok(TERRACE_GUARD.glassOpacity<.08)
 assert.ok(TERRACE_GUARD.height+TERRACE_GUARD.capThickness/2<.76+.65,'guard cap stays below a seated eye line')
 assert.ok(BOOKBAR_LIGHTS[2].intensity>BOOKBAR_LIGHTS[0].intensity*2)
 assert.ok(BOOKBAR_LIGHTS.every(l=>l.position[1]<2))
})
