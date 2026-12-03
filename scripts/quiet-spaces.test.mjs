import test from 'node:test'
import assert from 'node:assert/strict'
import {quietActionAt,QUIET_STATIONS,COPY_DESK,HERB_STATION,RAIN_REST,corridorRoofAt,underRainCorridor} from '../src/quietLayout.js'
import {writingStep,deliverWriting,saveWriting,readWriting,teaStep,rainMix,WRITING_KEY} from '../src/quietActivities.js'
import {setPrivateSeat,privateSnapshot,privateAction} from '../src/privateRest.js'
import {LETTER_KEY,readLetters} from '../src/futureLetters.js'
import {walkHeight,movePlayer,stairPoint} from '../src/navigation.js'
import {findClickPath,clearClickSegment} from '../src/clickNavigation.js'
import {cafeX,cafeZ} from '../src/cafeExpansion.js'
import {MEADOW_STAIRS} from '../src/eastMeadowLayout.js'
import {RAIN_BENCH,RAIN_TABLE} from '../src/quietLayout.js'
import {SEATS,startSitting,advanceSeating,startStanding} from '../src/seating.js'
import {interactionAt} from '../src/interactions.js'
const world={end:45,gateReady:true,entranceOpen:true},memory=()=>{const map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)}}
test('writing requires copy, fold and seal before posting; retries do not duplicate letters',()=>{
 const storage=memory();let d={id:'a',text:'오늘의 조용한 한 문장',pen:'fountain',stage:'draft'}
 assert.equal(writingStep(d,'seal'),d);assert.throws(()=>deliverWriting(storage,d))
 for(const action of ['copy','fold','seal'])d=writingStep(d,action)
 saveWriting(storage,d);const now=new Date('2028-02-29T01:00:00Z'),first=deliverWriting(storage,d,now)
 assert.equal(first.openOn,'2029-02-28');deliverWriting(storage,d,now)
 assert.equal(readLetters(storage).length,1);assert.equal(readWriting(storage).a.stage,'posted')
 assert.equal(readLetters(storage)[0].body,d.text)
})
test('failed draft write after posting can be retried without losing or duplicating the letter',()=>{
 const base=memory(),d={id:'retry',text:'보존할 문장',stage:'sealed'},storage={getItem:base.getItem,setItem(k,v){if(k===WRITING_KEY)throw Error('quota');base.setItem(k,v)}}
 assert.throws(()=>deliverWriting(storage,d));assert.equal(JSON.parse(base.getItem(LETTER_KEY)).length,1)
 deliverWriting(base,d);assert.equal(readLetters(base).length,1)
 base.setItem(WRITING_KEY,'bad json');assert.throws(()=>saveWriting(base,d));assert.equal(base.getItem(WRITING_KEY),'bad json')
})
test('tea sequence cannot drink empty cups and supports another sip',()=>{
 let s={herb:'mint',stage:'card'};assert.equal(teaStep(s,'sip'),s);assert.equal(teaStep(s,'water'),s)
 for(const action of ['warm','leaves','water','sip','finish'])s=teaStep(s,action)
 assert.equal(s.stage,'ready');assert.equal(teaStep(s,'sip').stage,'sipping')
})
test('private actions require a completed sit and stop outside the room',()=>{
 setPrivateSeat('cafe-private-0',false);privateAction('rest');assert.equal(privateSnapshot().relaxed,false)
 setPrivateSeat('cafe-private-0',true);privateAction('rest');privateAction('light')
 assert.equal(privateSnapshot().relaxed,true);assert.equal(privateSnapshot().light,'rest')
 setPrivateSeat(null,false);privateAction('rest');assert.equal(privateSnapshot().roomId,null)
})
test('all new activities have valid visitor positions and ground click routes',()=>{
 for(const s of QUIET_STATIONS){assert.equal(walkHeight(s.x,s.z,s.level,world),s.level,s.kind);assert.equal(quietActionAt(s)?.kind,s.kind);assert.equal(quietActionAt({...s,level:s.level+7.2}),null)}
 const start={x:cafeX(-19.5),z:cafeZ(22.5),level:0}
 assert.ok(findClickPath(start,COPY_DESK.approach,world),'cafe alcove reachable')
 assert.ok(findClickPath({x:6.8,z:-16,level:7.2},HERB_STATION.approach,world),'tea table reachable')
 assert.ok(findClickPath({x:21,z:-15.9,level:0},RAIN_REST,world),'rain shelter reachable')
 assert.equal(walkHeight(cafeX(COPY_DESK.x),cafeZ(COPY_DESK.z),0,world),null,'desk is solid')
})
test('covered stair preserves dry walk route and roof headroom',()=>{
 let previous
 for(let i=0;i<=50;i++){const [x,level,z]=stairPoint(MEADOW_STAIRS,i/50);assert.ok(corridorRoofAt(x)-level>3);assert.ok(underRainCorridor(x,z));const point={x,z,level};if(previous){const m=movePlayer(previous,x-previous.x,z-previous.z,world);assert.ok(Math.hypot(m.x-x,m.z-z)<.02)}previous=point}
 assert.ok(underRainCorridor(22.6,-15.9));assert.equal(underRainCorridor(22.6,-18.4),false)
})
test('rain layers fade by distance and remain off in dry weather',()=>{
 const near=rainMix(RAIN_REST,'rain',true),far=rainMix({x:60,z:0},'rain',true)
 assert.ok(near.roof>near.leaves);assert.ok(near.soil>0);assert.deepEqual(far,{roof:0,leaves:0,soil:0})
 assert.deepEqual(rainMix(RAIN_REST,'sunny',true),far)
 assert.ok(rainMix(RAIN_REST,'rain',false).roof<near.roof)
})
test('rain alcove seating and standing table keep the stair landing clear',()=>{
 const bench=SEATS.find(s=>s.id===RAIN_BENCH.id),p={...bench.entry,level:0,yaw:0}
 assert.equal(interactionAt(p,{world}).seat.id,bench.id,'bench approach offers sitting rather than umbrella panel')
 assert.ok(findClickPath({x:20.5,z:-15.9,level:0},p,world))
 assert.equal(walkHeight(RAIN_BENCH.x,RAIN_BENCH.z,0,world),null)
 assert.equal(walkHeight(RAIN_TABLE.x,RAIN_TABLE.z,0,world),null)
 assert.equal(walkHeight(RAIN_TABLE.x,-16.45,0,world),0)
 assert.equal(quietActionAt({x:RAIN_TABLE.x,z:-16.45,level:0})?.kind,'quiet-rain')
 for(let x=20.5;x<24;x+=.1)for(const z of [-16.2,-15.6])assert.equal(walkHeight(x,z,0,world),0,'two passing lanes')
 const finish=state=>{let result;for(let i=0;i<180;i++){result=advanceSeating(state,1/60,world);state=result.seating;if(!state||state.phase==='seated')return result}assert.fail('seating stalled')}
 const rest=finish(startSitting(p,bench,world));assert.equal(rest.seating.phase,'seated')
 assert.ok(underRainCorridor(rest.pose.x,rest.pose.z),'seated visitor is roofed')
 const left=finish(startStanding(rest.seating,world));assert.equal(left.seating,null);assert.equal(walkHeight(left.pose.x,left.pose.z,0,world),0)
})
