import test from 'node:test'
import assert from 'node:assert/strict'
import {CAFE_LOCAL_SEATS,CAFE_SOLIDS} from '../src/cafeLayout.js'
import {CAFE_STAIR,cafeX,CAFE_SCALE} from '../src/cafeExpansion.js'
import {CAFE_BELL,CAFE_BELL_DOOR_FRONT} from '../src/cafeBellLayout.js'
import {goodsPhotoRegion} from '../src/goodsAtlas.js'
import {FURNITURE} from '../src/navigation.js'
test('window sofas have a clear aisle from the entire stair and furniture footprints',()=>{
 const right=CAFE_STAIR.from[0]+CAFE_STAIR.width/2
 for(const [x] of CAFE_LOCAL_SEATS.slice(0,2))assert.ok(cafeX(x)-.72*CAFE_SCALE-right>1)
 const a=CAFE_SOLIDS.filter(s=>/cafe-seat-|cafe-lamp-|cafe-genre-|cafe-counter|cafe-goods/.test(s.id))
 for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){
  const u=a[i].rect,v=a[j].rect,dx=Math.min(u[1],v[1])-Math.max(u[0],v[0]),dz=Math.min(u[3],v[3])-Math.max(u[2],v[2]);assert.ok(dx<1e-6||dz<1e-6,`${a[i].id}/${a[j].id}`)
 }
})
test('full bell shell clears folded door throughout its swing',()=>{
 // Z swing does not change depth; cone radius is the shell's maximum depth.
 assert.ok(CAFE_BELL.position[2]-.24*CAFE_BELL.scale-CAFE_BELL_DOOR_FRONT>.15)
})
test('source photo row boundaries retain full magnets and key rings',()=>{
 const magnet=goodsPhotoRegion(['snow-series',0,1,3,3]),key=goodsPhotoRegion(['snow-series',0,2,3,3])
 assert.ok(magnet.top<=294&&magnet.top+magnet.height>=524)
 assert.ok(magnet.top+magnet.height<540,'key ring must not intrude into magnet')
 assert.ok(key.top<544&&key.top+key.height>=840,'entire key ring and snowman visible')
})
test('separate lamps and umbrella holders no longer overlap nearby furniture',()=>{
 for(const [a,b] of [['forest-lamp','forest-sofa'],['terrace-floor-light--20.1','terrace-planter'],['rain-post-1','rain-umbrella-stand']]){
  const u=FURNITURE.find(s=>s.id===a)?.rect,v=FURNITURE.find(s=>s.id===b)?.rect;assert.ok(u&&v)
  const dx=Math.max(0,u[0]-v[1],v[0]-u[1]),dz=Math.max(0,u[2]-v[3],v[2]-u[3]);assert.ok(Math.hypot(dx,dz)>.2,`${a}/${b}`)
 }
})
