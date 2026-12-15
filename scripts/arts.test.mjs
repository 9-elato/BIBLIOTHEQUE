import test, {beforeEach,afterEach} from 'node:test'
import assert from 'node:assert/strict'
import {movePlayer,walkHeight,floorName} from '../src/navigation.js'
import {interactionAt} from '../src/interactions.js'
import {findClickPath} from '../src/clickNavigation.js'
import {floors} from '../src/worldMapLayout.js'
import {printSource} from '../src/arts/artwork.js'
import {ARTS_SPOTS,STATIONS,COURSES,LOFT,UPPER,station,nearestStation,stairCenter,stairZ,bridgeX,rise,WALK_LINKS,walkDestination} from '../src/arts/plan.js'
import {normalizeArts,saveArts,artsSnapshot,loadArts,movePot,discover,rarePlant,plantType,plantStops,PLANTS,recommend,hanging,editFrame,EXERCISES,KEY} from '../src/arts/collection.js'
import {startPerformance,stopPerformance,playAction,finishIfDue,performanceSnapshot,movementPose} from '../src/arts/performance.js'
import {localDateKey} from '../src/activityRecords.js'
import {RECORD_KEYS,recordSnapshot,openVault,setRecordAccount} from '../src/recordStorage.js'

const world={end:45,gateReady:true,entranceOpen:true,glassDoor:{open:true,amount:1},time:'night'}
const previous=globalThis.window
beforeEach(()=>{
 globalThis.window=new EventTarget()
 openVault('test',{})
 loadArts()
})
afterEach(()=>{
 stopPerformance()
 setRecordAccount('')
 if(previous===undefined)delete globalThis.window
 else globalThis.window=previous
})

test('continuous walk between atrium, ballroom, studios and conservatory in both directions',()=>{
 const route=[[0,5.95],[0,19],[40,19],[21.35,19],[21.35,12],[23.6,12],[23.6,-9.2],[6,-9.2],[4,-9.2]]
 for(const points of [route,route.toReversed()]){
  let p={x:points[0][0],z:points[0][1],level:UPPER}
  for(const [x,z] of points.slice(1)){
   p=movePlayer(p,x-p.x,z-p.z,world)
   assert.ok(Math.hypot(p.x-x,p.z-z)<.03,'blocked at '+[x,z])
   assert.equal(p.level,z>10||x>20?LOFT:UPPER)
  }
 }
 for(const t of [.1,.4,.72,.9]){
  const y=rise(t)
  assert.equal(floorName(stairCenter(t),stairZ(t),y),'살롱 곡선 계단')
  assert.equal(floorName(bridgeX(t),-9.2,y),'유리 다리')
  for(const [x,z] of [[stairCenter(t)+1.29,stairZ(t)],[bridgeX(t),-8]]){
   assert.equal(walkHeight(x,z,y,world),null)
  }
 }
})

test('notebook walking directions work on both landings, mid-rise and beyond the hidden door',()=>{
 const extra=[{x:stairCenter(.5),z:stairZ(.5),level:rise(.5)},{x:bridgeX(.5),z:-9.2,level:rise(.5)},{x:10,z:19,level:LOFT},{x:25,z:19,level:LOFT}]
 const starts=['conservatory','arcade','grandStair','salon','ballet','movement','belvedere'].map(walkDestination)
 for(const start of [...starts,...extra]){
  const zone=floorName(start.x,start.z,start.level)
  for(const id of WALK_LINKS[zone])assert.ok(findClickPath(start,walkDestination(id),world),zone+' → '+id)
 }
 for(const [from,to] of [['conservatory','glass'],['atelier','frame'],['canvas','back'],['frameReturn','leave']]){
  assert.ok(findClickPath(walkDestination(from),station(to),world),from+' → '+to)
 }
})

test('all map landings and E actions reach their intended floor, with secrets gated',()=>{
 for(const [id,[x,z,y]] of Object.entries(ARTS_SPOTS))assert.equal(walkHeight(x,z,y,world),y,id)
 for(const id of ['glass','moon'])assert.equal(nearestStation(station(id)),null)
 assert.equal(nearestStation({...station('door'),x:-16.6}),null)
 discover('star')
 for(const s of STATIONS){
  assert.equal(walkHeight(s.x,s.z,s.level,world),s.level,s.id)
  assert.equal(interactionAt(s,{world})?.station,s.id,s.id)
 }
 assert.equal(walkHeight(-10.3,-18.6,LOFT,world),null)
})

test('the two hidden destinations appear on the map only after their respective visits',()=>{
 const rooms=()=>floors(45,artsSnapshot())[5].rooms.map(r=>r.id)
 discover('star')
 assert.ok(!rooms().includes('atelier'))
 saveArts({visited:true})
 assert.ok(rooms().includes('atelier')&&!rooms().includes('canvas'))
 saveArts({inside:true});loadArts()
 assert.ok(rooms().includes('canvas'))
})

test('rare flowers follow season and light while pot swaps and first discoveries persist per account',()=>{
 assert.ok(RECORD_KEYS.includes(KEY))
 for(const [season,time,type] of [['winter','night','star'],['spring','morning','star'],['summer','noon','tide'],['autumn','evening','ember'],['winter','morning','rime'],['summer','evening',null]]){
  assert.equal(rarePlant(season,time),type)
 }
 for(const {k,i} of plantStops)assert.ok(PLANTS[plantType(k,i,artsSnapshot(),'summer','morning')])
 const prior=plantType('herb',0,artsSnapshot())
 movePot('herb',0,1)
 discover('mint')
 assert.equal(artsSnapshot().unlocked,false)
 discover('star')
 assert.equal(artsSnapshot().unlocked,true)
 const data=recordSnapshot()
 openVault('other',{});loadArts()
 assert.deepEqual(artsSnapshot().plants,{})
 openVault('test',data);loadArts()
 assert.equal(plantType('herb',1,artsSnapshot()),prior)
 assert.equal(artsSnapshot().plants.star,localDateKey())
 saveArts({plants:{star:'2025-01-01'}});discover('star')
 assert.equal(artsSnapshot().plants.star,'2025-01-01')
})

test('monthly rotation respects deliberate hanging, uploads and safe defaults',()=>{
 const jan=new Date(2026,0,1),feb=new Date(2026,1,1)
 assert.notEqual(hanging(1,artsSnapshot(),jan).id,hanging(1,artsSnapshot(),feb).id)
 assert.notEqual(printSource(hanging(1,artsSnapshot(),jan)),printSource(hanging(1,artsSnapshot(),feb)))
 editFrame(1,{work:'portrait',height:2,offset:0})
 saveArts({custom:{0:{src:'data:image/png;base64,AAAA',title:'새벽'}}})
 editFrame(2,{custom:0})
 loadArts()
 assert.equal(hanging(1,artsSnapshot(),feb).id,'portrait')
 assert.equal(hanging(2).title,'새벽')
 const d=normalizeArts({order:{herb:[1,1]},frames:{1:{work:'unknown',height:-1}},custom:{2:{src:'https://example.com/'}}})
 assert.deepEqual(d.order.herb,normalizeArts().order.herb)
 assert.equal(d.frames[1].height,1)
 assert.deepEqual(d.custom,{})
 assert.equal(saveArts({table:2},{setItem(){throw Error('quota')}}),false)
 assert.equal(artsSnapshot().table,0)
 assert.match(artsSnapshot().error,/저장/)
 assert.deepEqual(['소설','예술','숲','별'].map(title=>recommend({title})),[0,1,2,3])
})

test('studio sessions animate, count only completed sets and accept one ballet tap per beat',()=>{
 for(const kind of Object.keys(EXERCISES)){
  if(kind==='climb')continue
  const s=startPerformance(kind,0,0)
  assert.notDeepEqual(movementPose(s,0),movementPose(s,380),kind)
  stopPerformance();finishIfDue(60000)
 }
 assert.deepEqual(artsSnapshot().sessions,[])
 startPerformance('barre',0,0)
 playAction(null,315);playAction(null,625);playAction(null,627)
 assert.equal(performanceSnapshot().score,1)
 finishIfDue(9000)
 assert.equal(artsSnapshot().sessions.length,0)
 finishIfDue(10500);finishIfDue(11000);loadArts()
 assert.equal(artsSnapshot().sessions.length,1)
 assert.match(artsSnapshot().sessions[0].detail,/1\/16박/)
})

test('both climbing routes track correct holds, allow retries and record only the summit',()=>{
 COURSES.forEach(({route,name},i)=>{
  startPerformance('climb',i,0)
  playAction((route[0]+1)%3,100)
  assert.equal(performanceSnapshot().step,0)
  route.forEach((lane,j)=>playAction(lane,(j+1)*730))
  const last=route.length*730
  assert.ok(movementPose(performanceSnapshot(),last+500).y>3)
  finishIfDue(last+300)
  assert.equal(artsSnapshot().sessions.length,i)
  finishIfDue(last+710)
  assert.ok(artsSnapshot().sessions[0].detail.includes(name))
  assert.equal(artsSnapshot().sessions.length,i+1)
 })
})
