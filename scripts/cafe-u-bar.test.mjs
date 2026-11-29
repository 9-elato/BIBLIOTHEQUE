import test from 'node:test'
import assert from 'node:assert/strict'
import {CAFE_BAR_PARTS,CAFE_GOODS_RECT} from '../src/cafeLayout.js'
import {cafeX,cafeZ} from '../src/cafeExpansion.js'
import {walkHeight} from '../src/navigation.js'
import {findClickPath,clearClickSegment} from '../src/clickNavigation.js'
import {GHOST_MENU} from '../src/ghostMenu.js'
import {menuItems} from '../src/cafeMenu.js'
import {drinkRecipe} from '../src/cafeDrink.js'
const world={end:45,gateReady:true,entranceOpen:true},p=(x,z)=>({x:cafeX(x),z:cafeZ(z),level:0})
test('U bar blocks all three arms while keeping west entry and browsing routes clear',()=>{
 assert.equal(CAFE_BAR_PARTS.length,3)
 for(const part of CAFE_BAR_PARTS){const q=p(part.p[0],part.p[2]);assert.equal(walkHeight(q.x,q.z,0,world),null)}
 for(const target of [p(-23,17.15),p(-20,20.8),p(-19,18.2)]){let prev=p(-16.5,22.25);const path=findClickPath(prev,target,world);assert.ok(path);for(const q of path){assert.ok(clearClickSegment(prev,q,world));prev=q}}
 assert.ok((CAFE_GOODS_RECT[1]-CAFE_GOODS_RECT[0])*(CAFE_GOODS_RECT[3]-CAFE_GOODS_RECT[2])>4.3*.9*1.8)
})
test('reference menu has 20 items and respects hot-only, cold-only and desserts',()=>{
 const items=menuItems(GHOST_MENU);assert.equal(items.length,20)
 const find=n=>items.find(i=>i.name===n)
 assert.equal(drinkRecipe(find('코코아'),'iced').temperature,'hot')
 assert.equal(drinkRecipe(find('눈사람이었던 것'),'hot').temperature,'iced')
 assert.equal(drinkRecipe(find('유령 한 조각')),null)
 assert.equal(drinkRecipe(find('눈사람의 최후')),null)
})
