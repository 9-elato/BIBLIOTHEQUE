import test from 'node:test'
import assert from 'node:assert/strict'
import {movePlayer,walkHeight} from '../src/navigation.js'
import {cafeX,cafeZ,cinemaCurtain} from '../src/cafeExpansion.js'
import {GALLERY_FLOORS} from '../src/floorSurfaces.js'
import {isReferenceMenu,menuSections} from '../src/menuPresentation.js'
import {GHOST_MENU} from '../src/ghostMenu.js'
const world={end:45,gateReady:true,entranceOpen:true}
test('bookbar sill is a single flush floor and both directions remain clear',()=>{
 for(const sign of [-1,1]){
  let p={x:sign===1?6.4:8.3,z:0,level:7.2},target=sign===1?8.3:6.4
  p=movePlayer(p,target-p.x,0,world);assert.ok(Math.abs(p.x-target)<.01);assert.equal(p.level,7.2)
 }
 const at=(x,z)=>GALLERY_FLOORS.filter(({rect:r})=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3])
 assert.equal(at(7.57,0).length,1);assert.match(at(7.57,0)[0].id,/bookbar-sill/)
 for(const [x,z] of [[18.58,0],[11,-6.32],[11,6.32],[7.5,5.7]])assert.equal(walkHeight(x,z,7.2,world),null,'bookbar walls stop body')
})
test('cinema passage floor is flat; jambs stop bodies while wall-parallel movement remains clear',()=>{
 cinemaCurtain.open=true;cinemaCurtain.clear=true
 try{
  for(const [from,to] of [[30.5,32.4],[32.4,30.5]]){
   const p=movePlayer({x:cafeX(-30),z:cafeZ(from),level:0},0,cafeZ(to)-cafeZ(from),world)
   assert.ok(Math.abs(p.z-cafeZ(to))<.01);assert.equal(p.level,0)
  }
  for(const x of [-31.02,-28.98])assert.equal(walkHeight(cafeX(x),cafeZ(31.03),0,world),null)
  let p={x:cafeX(-30),z:cafeZ(31.5),level:0};p=movePlayer(p,-1,.1,world)
  assert.ok(p.x>=cafeX(-31)+.23,'cannot enter passage side wall')
  const slide=movePlayer(p,0,.15,world);assert.ok(slide.z>p.z+.12,'can still slide along wall')
 }finally{cinemaCurtain.open=false;cinemaCurtain.clear=false}
})
test('menu reference survives edited prices and CRLF; custom dishes are preserved',()=>{
 assert.ok(isReferenceMenu(GHOST_MENU.replaceAll('가격 준비 중','6,000원').replaceAll('\n','\r\n')))
 assert.equal(isReferenceMenu('직접 만든 차 | 7,000원'),false)
 const sections=menuSections('직접 만든 차 | 7,000원\n유령의 무덤 (초콜릿 브라우니) | 5,000원')
 assert.equal(sections.flatMap(s=>s.items).length,2);assert.equal(sections.find(s=>s.title==='SPECIAL').items[0].price,'7,000원')
})
