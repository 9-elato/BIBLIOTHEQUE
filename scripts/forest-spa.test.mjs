import test from 'node:test'
import assert from 'node:assert/strict'
import {BASEMENT_HEIGHT as H,SPRING_POOL,SPRING_BATH,BASEMENT_BOUNDS,SPRING_COURT} from '../src/basementLayout.js'
import {SPA_BATH,SPA_STATIONS,SPA_SEATS,SPA_ROOMS,SPA_ONSEN,spaActionAt,spaZone,spaPoolPose} from '../src/forestSpaLayout.js'
import {normalizeSpa,loadSpa,updateSpa,spaSnapshot,SPA_SETTINGS_KEY,spaAudioMix} from '../src/forestSpaState.js'
import {advanceSpaWater,requestSpaReturn} from '../src/forestSpaMotion.js'
import {startSitting,advanceSeating,startStanding} from '../src/seating.js'
import {walkHeight,movePlayer} from '../src/navigation.js'
import {findClickPath} from '../src/clickNavigation.js'
import {ROOM_SPOTS,makeStacks} from '../src/layout.js'
import {makeLadders} from '../src/ladderSystem.js'
import {natureMood,TIME_CHOICES} from '../src/natureMood.js'
import {WEATHER_CHOICES,readEnvironment,ENVIRONMENT_KEY} from '../src/seasonPalette.js'
const stacks=makeStacks([]),world={end:stacks.end,ladders:makeLadders(stacks),gateReady:true,entranceOpen:true},origin={x:13.6,z:-4.8,level:H}
test('spa extends the sauna wing while preserving the original landing and pool, with every new doorway and station reachable',()=>{
 assert.deepEqual(BASEMENT_BOUNDS,[7.4,26,-6.65,6.5]);assert.deepEqual(SPRING_COURT,[-3.3,14,6.5,19.85]);assert.equal(SPRING_POOL.z,8.6)
 const destinations=[...SPA_STATIONS.map(s=>({...s,level:H})),...SPA_SEATS.map(s=>({...s.entry,id:s.id,level:s.level})),...SPA_ROOMS.map(r=>({x:8.13,z:r.door,level:H,id:r.id}))]
 for(const to of destinations){assert.equal(walkHeight(to.x,to.z,H,world),H,'clear landing '+to.id);const path=findClickPath(origin,to,world);assert.ok(path,'route to '+to.id);let p={...origin};for(const q of path.points||path){p=movePlayer(p,q.x-p.x,q.z-p.z,world);assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.035,'follow route '+to.id)}}
 for(const id of ['springcourt','bathroom','spa-dry','spa-steam','spa-clay','spa-pool','spa-deck']){const [x,z,level]=ROOM_SPOTS[id];assert.equal(walkHeight(x,z,level,world),level,'map arrival '+id)}
})
test('a separate soaking bath faces the forest and enters and exits over its own rim',()=>{
 assert.equal(SPA_BATH.turn,Math.PI/2);assert.ok(SPA_ONSEN.z<SPRING_POOL.z-SPRING_POOL.rz)
 let state=startSitting({...SPA_BATH.entry,level:H,yaw:0},SPA_BATH,world),pose,previous={...SPA_BATH.entry,y:H}
 for(let i=0;i<220;i++){const r=advanceSeating(state,1/60,world);state=r.seating;pose=r.pose;assert.ok(Math.hypot(pose.x-previous.x,pose.y-previous.y,pose.z-previous.z)<.09);previous=pose}
 assert.equal(state.phase,'seated');assert.equal(pose.bathing,true);assert.ok(Math.abs(pose.x-SPA_BATH.anchor.x)<.001)
 state=startStanding(state,world);for(let i=0;i<225&&state;i++){const r=advanceSeating(state,1/60,world);state=r.seating;pose=r.pose}
 assert.equal(state,null);assert.equal(walkHeight(pose.x,pose.z,H,world),H)
})
test('swimming and water walking stay inside the pool and return smoothly before exiting',()=>{
 for(const mode of ['swim','walk']){
  for(let t=0;t<45;t+=.2){const p=spaPoolPose(mode,t);assert.ok(p.x>SPRING_POOL.x-SPRING_POOL.rx&&p.x<SPRING_POOL.x+SPRING_POOL.rx);assert.ok(p.z>SPRING_POOL.z-SPRING_POOL.rz&&p.z<SPRING_POOL.z+SPRING_POOL.rz)}
  const seat={phase:'seated',spaWater:{mode,elapsed:0}},base={...SPRING_BATH.anchor,y:H+SPRING_BATH.height,rotation:Math.PI/2,amount:1,recline:0}
  let r;for(let i=0;i<400;i++)r=advanceSpaWater(seat,base,1/60)
  assert.equal(requestSpaReturn(seat,true),true);let previous=r.pose,exit=false
  for(let i=0;i<190;i++){r=advanceSpaWater(seat,base,1/60);assert.ok(Math.hypot(r.pose.x-previous.x,r.pose.y-previous.y,r.pose.z-previous.z)<.1);previous=r.pose;exit||=r.exit}
  assert.ok(exit);assert.equal(seat.spaWater,undefined);assert.equal(r.pose.x,base.x)
 }
})

test('spa reclining follows the long side of each cushion and retains a clear exit',()=>{
 for(const seat of SPA_SEATS.filter(s=>s.canLie)){
  let state=startSitting({...seat.entry,level:H,yaw:0},seat,world),pose
  for(let i=0;i<120;i++){const r=advanceSeating(state,1/60,world);state=r.seating;pose=r.pose}
  state.posture='lying'
  for(let i=0;i<240;i++){const r=advanceSeating(state,1/60,world);state=r.seating;pose=r.pose}
  assert.ok(Math.abs(pose.x-seat.anchor.x)<.01,seat.id+' stays on narrow cushion')
  assert.ok(Math.abs(Math.sin(pose.rotation))<.01,seat.id+' lies along north/south length')
  assert.ok(Math.abs(pose.recline-Math.PI/2)<.01)
  state=startStanding(state,world)
  for(let i=0;i<180&&state;i++){const r=advanceSeating(state,1/60,world);state=r.seating;pose=r.pose}
  assert.equal(state,null,seat.id+' exits');assert.equal(walkHeight(pose.x,pose.z,H,world),H)
 }
})
test('spa settings round-trip and failed persistence does not discard the working configuration',()=>{
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};loadSpa(storage)
 updateSpa({music:'jazz',steam:.2,lights:{lounge:.3,pool:.8}},storage);const saved=spaSnapshot();assert.equal(JSON.parse(values.get(SPA_SETTINGS_KEY)).music,'jazz');loadSpa(storage);assert.deepEqual(spaSnapshot(),saved)
 assert.throws(()=>updateSpa({music:'off'},{setItem(){throw Error('quota')}}));assert.deepEqual(spaSnapshot(),saved)
 assert.equal(normalizeSpa({steam:9,volume:-2,music:'bad'}).steam,1);assert.equal(normalizeSpa({volume:-2}).volume,0)
 assert.equal(spaAudioMix({x:22,z:10,level:0},'rain','summer').water,0)
 assert.ok(spaAudioMix({x:22,z:10,level:H},'rain','summer').water>.5)
})
test('weather and season remain independent, and the spa has distinct room identities',()=>{
 assert.deepEqual(WEATHER_CHOICES.map(x=>x[0]),['sunny','cloudy','rain','fog','snow']);assert.ok(TIME_CHOICES.some(x=>x[0]==='night'))
 const storage={getItem:k=>k===ENVIRONMENT_KEY?JSON.stringify({season:'winter',weather:'sunny',time:'night'}):null}
 assert.deepEqual(readEnvironment(storage),{season:'winter',weather:'sunny',time:'night'});assert.ok(natureMood('noon','fog','summer').fogFar<natureMood('noon','sunny','summer').fogFar)
 for(const room of SPA_ROOMS)assert.equal(spaZone(8.13,room.door),room.name)
 for(const station of SPA_STATIONS){assert.equal(spaActionAt({...station,level:H}).station,station.id);assert.equal(spaActionAt({...station,level:0}),null)}
})
