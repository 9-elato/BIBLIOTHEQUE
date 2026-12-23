import test from 'node:test'
import assert from 'node:assert/strict'
import {floors,wallSegments} from '../src/worldMapLayout.js'
import {roomFurniture,furnitureTransform} from '../src/mapFurniture.js'
import {SOFAS,makeStacks} from '../src/layout.js'
import {CAFE_BAR_PARTS,CAFE_LOCAL_SEATS} from '../src/cafeLayout.js'
import {mapMiniGames} from '../src/mapMiniGames.js'
import {GAME_SPOTS,LOUNGE_GAME} from '../src/miniGames.js'
import {furniturePoint} from '../src/mapFurniture.js'

const contains=(segments,x,y)=>segments.some(([[a,b],[c,d]])=>Math.abs((c-a)*(y-b)-(d-b)*(x-a))<.000001&&x>=Math.min(a,c)&&x<=Math.max(a,c)&&y>=Math.min(b,d)&&y<=Math.max(b,d))
test('adjoining book-gallery and overlapping greenhouse wings have no false internal walls',()=>{
 const plans=floors(),ground=wallSegments(plans[0].rooms),upper=wallSegments(plans[1].rooms)
 assert.equal(contains(ground,84,57),false)
 assert.equal(contains(ground,94,57),true)
 assert.equal(contains(ground,39,32),false)
 assert.equal(contains(upper,-5.25,-14),false)
 assert.equal(contains(upper,-8.4,-14),true)
 assert.equal(new Set(ground.map(s=>JSON.stringify(s))).size,ground.length)
})

test('mini-game markers follow playable props and stay inside their floor-plan rooms',()=>{
 const plans=floors(),layout=makeStacks([]),markers=plans.flatMap(plan=>mapMiniGames(plan,layout))
 assert.deepEqual(markers.map(m=>m.id).sort(),[LOUNGE_GAME.id,...GAME_SPOTS.map(g=>g.id),'barre','climb'].sort())
 assert.deepEqual(plans.map(plan=>mapMiniGames(plan,layout).length),[2,2,0,0,0,2,0])
 for(const plan of plans)for(const marker of mapMiniGames(plan,layout)){
  const room=plan.rooms.find(r=>r.name===marker.roomName&&r.label),[x,y]=marker.point
  assert.ok(plan.rooms.filter(r=>r.name===room.name).some(({space:[l,r,t,b]})=>x>l&&x<r&&y>t&&y<b),marker.id)
  const moved={...marker,x:marker.x+.4,z:marker.z+.3}
  const shifted=furniturePoint(room,roomFurniture(room,layout),moved.x,moved.z)
  assert.ok(shifted[0]>x&&shifted[1]>y,'markers use the furniture projection instead of fixed map coordinates')
 }
})
test('map seating and cafe service fixtures follow the implemented room layouts',()=>{
 const rooms=floors()[0].rooms
 const lounge=roomFurniture(rooms.find(r=>r.id==='lounge')).items.filter(f=>f.id.startsWith('lounge-sofa'))
 assert.deepEqual(lounge.map(f=>[f.x,f.z,f.turn,f.seats]),SOFAS.map(f=>[f.x,f.z,f.turn,f.seats]))
 const cafe=roomFurniture(floors()[4].rooms.find(r=>r.name==='북카페')).items
 for(const part of CAFE_BAR_PARTS){const mapped=cafe.find(f=>f.id===part.id);assert.deepEqual([mapped.x,mapped.z,mapped.w,mapped.d],[part.p[0],part.p[2],part.top[0],part.top[2]])}
 assert.equal(cafe.filter(f=>f.id.startsWith('cafe-seat-')).length,CAFE_LOCAL_SEATS.length)
})
test('growing book collections add matching map shelves and remain finite on every floor',()=>{
 const small=makeStacks([]),large=makeStacks(Array.from({length:200},(_,i)=>({id:String(i),category:'소설'}))),room=floors()[0].rooms.find(r=>r.name==='서가')
 const shelves=layout=>roomFurniture(room,layout).items.filter(f=>f.type==='shelf')
 assert.ok(shelves(large).length>shelves(small).length)
 assert.deepEqual(shelves(large).map(f=>[f.x,f.z]),large.sections.flatMap(s=>s.cases.map(c=>[c.x,c.z])))
 for(const plan of floors()){
  let count=0
  for(const r of plan.rooms){const source=roomFurniture(r,large);if(!source)continue;count+=source.items.length;assert.doesNotMatch(furnitureTransform(r,source),/NaN|Infinity/);assert.equal(new Set(source.items.map(f=>f.id)).size,source.items.length)}
  assert.ok(count>=8,'every floor contains multiple implemented fixtures')
 }
})
