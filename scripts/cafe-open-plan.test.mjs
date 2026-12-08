import test from 'node:test'
import assert from 'node:assert/strict'
import {BOOK_BAYS,GOODS_ISLAND,CURATION_CASE,MAGAZINE_RACK} from '../src/cafeZoning.js'
import {CAFE_BAR_PARTS,CAFE_LOCAL_SEATS,CAFE_SERVICE,CAFE_SOLIDS} from '../src/cafeLayout.js'
import {cafeX,cafeZ} from '../src/cafeExpansion.js'
import {COPY_DESK} from '../src/quietLayout.js'
import {walkHeight,movePlayer} from '../src/navigation.js'
import {findClickPath,clearClickSegment} from '../src/clickNavigation.js'
import {advanceCafeEntrance,cafeEntranceBlocks} from '../src/cafeEntrance.js'
import {cafeMagazinePages,saveCafeMagazine} from '../src/cafeMagazine.js'
const world={end:45,gateReady:true,entranceOpen:true},p=(x,z)=>({x:cafeX(x),z:cafeZ(z),level:0})
test('expanded U bar and wall shelving leave separate, generous display and seating aisles',()=>{
 assert.ok(CAFE_BAR_PARTS[1].top[0]>=5.3)
 assert.ok(BOOK_BAYS.reduce((sum,b)=>sum+b.width,0)>=8)
 const barLeft=CAFE_BAR_PARTS[1].p[0]-CAFE_BAR_PARTS[1].top[0]/2
 assert.ok(barLeft-GOODS_ISLAND.rect[1]>=2)
 assert.ok(GOODS_ISLAND.rect[2]-Math.max(...BOOK_BAYS.map(b=>b.z+b.depth/2))>=2)
 assert.ok(COPY_DESK.rect[2]-GOODS_ISLAND.rect[3]>=2)
 assert.ok(Math.min(...CAFE_LOCAL_SEATS.map(s=>s[1]))-GOODS_ISLAND.rect[3]>=5)
 const fixtures=CAFE_SOLIDS.filter(s=>/cafe-genre|cafe-curation|cafe-counter|cafe-goods|cafe-magazine/.test(s.id))
 for(let i=0;i<fixtures.length;i++)for(let j=i+1;j<fixtures.length;j++){
  const a=fixtures[i].rect,b=fixtures[j].rect
  const area=Math.max(0,Math.min(a[1],b[1])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[2],b[2]))
  assert.ok(area<1e-8,fixtures[i].id+' / '+fixtures[j].id)
 }
})
test('entrance connects to the magazine rack, every book bay, goods, work area and rear curation',()=>{
 const targets=[p(...MAGAZINE_RACK.approach),...BOOK_BAYS.map(b=>p(b.x,17)),p(-26.5,21),p(...CAFE_SERVICE.workApproach),p(CURATION_CASE.x,29.3),COPY_DESK.approach]
 for(const target of targets){
  let previous=p(-13.5,22.25)
  assert.equal(walkHeight(target.x,target.z,0,world),0,JSON.stringify(target))
  const path=findClickPath(previous,target,world);assert.ok(path,JSON.stringify(target))
  for(const step of path){assert.ok(clearClickSegment(previous,step,world));previous=step}
 }
})
test('automatic cafe door opens before walking contact and closes only after the visitor leaves',()=>{
 const door={open:false,amount:0,hold:0},live={...world,cafeDoor:door}
 assert.equal(walkHeight(cafeX(-16.2),cafeZ(22.25),0,live),null)
 // Floor taps can plan through an automatic door while closed.
 assert.ok(findClickPath(p(-13,22.25),p(-20,22.25),live))
 let player=p(-13,22.25)
 for(let i=0;i<95;i++){
  advanceCafeEntrance(door,1/60,player)
  player=movePlayer(player,-3.6/60,0,live)
  assert.equal(cafeEntranceBlocks(player.x,player.z,door),false)
 }
 assert.ok(player.x<cafeX(-18))
 for(let i=0;i<180;i++)advanceCafeEntrance(door,1/60,p(-16.2,22.25))
 assert.equal(door.amount,1)
 for(let i=0;i<240;i++)advanceCafeEntrance(door,1/60,p(-25,25))
 assert.equal(door.amount,0)
})
test('binder preserves existing posters, supports reordering and adding pages, and tracks updated films',()=>{
 const config={eventTitle:'책 행사',eventNote:'행사 안내',eventPoster:'https://example.org/book.jpg',filmTitle:'Film A',filmPoster:'https://example.org/film.jpg',menu:'unchanged'}
 const initial=cafeMagazinePages(config)
 assert.deepEqual(initial.map(p=>p.id),['cafe-exhibition','wanted','book-event','next-film'])
 const edited=initial.map(p=>p.id==='book-event'?{...p,title:'새 행사',note:'새 안내'}:p)
 const saved=saveCafeMagazine(config,[edited[3],edited[1],edited[2],edited[0],{id:'new',title:'새 소식',note:'추가 안내',image:'https://example.org/new.jpg'}])
 assert.equal(saved.menu,'unchanged');assert.equal(saved.eventTitle,'새 행사')
 assert.equal(saved.magazinePages.length,5)
 assert.equal(cafeMagazinePages({...saved,filmTitle:'Film B'})[0].title,'CINEMA BOO · Film B')
 assert.equal(cafeMagazinePages(saved)[2].note,'새 안내')
 assert.throws(()=>saveCafeMagazine(config,[{id:'bad',title:'안내',image:'javascript:alert(1)'}]))
 assert.throws(()=>saveCafeMagazine(config,[edited[0],edited[0]]))
 assert.deepEqual(cafeMagazinePages(saveCafeMagazine(config,[])),[])
})
