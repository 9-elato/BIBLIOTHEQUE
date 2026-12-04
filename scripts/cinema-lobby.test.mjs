import test from 'node:test'
import assert from 'node:assert/strict'
import {LOBBY_FIXTURES} from '../src/cinemaLobbyLayout.js'
import {cafeX,cafeZ,cinemaZ,cinemaCurtain} from '../src/cafeExpansion.js'
import {walkHeight} from '../src/navigation.js'
import {findClickPath,clearClickSegment} from '../src/clickNavigation.js'
import {interactionAt} from '../src/interactions.js'
import {SEATS} from '../src/seating.js'
const world={end:45,gateReady:true,entranceOpen:true}
const point=(x,z)=>({x:cafeX(x),z:cafeZ(cinemaZ(z+17)),level:0})
const entrance=point(-30,15.7)
function route(from,to){
 const path=findClickPath(from,to,world)
 assert.ok(path,JSON.stringify(to))
 let previous=from
 for(const next of path){assert.ok(clearClickSegment(previous,next,world));previous=next}
}
test('lobby equipment is solid and every preparation station is reachable',()=>{
 for(const f of LOBBY_FIXTURES){
  const center=point(f.x,f.z),approach=point(f.x,f.z+f.depth/2+1.2)
  assert.equal(walkHeight(center.x,center.z,0,world),null,f.id)
  assert.equal(walkHeight(approach.x,approach.z,0,world),0,f.id)
  assert.equal(interactionAt(approach,{world})?.type,'cinemaLobby',f.id)
  route(entrance,approach)
 }
})
test('stocked lobby preserves curtain access and routes to all five recliners',()=>{
 const curtain=point(-23,20.7)
 route(entrance,curtain)
 assert.equal(interactionAt(curtain,{world})?.type,'cinemaCurtain')
 cinemaCurtain.open=true;cinemaCurtain.clear=true
 try{
  const seats=SEATS.filter(s=>s.id.startsWith('cinema-recliner-'))
  assert.equal(seats.length,5)
  for(const seat of seats)route(entrance,{...seat.entry,level:seat.level})
 }finally{cinemaCurtain.open=false;cinemaCurtain.clear=false}
})
