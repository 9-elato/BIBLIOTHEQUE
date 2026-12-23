import test from 'node:test'
import assert from 'node:assert/strict'
import {REALMS,SKY_LEVEL,dreamFloor} from '../src/dream/atlas.js'
import {crossing,dreamClimate,normalizeDream} from '../src/dream/discoveries.js'
import {driveTrip,entryFor,marsClear,startTrip,storyEntries} from '../src/dream/routes.js'
import {ROOM_SPOTS} from '../src/layout.js'
import {spaActionAt} from '../src/forestSpaLayout.js'
import {walkHeight} from '../src/navigation.js'
import {environmentMix} from '../src/environmentAudioMix.js'
import {habitats} from '../src/conservatory/plan.js'
import {ranges,newWalker,roam} from '../src/conservatory/wander.js'

test('literary books and the wardrobe open at accessible spa stations and return to them',()=>{
 for(const [realm,source] of Object.entries(entryFor)){
  const start=crossing(null,source,realm)
  assert.equal(start.realm,realm)
  assert.equal(dreamFloor(realm,...start.spot),SKY_LEVEL)
  assert.equal(crossing(null,source==='literaryShelf'?'snowWardrobe':'literaryShelf',realm),null)
  const back=crossing(realm,realm==='snowwood'?'wardrobe':'returnBook',source)
  assert.deepEqual(back.spot,ROOM_SPOTS[source])
  const [x,z,level]=storyEntries[source]
  assert.equal(walkHeight(x,z,level,{end:46,entranceOpen:true}),level,source)
  assert.equal(spaActionAt({x,z,level})?.station,source==='snowWardrobe'?'locker':'books')
 }
})
test('airlocks preserve the original planet and the observatory used to reach it',()=>{
 for(const [planet,interior] of [['luna','hab'],['rings','city']]){
  const inside=crossing(planet,'airlock',interior,'lens')
  const back=crossing(interior,'outside',planet,inside.origin)
  assert.equal(back.realm,planet)
  assert.equal(back.origin,'lens')
  assert.equal(dreamFloor(planet,...back.spot),SKY_LEVEL)
 }
 for(let x=-10;x<=10;x+=.1)assert.equal(dreamFloor('city',x,0,SKY_LEVEL),SKY_LEVEL)
 assert.equal(dreamFloor('city',6,2,SKY_LEVEL),null)
})
test('expeditions wait for input, steer and stop before the pier or Mars boulders',()=>{
 for(const kind of ['rover','skiff']){
  const s=startTrip(kind),start={...s}
  driveTrip(s,{},kind,.1)
  assert.equal(s.travel,0)
  for(let i=0;i<25;i++)driveTrip(s,{ArrowUp:true},kind,.05)
  assert.ok(s.travel>2&&s.speed>0)
  driveTrip(s,{ArrowRight:true},kind,.07)
  assert.ok(s.yaw>start.yaw)
  driveTrip(s,{brake:true},kind,.1)
  assert.equal(s.speed,0);assert.equal(s.target,0)
  for(let i=0;i<1400;i++){
   driveTrip(s,{ArrowUp:true},kind,.05)
   if(kind==='rover')assert.ok(marsClear(s.x,s.z,1.96))
   else assert.ok(s.z>=-106&&s.z<=-3)
  }
  assert.equal(s.speed,0)
  if(kind==='skiff')assert.ok(s.z< -100)
 }
 const boat=startTrip('skiff')
 boat.yaw=-Math.PI/2
 for(let i=0;i<30;i++)driveTrip(boat,{ArrowUp:true},'skiff',.05)
 assert.ok(boat.x>2.55)
})
test('Paris and Cuba retain independent time and weather and the surf fades offshore',()=>{
 const weather=normalizeDream({climate:{cosmic:{time:'night',weather:'snow'}}})
 assert.equal(dreamClimate('paris','noon','rain',weather).time,'evening')
 assert.equal(dreamClimate('cuba','noon','sunny',weather).time,'noon')
 assert.equal(dreamClimate('city','noon','rain',weather).time,'night')
 const saved=normalizeDream({climate:{paris:{time:'inherit',weather:'inherit'},cuba:{time:'night',weather:'rain'}}})
 assert.deepEqual(dreamClimate('paris','morning','fog',saved),{time:'morning',weather:'fog'})
 assert.equal(dreamClimate('cuba','noon','sunny',saved).time,'night')
 const name=REALMS.cuba.name
 assert.ok(environmentMix({z:0},name).surf>environmentMix({z:-83},name).surf)
})
test('roaming, climbing and pausing preserve clearance around the walkways',()=>{
 const beds={giant:'highCanopy',drink:'prehistoric',runners:'prehistoric',twin:'prehistoric',moss:'brook',gecko:'brook',lunar:'brook',coil:'warm',crown:'warm'}
 for(const [id,bed] of Object.entries(beds)){
  const [l,r,n,b]=habitats[bed],walk=newWalker(id)
  const radius=ranges[id]?.[5]??(id==='twin'?2.1:.84)
  let height=0,paused=false
  for(let i=0;i<2700;i++){
   const player={x:l+(r-l)*(.5+.5*Math.sin(.01*i)),z:i%500<250?n-.24:b+.24}
   roam(walk,player,.05)
   assert.ok(Math.min(walk.x-l,r-walk.x,walk.z-n,b-walk.z)>=radius,id)
   assert.ok(Math.hypot(player.x-walk.x,player.z-walk.z)>radius,id)
   height=Math.max(height,walk.h)
   if(walk.wait>0)paused=true
  }
  assert.ok(walk.phase>4&&paused,id+' explores and rests')
  if(!ranges[id])assert.ok(height>1.1,id+' climbs')
 }
})
