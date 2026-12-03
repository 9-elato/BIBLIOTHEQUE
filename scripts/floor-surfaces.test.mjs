import test from 'node:test'
import assert from 'node:assert/strict'
import {partitionFloors,slab,groundRoomFloors,VESTIBULE_FLOORS,GREENHOUSE_FLOORS,GALLERY_FLOORS,VERANDA_FLOORS,LOUNGE_FLOOR,ATTIC_SILL_RECT,ATTIC_DECK_FLOORS,ATTIC_DECK_PLANKS} from '../src/floorSurfaces.js'
import {CAFE_FLOOR_TILES} from '../src/cafeGroundLayout.js'
import {cutFloor,BASEMENT_BOUNDS,BASEMENT_OPENING,SPRING_WALK_REGION,SPRING_OUTDOOR_REGION,SPRING_POOL as pool} from '../src/basementLayout.js'
const overlap=(a,b)=>Math.max(0,Math.min(a[1],b[1])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[2],b[2]))
const contains=(r,x,z)=>x>=r[0]-1e-8&&x<=r[1]+1e-8&&z>=r[2]-1e-8&&z<=r[3]+1e-8
function noOverlap(rects){for(let i=0;i<rects.length;i++){assert.ok(rects[i][1]>rects[i][0]&&rects[i][3]>rects[i][2]);for(let j=i+1;j<rects.length;j++)assert.ok(overlap(rects[i],rects[j])<1e-8,`overlap ${JSON.stringify([rects[i],rects[j]])}`)}}
test('floor partition preserves union and removes repeated top faces',()=>{
 const input=[{id:'a',rect:[0,4,0,4]},{id:'b',rect:[2,6,2,6]},{id:'c',rect:[1,3,1,3]}]
 const result=partitionFloors(input).map(x=>x.rect);noOverlap(result)
 assert.equal(result.reduce((sum,r)=>sum+(r[1]-r[0])*(r[3]-r[2]),0),28)
 for(let x=-.1;x<6.2;x+=.17)for(let z=-.1;z<6.2;z+=.17)assert.equal(result.some(r=>contains(r,x,z)),input.some(({rect})=>contains(rect,x,z)))
})
test('ground floor joins are covered once across shelf lengths and stair opening stays open',()=>{
 for(const end of [30,45,70]){
  const floors=[...groundRoomFloors(end),...VESTIBULE_FLOORS].map(f=>f.rect)
  noOverlap([...floors,LOUNGE_FLOOR,...VERANDA_FLOORS])
  for(const point of [[7.4,0],[end-.5,0],[0,-6.85],[0,-13.12],[0,-14.963],[0,-19],[0,7.3],[0,11.55],[0,11.85]])assert.ok(floors.some(r=>contains(r,...point)),`missing floor ${point}`)
  for(const r of floors)assert.ok(overlap(r,BASEMENT_OPENING)<1e-8)
 }
})
test('gallery, book bar and greenhouse share edges without cutting walking routes',()=>{
 const floors=[...GALLERY_FLOORS,...GREENHOUSE_FLOORS].map(f=>f.rect);noOverlap(floors)
 for(const point of [[6.4,-5.6],[6.4,5.6],[7.55,0],[0,-6.7],[5.3,-14],[-5.3,-14],[11,0]])assert.ok(floors.some(r=>contains(r,...point)))
 for(const rect of floors){const box=slab(rect,7.2,.26);assert.ok(Math.abs(box.p[1]+box.s[1]/2-7.2)<1e-10)}
})
test('attic deck boards stop before the single sill',()=>{
 noOverlap([ATTIC_SILL_RECT,...ATTIC_DECK_FLOORS])
 noOverlap(ATTIC_DECK_PLANKS.map(p=>p.rect))
 for(const {rect} of ATTIC_DECK_PLANKS)assert.ok(overlap(rect,ATTIC_SILL_RECT)<1e-8)
 for(let z=6.6;z<10.9;z+=.05)assert.ok([ATTIC_SILL_RECT,...ATTIC_DECK_FLOORS].some(r=>contains(r,0,z)))
 assert.ok(ATTIC_SILL_RECT[2]>=6.59-1e-8,'clear of Blender interior oak boards')
})
test('cafe entrance, rear cinema passage, private floor and basement keep disjoint slabs',()=>{
 const cafe=[...CAFE_FLOOR_TILES.map(f=>f.rect),[-34,-16,32,42.4]];noOverlap(cafe)
 for(let z=30.8;z<32.2;z+=.03)assert.ok(cafe.some(r=>contains(r,-30,z)))
 noOverlap([[-31.5,-16,15,31],[-34,-31.5,15.1,17.8]])
 const hole=[pool.x-pool.rx,pool.x+pool.rx,pool.z-pool.rz,pool.z+pool.rz]
 const basement=[...cutFloor(BASEMENT_BOUNDS,hole),...cutFloor(SPRING_WALK_REGION,BASEMENT_BOUNDS).flatMap(r=>cutFloor(r,hole)),SPRING_OUTDOOR_REGION]
 noOverlap(basement);for(const r of basement)assert.ok(overlap(r,hole)<1e-8)
})
