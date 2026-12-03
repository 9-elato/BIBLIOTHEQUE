import test from 'node:test'
import assert from 'node:assert/strict'
import {sceneLighting} from '../src/natureMood.js'
import {CAFE_LIGHTS,cafeLightProfile} from '../src/cafeAtmosphere.js'
import {CAFE_NOOKS,CAFE_GOODS_RECT} from '../src/cafeLayout.js'
import {miniatureMaterial} from '../src/miniatureMaterials.js'
import {REFERENCE_GOODS} from '../src/goodsReferences.js'
import {goodsCategory,goodsNames,GOODS_CATEGORIES} from '../src/cafeGoods.js'

test('indoor fill stays readable in all time/weather combinations without brightening outdoors',()=>{
 for(const time of ['morning','noon','afternoon','evening','night'])for(const weather of ['sunny','rain','snow']){
  for(const greenhouse of [true,false])for(const cozy of [true,false]){
   const l=sceneLighting({time,weather,greenhouse,cozy})
   assert.ok(l.ambient>=.46&&l.hemisphere>=.72)
   assert.equal(l.ambientColor,'#f4f0e2');assert.equal(l.bounceColor,'#e9e5dc')
  }
  const p=cafeLightProfile(time,weather)
  for(const key of ['daylight','display','wall','table'])assert.ok(p[key]>0&&p[key]<=8)
 }
 const outdoors=sceneLighting({time:'night',weather:'sunny',outside:true})
 assert.equal(outdoors.ambient,.23);assert.equal(outdoors.hemisphere,.40)
 assert.ok(cafeLightProfile('noon').daylight>cafeLightProfile('night').daylight)
 assert.ok(cafeLightProfile('night').table>cafeLightProfile('noon').table)
 assert.ok(cafeLightProfile('noon','rain').wall>cafeLightProfile('noon','sunny').wall)
})

test('small fixed light budget covers goods and table lamps rest on existing tables',()=>{
 assert.equal(CAFE_LIGHTS.length,6)
 const entry=CAFE_LIGHTS.find(f=>f.id==='entry')
 // Backplate meets the entrance pier, above the folded door (top 4.1).
 assert.ok(Math.abs(entry.position[0]+.26-(-15.83))<(.35+.12)/2)
 assert.equal(entry.position[2],23.8)
 assert.ok(entry.position[1]-.275>4.1&&entry.position[1]+.275<5.4)
 for(const lamp of CAFE_LIGHTS.filter(f=>f.kind==='table')){
  const [x,y,z]=lamp.position
  const table=CAFE_NOOKS.find(n=>n.id.includes('table')&&Math.abs(n.p[0]-x)<n.s[0]/2&&Math.abs(n.p[2]-z)<n.s[2]/2)
  assert.ok(table)
  const baseBottom=y-.45-.035/2,top=table.p[1]+table.s[1]/2
  assert.ok(Math.abs(baseBottom-top)<.02,'lamp base meets the existing tabletop')
 }
 const light=CAFE_LIGHTS.find(f=>f.kind==='display')
 const [l,r,b,f]=CAFE_GOODS_RECT
 for(const x of [l,r])for(const z of [b,f])assert.ok(Math.hypot(x-light.position[0],1.42-light.position[1],z-light.position[2])<light.distance*.6)
})

test('miniature finishes share bounded relief textures and material instances',()=>{
 const wood=miniatureMaterial('#947149'),stone=miniatureMaterial('#d9cfbc','stone')
 assert.equal(wood,miniatureMaterial('#947149'))
 assert.equal(wood.bumpMap,miniatureMaterial('#a68b65').bumpMap)
 assert.notEqual(wood.bumpMap,stone.bumpMap)
 for(const m of [wood,stone]){
  assert.equal(m.bumpMap.image.width,128)
  assert.ok(m.bumpScale<=.003&&m.roughness>=.6)
  const data=m.bumpMap.image.data;assert.ok(Math.max(...data.filter((_,i)=>i%4!==3))>Math.min(...data.filter((_,i)=>i%4!==3)))
 }
})

test('full collection retains every item in exactly one category, including custom items',()=>{
 const names=goodsNames([...Object.keys(REFERENCE_GOODS),'주문 제작 노트','영화유령단 에코백'].join('\n'))
 assert.ok(names.length>30)
 const grouped=GOODS_CATEGORIES.slice(1).flatMap(category=>names.filter(n=>goodsCategory(n)===category))
 assert.deepEqual([...grouped].sort(),[...names].sort())
 assert.equal(goodsCategory('녹은 눈사람 슬라임'),'인형·생활')
 assert.equal(goodsCategory('여우 눈사람 책갈피'),'책갈피·문구')
 assert.equal(goodsCategory('유령단 키링'),'키링·마그넷')
})
