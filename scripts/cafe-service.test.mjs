import test from 'node:test'
import assert from 'node:assert/strict'
import {orderDrink,orderSnapshot,collectDrink,holdDrink,drinkSnapshot,subscribeOrder,drinkRecipe} from '../src/cafeDrink.js'
import {CAFE_SEAT_TABLES,CAFE_NOOKS,CAFE_SOLIDS} from '../src/cafeLayout.js'
import {CAFE_LIGHTS} from '../src/cafeAtmosphere.js'
import {createBookBarRest,advanceBookBarRest,applyBookBarAction,requestBookBarStand,bookBarCanStand,seatDrinkCoaster,seatDrinkHand} from '../src/bookBarRest.js'
import {avatarActionState} from '../src/avatarActionState.js'
import {drinkSipContact} from '../src/seatDrinkPose.js'
import {SEATS} from '../src/seating.js'
import {cafeBrowseAction} from '../src/cafeInteractionPoints.js'
import {CAFE_SERVICE} from '../src/cafeLayout.js'
import {cafeX,cafeZ} from '../src/cafeExpansion.js'
import {findClickPath,clearClickSegment} from '../src/clickNavigation.js'

test('order is prepared at pickup, not placed in the hand; cancellation and repeat pickup are safe',()=>{
 holdDrink(null);orderDrink(null)
 let updates=0;const unsub=subscribeOrder(()=>updates++)
 const recipe=drinkRecipe({name:'말차 라테'},'iced')
 orderDrink(recipe)
 assert.equal(drinkSnapshot(),null);assert.deepEqual(orderSnapshot(),recipe)
 const p={x:cafeX(CAFE_SERVICE.pickupApproach[0]),z:cafeZ(CAFE_SERVICE.pickupApproach[1]),level:0}
 assert.equal(cafeBrowseAction(p).label,'준비된 음료 받기')
 assert.ok(collectDrink());assert.deepEqual(drinkSnapshot(),recipe);assert.equal(orderSnapshot(),null)
 assert.equal(collectDrink(),false)
 orderDrink(drinkRecipe({name:'코코아'}));orderDrink(null)
 assert.equal(drinkSnapshot().name,'말차 라테','cancelling does not discard the held drink')
 assert.equal(updates,4);unsub();orderDrink(null);assert.equal(updates,4);holdDrink(null)
})

test('each cafe coaster rests on its own table and clears the reading-lamp base',()=>{
 for(const spot of CAFE_SEAT_TABLES){
  const t=CAFE_NOOKS.find(t=>t.id===spot.tableId),[x,y,z]=spot.local
  assert.ok(Math.abs(x-t.p[0])+.16<=t.s[0]/2)
  assert.ok(Math.abs(z-t.p[2])+.16<=t.s[2]/2)
  assert.ok(Math.abs(y-.014-(t.p[1]+t.s[1]/2))<1e-8)
  for(const light of CAFE_LIGHTS.filter(l=>l.kind==='table'))assert.ok(Math.abs(x-light.position[0])>.28||Math.abs(z-light.position[2])>.28)
  assert.deepEqual(seatDrinkCoaster(spot.seatId),{x:cafeX(x),y,z:cafeZ(z)})
 }
 assert.equal(CAFE_SOLIDS.filter(s=>s.id.startsWith('window-table')).length,2)
 // Avatars face +Z: positive local X is their left, not the viewer's left.
 assert.equal(seatDrinkHand('cafe-seat-2'),'left')
 assert.equal(seatDrinkHand('cafe-seat-0'),'right')
})

test('pickup to every cafe seat remains navigable with the added window tables',()=>{
 const world={end:45,gateReady:true,entranceOpen:true},start={x:cafeX(-17.25),z:cafeZ(21.15),level:0}
 for(const s of SEATS.filter(s=>s.id.startsWith('cafe-seat-'))){
  const path=findClickPath(start,{...s.entry,level:0},world);assert.ok(path,s.id)
  let p=start;for(const q of path){assert.ok(clearClickSegment(p,q,world));p=q}
 }
})

test('cafe guests park a drink, read, then retrieve it before dismounting',()=>{
 for(const seat of SEATS.filter(s=>s.id.startsWith('cafe-seat-'))){
  const s={seat,phase:'seated',bookbar:createBookBarRest(true)}
  assert.equal(applyBookBarAction(s,'rest',true),false,'no kotatsu reclining on cafe chairs')
  assert.ok(applyBookBarAction(s,'glass',true))
  assert.equal(applyBookBarAction(s,'sip',true),false)
  for(let i=0;i<80;i++)s.bookbar=advanceBookBarRest(s.bookbar,1/60)
  assert.equal(s.bookbar.stage,'parked');assert.equal(s.bookbar.lean,0)
  assert.equal(avatarActionState({bookbar:s.bookbar}).carry,true,'book can be held with the glass parked')
  assert.ok(requestBookBarStand(s));assert.equal(bookBarCanStand(s.bookbar),false)
  for(let i=0;i<80;i++)s.bookbar=advanceBookBarRest(s.bookbar,1/60)
  assert.ok(bookBarCanStand(s.bookbar));assert.equal(s.bookbar.stage,'held')
 }
})

test('hot mug meets the lip with a gentle tilt; iced drinks meet the straw tip upright',()=>{
 const hot=drinkSipContact(drinkRecipe({name:'말차 라테'},'hot'))
 const cold=drinkSipContact(drinkRecipe({name:'말차 라테'},'iced'))
 assert.equal(hot.point[1],.23);assert.ok(hot.tilt>0&&hot.tilt<.3)
 assert.equal(cold.tilt,0);assert.ok(cold.point[1]>.44&&cold.point[1]<.46)
 assert.ok(cold.point[0]>.055)
})
