import test from 'node:test'
import assert from 'node:assert/strict'
import {openGarden,gardenKey} from '../src/gardenJournal.js'
import {RECORD_KEYS} from '../src/recordStorage.js'
import {randomKey,seal,unseal} from '../src/manorAccess.js'
import {groveBench,pillars,lamps,gate,groveY,groveAction,groveStations,passageY} from '../src/whisperGarden.js'
import {makeThermalDoors,advanceThermalDoors} from '../src/thermalDoors.js'
import {walkHeight,movePlayer,floorName} from '../src/navigation.js'
import {findClickPath} from '../src/clickNavigation.js'
import {interactionAt} from '../src/interactions.js'
import {startSitting,advanceSeating,startStanding} from '../src/seating.js'
import {spaAudioMix} from '../src/forestSpaState.js'
import {dens,clearDune,mouseAt,moveMouse} from '../src/filmAlley/jerboa.js'
import {sandFloor} from '../src/filmAlley/terrain.js'
import {byFilm,roomZ} from '../src/filmAlley/places.js'

const storage=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}}
const world={end:43,gateReady:true},at=(x,z)=>({x,z,level:passageY(z)})
test('gate and stairs connect the hot springs, all three stalks, the memory bowl and the seat both ways',()=>{
 const stations=groveStations.map(s=>at(...s.at))
 const entry=at(19,28.36),seat=at(groveBench.entry.x,groveBench.entry.z)
 const points=[entry,at(26.15,44.8),at(gate.x,53.28),...stations,seat]
 for(const [i,to] of points.entries()){
  assert.equal(walkHeight(to.x,to.z,to.level,world),to.level)
  if(!i)continue
  assert.ok(findClickPath(points[i-1],to,world),JSON.stringify(to))
  assert.ok(findClickPath(to,points[i-1],world),JSON.stringify(to))
 }
 for(const [i,p] of stations.entries()){
  assert.equal(groveAction(p).id,groveStations[i].id)
  assert.equal(interactionAt(p,{world}).station,groveStations[i].id)
 }
 assert.equal(floorName(seat.x,seat.z,seat.level),'기억의 연못')
 assert.equal(walkHeight(25,76,groveY,world),null)
 for(const {x,z} of pillars)assert.equal(walkHeight(x,z,groveY,world),null)
 for(const [x,,z] of lamps)assert.equal(walkHeight(x,z,passageY(z),world),null)
 assert.equal(spaAudioMix({...seat,x:1250},'sunny','summer').bamboo,0)
 assert.equal(walkHeight(24.5,50,groveY,world),null)
 assert.equal(walkHeight(28,52,groveY,world),null)
 const doors=makeThermalDoors(),live={...world,thermalDoors:doors}
 const traverse=(z,dir)=>{
  let p=at(gate.x,z)
  assert.equal(groveAction(p,doors).id,'gate')
  assert.equal(walkHeight(gate.x,gate.z,groveY,live),null)
  for(let i=0;i<115;i++){
   advanceThermalDoors(doors,p,1/60)
   p=movePlayer(p,0,dir*.058,live)
  }
  assert.ok((p.z-gate.z)*dir>3.6)
  for(let i=0;i<70;i++)advanceThermalDoors(doors,p,1/60)
  assert.equal(doors.bamboo,0)
 }
 traverse(53.4,1);traverse(57,-1)
 assert.equal(interactionAt(seat,{world}).seat.id,groveBench.id)
 let sitting=startSitting({...seat,yaw:0},groveBench,world)
 for(let i=0;i<160;i++)sitting=advanceSeating(sitting,1/60,world).seating
 assert.equal(sitting.phase,'seated')
 sitting=startStanding(sitting,world)
 for(let i=0;i<160&&sitting;i++)sitting=advanceSeating(sitting,1/60,world).seating
 assert.equal(sitting,null)
 assert.ok(spaAudioMix(seat,'sunny','summer').bamboo>.85)
 assert.equal(spaAudioMix({...seat,level:0},'sunny','summer').bamboo,0)
})
test('secrets and memories are separate, unreadable without the phrase, and deletions survive reopening',async()=>{
 const store=storage(),owner='guest',phrase='soft leaves around a stone arch'
 const journal=await openGarden(owner,null,phrase,store)
 await journal.add('basin','private sample memory')
 await journal.add('dawn','a private sample secret')
 const raw=store.getItem(gardenKey(owner))
 assert.ok(!raw.includes('private sample')&&!raw.includes(phrase))
 assert.ok(!RECORD_KEYS.includes(gardenKey(owner)))
 await assert.rejects(openGarden(owner,null,'different words',store))
 assert.equal(store.getItem(gardenKey(owner)),raw)
 const reopened=await openGarden(owner,null,phrase,store)
 assert.equal(reopened.list('dawn')[0].text,'a private sample secret')
 assert.equal(reopened.list('wind').length,0)
 await reopened.remove(reopened.list('basin')[0].id)
 await assert.rejects(journal.add('moon','outdated tab'))
 const restored=await openGarden(owner,null,phrase,store)
 assert.equal(restored.list('basin').length,0)
 assert.equal(restored.list('dawn').length,1)
})
test('account changes, quota failures and damaged envelopes cannot overwrite saved entries',async()=>{
 const store=storage(),key=randomKey(),box={seal:data=>seal(key,data),open:text=>unseal(key,text)}
 const a=await openGarden('manor:one',box,null,store),b=await openGarden('manor:two',box,null,store)
 await a.add('moon','testing inside the grove')
 assert.equal(b.list('moon').length,0)
 store.setItem(gardenKey('manor:two'),store.getItem(gardenKey('manor:one')))
 await assert.rejects(openGarden('manor:two',box,null,store))
 store.setItem(gardenKey('manor:two'),'broken')
 await assert.rejects(openGarden('manor:two',box,null,store))
 assert.equal(store.getItem(gardenKey('manor:two')),'broken')
 store.setItem=()=>{throw Error('full')}
 await assert.rejects(a.remove(a.list('moon')[0].id))
 assert.equal(a.list('moon').length,1)
})
test('jerboas hop on the same sand surface as the player and avoid stone and thumpers',()=>{
 let seed=613
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(const p of dens){
  const m=mouseAt(p)
  const visitor={x:byFilm.sirocco.cx+p[0]+.6,z:roomZ+p[1]}
  moveMouse(m,.045,visitor,random)
  assert.ok(m.x<p[0])
  let travel=0,paused=false
  for(let i=0;i<20000;i++){
   const {x,z}=m
   moveMouse(m,1/30,null,random)
   assert.ok(clearDune(m.x,m.z))
   assert.equal(m.y,sandFloor(m.x,m.z))
   const step=Math.hypot(m.x-x,m.z-z)
   assert.ok(step<.17)
   travel+=step
   if(!step)paused=true
  }
  assert.ok(paused&&travel>250)
 }
})
