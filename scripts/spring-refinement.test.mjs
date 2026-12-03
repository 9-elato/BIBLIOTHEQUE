import test from 'node:test'
import assert from 'node:assert/strict'
import {SPRING_STONE_TILES,SPRING_WOOD_STRIP,SPRING_WOOD_BOARDS,SPRING_POOL_FINISH,BASEMENT_TIMBER_JOINTS,basementLightProfile} from '../src/springSurfaces.js'
import {SPRING_TEA,SPRING_TOWELS,springVisit,beginSpringVisit,leaveSpringVisit,springDryProgress} from '../src/springRest.js'
import {findClickPath} from '../src/clickNavigation.js'
import {walkHeight,movePlayer} from '../src/navigation.js'
import {interactionAt} from '../src/interactions.js'
import {avatarActionState} from '../src/avatarActionState.js'
import {SPRING_DROP_TIMES,springDropFrame,SPRING_CUP_SHELF,SPRING_HERB,springTea,springTeaAction,advanceSpringTea,restSpringCup,springCupShelfBlend,toggleSpringTowel} from '../src/springRest.js'
const overlap=(a,b)=>Math.max(0,Math.min(a[1],b[1])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[2],b[2]))
const world={end:45,gateReady:true,entranceOpen:true}
test('spring stone never shares a top face with wood or crosses pool coping',()=>{
 assert.ok(SPRING_STONE_TILES.length>200)
 for(const {rect} of SPRING_STONE_TILES){assert.ok(rect[1]>rect[0]&&rect[3]>rect[2]);assert.ok(overlap(rect,SPRING_WOOD_STRIP)<1e-10);assert.ok(overlap(rect,SPRING_POOL_FINISH)<1e-10)}
 for(const rect of SPRING_WOOD_BOARDS)assert.ok(Math.abs(overlap(rect,SPRING_WOOD_STRIP)-(rect[1]-rect[0])*(rect[3]-rect[2]))<1e-10)
 for(const joint of BASEMENT_TIMBER_JOINTS)for(const tile of SPRING_STONE_TILES)assert.equal(overlap(joint,tile.rect),0)
})
test('night keeps basement route lighting at least as bright as evening',()=>{
 assert.deepEqual(basementLightProfile('night'),basementLightProfile('evening'))
 for(const value of Object.values(basementLightProfile('night')))assert.ok(value>0)
 assert.ok(basementLightProfile('night').fill>=basementLightProfile('afternoon').fill)
})
test('towel preparation, bath exit and tea are reachable without crossing furniture',()=>{
 let p={x:13.6,z:-4.8,level:-5.2}
 for(const target of [SPRING_TOWELS.approach,{x:25.27,z:8.6,level:-5.2},SPRING_TEA.approach]){
  assert.equal(walkHeight(target.x,target.z,target.level,world),target.level)
  const path=findClickPath(p,target,world);assert.ok(path)
  for(const point of path.points||path){p=movePlayer(p,point.x-p.x,point.z-p.z,world);assert.ok(Math.hypot(p.x-point.x,p.z-point.z)<.03)}
 }
 assert.equal(walkHeight(SPRING_TEA.x,SPRING_TEA.z,-5.2,world),null)
 assert.equal(interactionAt(SPRING_TOWELS.approach,{world}).kind,'quiet-spring')
 assert.equal(interactionAt(SPRING_TEA.approach,{world}).kind,'quiet-spring-tea')
})
test('drying runs once after leaving and cancels cleanly on a new bath',()=>{
 beginSpringVisit();assert.equal(springDryProgress(1000),null);assert.equal(springVisit.stored,true)
 leaveSpringVisit(1000);assert.equal(springDryProgress(1000),0);assert.equal(springDryProgress(2600),.5);assert.equal(springDryProgress(4200),null)
 assert.equal(avatarActionState({quiet:{kind:'quiet-spring-dry'}}).carry,false)
 leaveSpringVisit(5000);beginSpringVisit();assert.equal(springDryProgress(6000),null)
})
test('exit droplets become less frequent and die before accumulating',()=>{
 assert.equal(SPRING_DROP_TIMES.length,12)
 for(let i=2;i<SPRING_DROP_TIMES.length;i++)assert.ok(SPRING_DROP_TIMES[i]-SPRING_DROP_TIMES[i-1]>=SPRING_DROP_TIMES[i-1]-SPRING_DROP_TIMES[i-2]-1e-8)
 let previous=-1
 for(let age=0;age<=.65;age+=.05){const frame=springDropFrame(age);assert.ok(frame.fall>=previous);previous=frame.fall;assert.ok(frame.opacity<=.48&&frame.opacity>=0)}
 assert.equal(springDropFrame(-.01).visible,false);assert.equal(springDropFrame(.66).visible,false)
})
test('herb cup cannot sip from shelf, duplicate transitions, or move beyond the tea stand',()=>{
 restSpringCup();assert.equal(springTeaAction('sip',0),'shelf')
 assert.equal(springTeaAction('lift',0),'lifting');assert.equal(springTeaAction('place',200),'lifting')
 assert.equal(advanceSpringTea(799),'lifting');assert.equal(advanceSpringTea(800),'ready')
 assert.equal(springTeaAction('sip',900),'sipping');assert.equal(advanceSpringTea(3300),'ready')
 assert.equal(springTeaAction('place',3400),'placing');assert.equal(advanceSpringTea(4200),'shelf')
 assert.equal(springCupShelfBlend('lifting',0),1);assert.equal(springCupShelfBlend('lifting',.8),0)
 assert.equal(springCupShelfBlend('placing',0),0);assert.equal(springCupShelfBlend('placing',.8),1)
 const [x,y,z]=SPRING_CUP_SHELF.position,[w,h,d]=SPRING_CUP_SHELF.size,[l,r,b,f]=SPRING_TEA.rect
 assert.ok(x-w/2>=l&&x+w/2<=r&&z-d/2>=b&&z+d/2<=f)
 assert.ok(Math.abs(SPRING_CUP_SHELF.cup[1]-(y+h/2))<.006)
 assert.match(SPRING_HERB.name,/허브차/);restSpringCup();assert.equal(springTea.stage,'shelf')
})
test('used towels stay in the return basket when a fresh towel is taken',()=>{
 beginSpringVisit();assert.equal(toggleSpringTowel(),false);assert.equal(springVisit.returned,true)
 assert.equal(toggleSpringTowel(),true);assert.equal(springVisit.returned,true)
 beginSpringVisit();assert.equal(springVisit.returned,true)
})
