import test from 'node:test'
import assert from 'node:assert/strict'
import {planLocation,shopAt,planBounds} from '../src/filmAlley/shopPlan.js'
import {advanceWorm,dismountSpot,startWorm,stopWorm,stride,topSpeed} from '../src/filmAlley/wormPath.js'
import {crags} from '../src/filmAlley/terrain.js'
import {cafeX,cafeZ} from '../src/cafeExpansion.js'
import {alleyZ} from '../src/alleyPlacement.js'
import {alleyPortalTransition,alleyZone,ALLEY_INTERIORS,shopPoint,visitAt} from '../src/villageLayout.js'
import {ROOM_SPOTS} from '../src/layout.js'
import {floors} from '../src/worldMapLayout.js'
import {findClickPath} from '../src/clickNavigation.js'
import {meadowHeight} from '../src/meadowLayout.js'
import {walkHeight,movePlayer,floorName} from '../src/navigation.js'
import {interactionAt} from '../src/interactions.js'
import {byFilm,filmRooms,frontPoint,entry,roomZ,openAt,entranceDepth,trailTap} from '../src/filmAlley/places.js'
import {galleryY,cemeteryGuides,siteObjects,beacons,sandFloor} from '../src/filmAlley/terrain.js'
import {emptyFilm,collectTicket,FILM_KEY,saveMemory,setMix,readFilm,actions} from '../src/filmAlley/records.js'
import {soundtrack,playPlace} from '../src/filmAlley/score.js'
import {readBackup,planRestore,describeBackup} from '../src/recordBackup.js'
import {mergeRecords} from '../src/recordMerge.js'

const world={end:43,gateReady:true,entranceOpen:true}
const point=([x,z,level=0])=>({x,z,level,character:'fox'})
const local=(id,x,z,y=0)=>point([byFilm[id].cx+x,roomZ+z,y])
const step=(from,to)=>{
 const p=movePlayer(from,to.x-from.x,to.z-from.z,world)
 assert.ok(Math.hypot(p.x-to.x,p.z-to.z)<.005,JSON.stringify({from,to,p}))
 return p
}
const action=p=>interactionAt(p,{world})
const store=()=>{
 const map=new Map()
 return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}
}
test('a continuous level street, all thresholds and their exits work both ways',()=>{
 const middle=point([-8,alleyZ(126)])
 step(point([-8,alleyZ(114)]),middle)
 for(const f of filmRooms.filter(f=>!f.secret)){
  const near=point(frontPoint(f,1.8)),threshold=point(frontPoint(f,-.42))
  assert.ok(findClickPath(middle,near,world),f.name)
  assert.equal(action(near).gate.id,f.id)
  assert.equal(visitAt(near.x,near.z),null)
  const transfer=alleyPortalTransition(near,step(near,threshold))
  assert.deepEqual(transfer,entry(f))
  assert.equal(floorName(transfer.x,transfer.z,0),f.name)
  assert.equal(visitAt(transfer.x,transfer.z),f.id)
  assert.equal(alleyPortalTransition(transfer,transfer),null)
  const out=step(transfer,local(f.id,0,f.d/2-.88))
  const street=alleyPortalTransition(transfer,out)
  assert.equal(alleyZone(street.x,street.z),'작은 골목')
  assert.equal(walkHeight(street.x,street.z,0,world),0)
  assert.equal(alleyPortalTransition(street,street),null)
  assert.ok(findClickPath(street,middle,world))
  assert.ok(meadowHeight(street.x,street.z)<0)
  assert.equal(walkHeight(...ROOM_SPOTS[f.id].slice(0,3),world),0)
 }
})
test('both secret paths lead to clues until visited and the candy shop facade awards no ticket',()=>{
 const plan=visits=>floors(43,{},undefined,[],false,visits)[4]
 for(const f of filmRooms.filter(f=>f.secret)){
  const find=visits=>plan(visits).rooms.find(r=>r.key===f.id)
  assert.equal(find({}).clue.approach,'film-fork')
  assert.equal(find({[f.id]:'2026-12-20'}).id,f.id)
 }
 assert.equal(visitAt(...ROOM_SPOTS['candy-shop']),null)
 const inner=ALLEY_INTERIORS.find(s=>s.kind==='candy')
 assert.equal(visitAt(...shopPoint(inner,0,28)),'bonbon')
 assert.equal(action(point(shopPoint(inner,-1.3,26))).station,'bonbon:temper')
 assert.equal(action(point(shopPoint(inner,-4.51,28))).station,'bonbon:temper')
})
test('bath steps lower the visitor into the water and the separate gallery has continuous stairs',()=>{
 const entryPoint=entry(byFilm.akari)
 const pool=step(entryPoint,local('akari',0,-1))
 assert.equal(pool.level,-1.06)
 assert.equal(action(pool).station,'akari:bather')
 assert.equal(step(pool,entryPoint).level,0)
 const foot=step(entryPoint,local('akari',-7.27,6))
 const head=step(foot,local('akari',-7.27,-8))
 assert.equal(head.level,galleryY)
 const tea=step(head,local('akari',3,-8))
 assert.equal(action(tea).station,'akari:tea')
 assert.equal(step(head,foot).level,0)
 assert.equal(walkHeight(620,roomZ-5.89,galleryY,world),null)
 assert.equal(action(local('akari',3.9,7)).station,'akari:herbs')
})
test('cemetery visitors can reach both guides without walking through them',()=>{
 for(const g of cemeteryGuides){
  const {x,z}=local('vesper',g.x,g.z)
  assert.equal(walkHeight(x,z,0,world),null)
  const approach=local('vesper',g.x,g.z+1.55)
  assert.equal(action(approach).station,'vesper:'+g.station)
  assert.ok(findClickPath(entry(byFilm.vesper),approach,world))
 }
})
test('patisserie counters, cemetery guides, belfry and thumpers have reachable interaction points',()=>{
 assert.ok(siteObjects.vesper.some(([id])=>id==='keeper'))
 assert.equal(siteObjects.sirocco.filter(([,title])=>title.includes('덤퍼')).length,3)
 for(const id of ['vesper','mendls','sirocco']){
  let start=entry(byFilm[id])
  for(const [key,,x,z] of siteObjects[id]){
   const goal=local(id,x,z+(id==='mendls'&&z>0?2.65:2.06),id==='sirocco'?sandFloor(x,z+2.06):0)
   assert.equal(action(goal)?.station,id+':'+key)
   assert.ok(findClickPath(start,goal,world),key)
   start=goal
  }
 }
 for(const [x,z] of beacons)assert.equal(walkHeight(1250+x,60+z,0,world),null)
})
test('film keepsakes are repeat-safe and backup includes settings, first visit and discoveries',()=>{
 const storage=store(),day=new Date('2026-12-09T00:00:00Z')
 for(const id of Object.keys(byFilm)){
  assert.ok(collectTicket(id,day,storage))
  assert.equal(collectTicket(id,new Date(),storage),false)
 }
 assert.throws(()=>saveMemory('ribbon',actions.ribbon[0],storage))
 saveMemory('pastry',actions.pastry[1],storage)
 saveMemory('ribbon',actions.ribbon[0],storage)
 assert.throws(()=>saveMemory('chime',true,storage))
 for(const key of ['wick0','wick1','wick2','chime','vane2'])saveMemory(key,true,storage)
 setMix('akari',{music:0,effects:.35},storage)
 const original=readFilm(storage)
 const pack=value=>({[FILM_KEY]:JSON.stringify(value)})
 const file=readBackup(JSON.stringify({account:'',records:pack(original)}),'')
 assert.match(describeBackup(file),/기념표 5장/)
 const a={...emptyFilm(),tickets:{akari:'2026-12-02'},memories:{vane0:true}}
 const plan=planRestore({account:'',records:pack(a),drafts:{}},file)
 const combined=JSON.parse(plan.records[FILM_KEY])
 assert.equal(combined.tickets.akari,'2026-12-02')
 assert.equal(combined.tickets.mendls,day.toISOString())
 assert.ok(combined.memories.vane0&&combined.memories.vane2&&combined.memories.chime)
 assert.equal(combined.sound.akari.music,0)
 assert.deepEqual(mergeRecords({},plan.records,pack(original)),plan.records)
 storage.setItem(FILM_KEY,'broken')
 assert.throws(()=>collectTicket('bonbon',day,storage))
 assert.equal(storage.getItem(FILM_KEY),'broken')
 assert.throws(()=>readBackup(JSON.stringify({account:'',records:pack({...a,tickets:{akari:false}})}),''))
})
test('hours dim the shops without closing them, each score respects its own channel levels',()=>{
 const levels={effectsVolume:1,musicVolume:.5},candy={music:false,sound:true}
 assert.ok(openAt('akari','night')&&!openAt('mendls','night')&&!openAt('bonbon','night'))
 const music=(id,t)=>soundtrack(byFilm[id].name,true,t,emptyFilm(),levels,candy)
 assert.equal(music('bonbon','noon').music,0)
 assert.ok(music('akari','morning').effects<music('akari','night').effects)
 assert.ok(music('mendls','noon').music>music('mendls','night').music)
 const phrases=new Set()
 for(const id of ['akari','mendls','sirocco','vesper','street']){
  const notes=[],noises=[]
  const fx={tone:()=>{},rustle:hz=>noises.push(hz)}
  for(let i=0;i<40;i++)playPlace(id,i,'night','rain',true,{tone:hz=>notes.push(hz)},fx)
  assert.ok(notes.length&&noises.length)
  phrases.add(notes.join('/'))
 }
 assert.equal(phrases.size,5)
})

test('open trails preserve strides, heading and lateral position in both directions',()=>{
 for(const f of filmRooms.filter(f=>f.secret)){
  for(const offset of [-1.7,0,1.7]){
   const start=point([f.gate[0]+offset,alleyZ(149)])
   assert.notEqual(action(start)?.type,'filmGate')
   const tap=trailTap(start,start.x,alleyZ(153))
   assert.ok(tap&&findClickPath(start,tap,world))
   const next=step(start,point([start.x,alleyZ(150.12)]))
   const into=alleyPortalTransition(start,{...next,yaw:Math.PI,bodyYaw:0})
   assert.ok(into.trail)
   assert.equal(visitAt(into.x,into.z),f.id)
   const tapBack=trailTap(into,into.x,roomZ+entranceDepth(f)+1)
   assert.ok(tapBack&&findClickPath(into,tapBack,world))
   assert.ok(Math.abs(into.x-f.cx+offset)<1e-6)
   assert.ok(Math.abs(into.z-roomZ-entranceDepth(f)+.12)<1e-6)
   const out=step(into,local(f.id,-offset,entranceDepth(f)+.13))
   const back=alleyPortalTransition(into,out)
   assert.ok(Math.abs(back.x-start.x)<1e-6)
   assert.ok(Math.abs(back.z-alleyZ(149.87))<1e-6)
   assert.ok(Math.abs(Math.cos(back.yaw)+1)<1e-6)
   assert.equal(walkHeight(back.x,back.z,0,world),0)
  }
 }
})
test('both hotel stairways connect all galleries without a drop into the lobby',()=>{
 for(const side of [-1,1]){
  const at=(x,z,y=0)=>local('mendls',side*x,z,y)
  let p=step(entry(byFilm.mendls),at(12.3,10))
  for(const y of [5.16,9.96]){
   assert.ok(findClickPath(p,at(12.3,-9,y),world),'walk up a flight by tapping its landing')
   p=step(p,at(12.3,-9))
   assert.equal(p.level,y)
   p=step(p,at(9.68,-11.51))
   p=step(p,at(-9.68,-11.51))
   p=step(p,at(-9.68,11.5))
   p=step(p,at(0,11.5))
   const front=step(p,at(0,12.25))
   assert.equal(alleyPortalTransition(p,front),null)
   assert.equal(walkHeight(p.x,roomZ+10.7,y,world),null)
   p=step(p,at(9.68,11.5))
   p=step(p,at(12.3,10))
  }
  for(const y of [5.16,0]){
   p=step(p,at(9.68,10))
   p=step(p,at(9.68,-9))
   p=step(p,at(12.3,-9))
   p=step(p,at(12.3,10))
   assert.equal(p.level,y)
  }
 }
})

test('shop plans follow interior coordinates, stair levels and saved film IDs',()=>{
 assert.equal(byFilm.mendls.name,'그랜드부다페스트 호텔 파티세리')
 assert.equal(byFilm.akari.name,'센과 치히로의 행방불명 온천')
 assert.equal(byFilm.bonbon.name,'찰리와 초콜릿 공장')
 for(const f of [byFilm.vesper,byFilm.sirocco])assert.equal(shopAt(f.name),undefined)
 for(const room of ALLEY_INTERIORS){
  const shop=shopAt(room.name)
  const position=planLocation(shop,{...point(shopPoint(room,2,-3)),yaw:-room.turn})
  assert.ok(Math.abs(position.x-2)<1e-6&&Math.abs(position.z+3)<1e-6)
  assert.equal(position.angle,0)
  assert.equal(planLocation(shop,point(ROOM_SPOTS[room.id])),null)
 }
 const cafe=shopAt('BOOk 2층 사색실')
 assert.equal(planLocation(cafe,point([cafeX(-42),cafeZ(23),7.2])).floor,1)
 for(const [id,y,floor] of [['akari',-1.06,0],['akari',4.2,1],['mendls',0,0],['mendls',5.16,1],['mendls',9.96,2]]){
  const shop=shopAt(byFilm[id].name),location=planLocation(shop,local(id,1,-11.5,y))
  assert.equal(location.floor,floor)
  assert.equal(location.x,1)
  assert.equal(location.z,-11.5)
  assert.ok(planBounds(shop,floor)[2]<=location.z)
 }
})
test('rider sets heading and cruising speed, brakes and dismounts on walkable sand',()=>{
 const p=startWorm(0),{x,z}=p
 for(let i=0;i<30;i++)advanceWorm(p,{},.1)
 assert.deepEqual([p.x,p.z],[x,z])
 for(let i=0;i<7;i++)advanceWorm(p,{ArrowLeft:true},.1)
 assert.ok(p.yaw< -1)
 for(let i=0;i<6;i++)advanceWorm(p,{ArrowUp:true},.1)
 assert.ok(p.x<x&&p.z<z)
 const speed=p.speed
 advanceWorm(p,{},.1)
 assert.equal(speed,p.speed)
 advanceWorm(p,{ArrowDown:true},.1)
 assert.ok(p.speed<speed)
 stopWorm(p)
 assert.equal(p.speed+p.target,0)
})
test('free steering from every thumper keeps the rider clear of cliffs and the body connected',()=>{
 for(const [index] of beacons.entries()){
  const p=startWorm(index)
  for(let frame=0;frame<900;frame++){
   advanceWorm(p,{ArrowUp:true,ArrowLeft:frame%180<22,ArrowRight:frame%125>112},.1)
   assert.ok(p.speed>=0&&p.speed<=topSpeed)
   const [wx,wz,y]=dismountSpot(p)
   const ground=walkHeight(wx,wz,y,world)
   assert.ok(ground!==null&&Math.abs(ground-y)<1e-8)
   for(const [x,z,r] of crags)assert.ok(Math.hypot(p.x-x,p.z-z)>r*1.45+3.2)
   for(const [x,z] of beacons)assert.ok(Math.hypot(p.x-x,p.z-z)>3.3)
   for(let i=1;i<p.segments.length;i++){
    const a=p.segments[i-1],b=p.segments[i]
    assert.ok(Math.abs(Math.hypot(b.x-a.x,b.z-a.z)-stride)<1e-5)
   }
  }
 }
})
