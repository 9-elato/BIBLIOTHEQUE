import test from 'node:test'
import assert from 'node:assert/strict'
import {alleyZ} from '../src/alleyPlacement.js'
import {alleyPortalTransition,alleyZone,ALLEY_INTERIORS,shopPoint,visitAt} from '../src/villageLayout.js'
import {ROOM_SPOTS} from '../src/layout.js'
import {floors} from '../src/worldMapLayout.js'
import {findClickPath} from '../src/clickNavigation.js'
import {meadowHeight} from '../src/meadowLayout.js'
import {walkHeight,movePlayer,floorName} from '../src/navigation.js'
import {interactionAt} from '../src/interactions.js'
import {byFilm,filmRooms,frontPoint,entry,roomZ,openAt} from '../src/filmAlley/places.js'
import {galleryY,siteObjects,beacons,sandFloor} from '../src/filmAlley/terrain.js'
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
 for(const f of filmRooms){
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
test('patisserie counters, lamplighter, belfry and thumpers have reachable interaction points',()=>{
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
