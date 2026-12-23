import test from 'node:test'
import assert from 'node:assert/strict'
import {floorName,movePlayer,walkHeight} from '../src/navigation.js'
import {findClickPath} from '../src/clickNavigation.js'
import {ROOM_SPOTS} from '../src/layout.js'
import {SEA_SPOTS,BEACH,JETTY,WALK,STEPS,seaZone} from '../src/seaWalk.js'
import {floors} from '../src/worldMapLayout.js'
import {REALMS,dreamFloor} from '../src/dream/atlas.js'
import {chartReturn} from '../src/dream/discoveries.js'
import {environmentMix} from '../src/environmentAudioMix.js'
import {interactionAt} from '../src/interactions.js'
import {startSitting,exitForSeat} from '../src/seating.js'

const world={end:45,entranceOpen:true,gateReady:true,verandaDoor:{open:true,amount:1}}
function spot(id){
 const [x,z,level,yaw]=ROOM_SPOTS[id]
 return {x,z,level,yaw,bodyYaw:-yaw}
}
test('coast arrivals have floor support, sea audio and reachable activities',()=>{
 const actions={veranda:'sea',beach:'scallop',jetty:'skim',seaLetter:'bottle'}
 const rooms=floors(45)[0].rooms
 for(const id of Object.keys(SEA_SPOTS)){
  const p=spot(id),{x,z,level}=p
  assert.equal(walkHeight(x,z,level,world),level,id)
  const zone=floorName(x,z,level)
  assert.equal(zone,seaZone(x,z))
  assert.ok(rooms.some(r=>r.name===zone&&r.id),id)
  assert.ok(environmentMix(p,zone).surf>0)
  if(actions[id])assert.equal(interactionAt(p,{world}).station,actions[id])
 }
 const p=spot('seaBench'),{seat}=interactionAt(p,{world})
 assert.equal(seat.id,'seaside-bench')
 assert.ok(exitForSeat(startSitting(p,seat,world),world))
})

test('a tap route to and from the pier stays walkable at every turn and tread',()=>{
 let p=spot('veranda')
 for(const id of ['jetty','seaBench','seaLetter','beach','coast','veranda']){
  const goal=spot(id),path=findClickPath(p,goal,world)
  assert.ok(path,id)
  for(const point of path){
   p=movePlayer(p,point.x-p.x,point.z-p.z,world)
   assert.ok(Math.hypot(p.x-point.x,p.z-point.z,p.level-point.level)<.02,id)
  }
  assert.ok(Math.hypot(p.x-goal.x,p.z-goal.z,p.level-goal.level)<.02,id)
 }
})
test('walking off either rail or through the surf cannot drop the visitor into the sea',()=>{
 const edge=movePlayer(spot('jetty'),0,-10,world)
 assert.ok(edge.z>JETTY[2]&&edge.z<spot('jetty').z)
 assert.equal(walkHeight(BEACH.x,-35,0,world),null)
 assert.equal(walkHeight(BEACH.x-BEACH.rx,BEACH.z,BEACH.y,world),null)
 assert.equal(walkHeight(WALK[1]+.1,STEPS.north,0,world),null)
 assert.equal(walkHeight(JETTY[1]+.1,-44,BEACH.y,world),null)
})

test('the terrace is distinct from its passage, and only visited worlds offer direct returns',()=>{
 const rooms=floors(45)[2].rooms,visited=Object.keys(REALMS)
 assert.equal(rooms.find(r=>r.name==='별빛 테라스').id,'terrace')
 assert.ok(rooms.find(r=>r.name==='별빛 텐트 통로').id)
 assert.ok(!rooms.some(r=>r.key?.startsWith('dream:')))
 const chart=floors(45)[6].rooms
 const unlocked=floors(45,{}, {},visited)[6].rooms
 assert.equal(new Set(chart.map(room=>room.icon)).size,visited.length+1)
 for(const id of visited){
  const key='dream:'+id,locked=chart.find(r=>r.key===key)
  assert.equal(locked.id,null)
  assert.ok(locked.clue.hint&&ROOM_SPOTS[locked.clue.approach])
  assert.equal(chartReturn(id,'lens',{visited:[]}),null)
  assert.equal(unlocked.find(r=>r.key===key).id,key)
  const [x,z,level]=chartReturn(id,'lens',{visited}).spot
  assert.equal(dreamFloor(id,x,z,level),level,id)
 }
})
test('the glass door and factory secret remain visible without bypassing their keys',()=>{
 const locked=floors(45),opened=floors(45,{unlocked:true},{},[],true)
 for(const [floor,key] of [[1,'glassReturn'],[4,'candySecret']]){
  const room=locked[floor].rooms.find(r=>r.key===key)
  assert.ok(room.clue.hint&&ROOM_SPOTS[room.clue.approach])
  assert.equal(room.id,null)
  assert.equal(opened[floor].rooms.find(r=>r.key===key).id,key)
 }
})
