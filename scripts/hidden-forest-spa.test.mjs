import test from 'node:test'
import assert from 'node:assert/strict'
import {GARDEN_BATHS,SPA_SEATS,SPA_STATIONS,spaActionAt,spaBathAt,spaZone} from '../src/forestSpaLayout.js'
import {BASEMENT_HEIGHT as H,SPRING_BATH} from '../src/basementLayout.js'
import {spaOutfit,spaFire,changeSpaOutfit,leaveSpa,endSpaRest,spaVisitSnapshot,updateSpaVisit,updateSpa,loadSpa,spaSnapshot,spaAudioMix} from '../src/forestSpaState.js'
import {SPA_MENU,changeRobe,spaItems,startSpaRest,sipAtSpa,advanceSpaSip,spaPosture} from '../src/spaRest.js'
import {advanceSpaWater,requestSpaReturn} from '../src/forestSpaMotion.js'
import {SEATS,startSitting,startStanding,advanceSeating} from '../src/seating.js'
import {ROOM_SPOTS} from '../src/layout.js'
import {walkHeight} from '../src/navigation.js'
import {interactionAt} from '../src/interactions.js'
import {drinkSipContact} from '../src/seatDrinkPose.js'
import {CHARACTER_PROFILES} from '../src/avatarCharacters.js'

const world={end:45,gateReady:true,entranceOpen:true}
const approach=s=>({...s.entry,level:H,yaw:0})
test('five outdoor pools have working map, station, rim, seated and return points',()=>{
 const [x,z,y]=ROOM_SPOTS['spa-garden']
 assert.equal(walkHeight(x,z,y,world),H)
 assert.equal(spaZone(x,z),'숲 노천탕')
 assert.equal(new Set(GARDEN_BATHS.map(b=>b.tint)).size,5)
 for(const pool of GARDEN_BATHS){
  const seat=spaBathAt(pool.id),from=approach(seat)
  assert.deepEqual(ROOM_SPOTS[seat.id].slice(0,3),[from.x,from.z,H])
  assert.equal(interactionAt(from,{world}).station,pool.id)
  assert.equal(walkHeight(pool.x,pool.z,H,world),null)
  let sitting=startSitting(from,seat,world),last=from
  const stages=new Set()
  for(let frame=0;frame<226;frame++){
   const {seating,pose}=advanceSeating(sitting,1/60,world)
   stages.add(pose.bathStage)
   if(pose.bathStage==='feet')assert.ok(Math.abs(pose.z-seat.rim.z)<.001)
   assert.ok(Math.hypot(pose.x-last.x,pose.z-last.z)<.06)
   sitting=seating;last=pose
  }
  assert.deepEqual([...stages],['edge','feet','lower','soak'])
  assert.equal(last.z,seat.anchor.z)
  sitting=startStanding(sitting,world)
  while(sitting){const result=advanceSeating(sitting,1/60,world);sitting=result.seating;last=result.pose}
  assert.equal(walkHeight(last.x,last.z,H,world),H)
 }
})
test('service areas and both sauna tiers each have an unobstructed action',()=>{
 for(const station of SPA_STATIONS){
  const p={x:station.x,z:station.z,level:H}
  assert.equal(spaActionAt(p).station,station.id)
  assert.equal(walkHeight(p.x,p.z,H,world),H,station.id)
 }
 for(const seat of SPA_SEATS.filter(s=>!s.bathing)){
  assert.equal(interactionAt(approach(seat),{world}).seat?.id,seat.id,seat.id)
 }
})
test('temporary clothing preserves each visitor’s individually stored items',()=>{
 leaveSpa()
 changeSpaOutfit('saha',{stored:['카메라'],linen:'sage',towel:'horns'})
 for(const {id} of CHARACTER_PROFILES){
  const before=spaOutfit(id)
  changeRobe(id,'mint');changeRobe(id,'cream')
  assert.deepEqual(spaOutfit(id).stored,spaItems(id))
  assert.equal(spaOutfit(id).robe,'cream')
  changeRobe(id,null)
  assert.deepEqual(spaOutfit(id).stored,before.stored)
 }
 assert.equal(spaOutfit('saha').linen,'sage')
 assert.equal(spaOutfit('oat').towel,null)
 changeSpaOutfit('saha',{towel:'shelf'})
 updateSpaVisit({pack:true,locker:true,character:'saha'})
 endSpaRest()
 assert.equal(spaOutfit('saha').towel,'shoulder')
 assert.equal(spaVisitSnapshot().pack,false)
 leaveSpa()
 assert.equal(spaOutfit('saha').towel,null)
 assert.deepEqual(spaOutfit('saha').stored,[])
 assert.equal(spaVisitSnapshot().pack,false)
})
test('a held bottle, mug or cafe drink rests on a separate coaster before reclining',()=>{
 const drinks=[...SPA_MENU.fridge,...SPA_MENU.tea,...SPA_MENU.refreshment,{vessel:'glass',name:'카페 라테'}]
 assert.notEqual(drinkSipContact(drinks[0]).tilt,drinkSipContact(SPA_MENU.tea[0]).tilt)
 for(const seat of SEATS.filter(s=>s.level===H)){
  for(const drink of drinks){
   const sitting=startSitting(approach(seat),seat,world),tray=startSpaRest(sitting,drink)
   assert.ok(Math.hypot(tray.coaster.x-seat.anchor.x,tray.coaster.z-seat.anchor.z)>.58,seat.id)
   assert.equal(sitting.spaDrink.stage,'placing')
   const run=()=>{for(let i=0;i<385;i++)sitting.spaDrink=advanceSpaSip(sitting.spaDrink,1/60)}
   run();sitting.phase='seated';sitting.posture='sitting'
   assert.equal(sitting.spaDrink.stage,'parked')
   assert.equal(sipAtSpa(sitting,drink),!seat.bathing&&drink.vessel!=='egg')
   run();assert.equal(sitting.spaDrink.stage,'parked')
   if(seat.canLie){
    assert.equal(spaPosture(sitting,'lying'),true)
    assert.equal(sipAtSpa(sitting,drink),false)
    assert.equal(spaPosture(sitting,'reclined'),true)
   }
  }
 }
})
test('floating moves continuously and returns to the original dry exit',()=>{
 const sitting={phase:'seated',spaWater:{mode:'float',elapsed:0}}
 const base={...SPRING_BATH.anchor,y:H+SPRING_BATH.height,rotation:Math.PI/2,amount:1,recline:0}
 let last=base,exit=false
 for(let i=0;i<550;i++){
  if(i===320)requestSpaReturn(sitting,true)
  const r=advanceSpaWater(sitting,base,1/60)
  assert.ok(Math.hypot(r.pose.x-last.x,r.pose.y-last.y,r.pose.z-last.z)<.07)
  if(i===180)assert.ok(r.pose.floating&&r.pose.recline>1.5)
  last=r.pose;exit||=r.exit
 }
 assert.ok(exit);assert.equal(last.z,base.z)
})
test('seasonal fireplace, override and individual volume choices survive reload',()=>{
 const state=new Map(),storage={getItem:k=>state.get(k),setItem:(k,v)=>state.set(k,v)}
 loadSpa(storage)
 assert.equal(spaFire('summer'),false);assert.equal(spaFire('winter'),true)
 updateSpa({fire:true,sounds:{falls:0,wood:.36}},storage)
 loadSpa(storage)
 assert.equal(spaFire('summer'),true)
 assert.equal(spaSnapshot().sounds.wood,.36)
 assert.equal(spaAudioMix({x:18,z:32,level:H},'sunny','summer').falls,0)
 updateSpa({fire:null,sounds:{wood:1}},storage)
 assert.equal(spaFire('summer'),false)
 assert.equal(spaSnapshot().sounds.falls,0)
})
