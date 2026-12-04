import test from 'node:test'
import assert from 'node:assert/strict'
import {isScreeningDate,screeningDates,validCafeTime} from '../src/cafeData.js'
import {movePlayer as moveWorld,walkHeight as heightWorld} from '../src/navigation.js'
import {zoneAt} from '../src/layout.js'
import {CAFE_SCALE,cinemaZ,cafeX,cafeZ,cafeLocal,cinemaCurtain} from '../src/cafeExpansion.js'
const walkHeight=(x,z,y,w)=>heightWorld(cafeX(x),cafeZ(z),y,w)
const movePlayer=(p,dx,dz,w)=>{const q=moveWorld({...p,x:cafeX(p.x),z:cafeZ(p.z)},dx*CAFE_SCALE,dz*CAFE_SCALE,w);const [x,z]=cafeLocal(q.x,q.z);return {...q,x,z}}
const world={end:45,gateReady:true,entranceOpen:true}
test('Thursday screening uses the whole date divisible by three',()=>{
 assert.ok(isScreeningDate(2026,11,12));assert.equal(isScreeningDate(2026,11,19),false);assert.equal(isScreeningDate(2026,11,15),false)
 const dates=screeningDates(new Date('2026-11-01T00:00:00Z'));assert.equal(dates[0],'2026-11-12');assert.equal(dates.length,6)
 for(const date of dates){const [y,m,d]=date.split('-').map(Number);assert.ok(isScreeningDate(y,m,d))}
 assert.equal(screeningDates(new Date('2026-11-11T15:00:00Z'))[0],'2026-11-12')
 assert.ok(validCafeTime(''));assert.ok(validCafeTime('20:30'));assert.equal(validCafeTime('17:30'),false)
})
test('garden connects to cafe and cinema via clear door and aisle',()=>{
 let p={x:-11,z:22.25,level:0,yaw:0}
 for(const [x,z] of [[-18,22.25],[-20.8,22.25],[-20.8,24],[-25,24]]){
  p=movePlayer(p,x-p.x,z-p.z,world);assert.ok(Math.hypot(p.x-x,p.z-z)<.03,JSON.stringify(p))
 }
 assert.equal(zoneAt(cafeX(p.x),cafeZ(p.z),45),'북카페')
 assert.equal(walkHeight(-34,20,0,world),null);assert.equal(walkHeight(-17.3,18,0,world),null)
})

test('cafe overhanging counter and cinema screen block the avatar while the doorway stays open',()=>{
 assert.equal(walkHeight(-18.5,19.85,0,world),null)
 assert.equal(walkHeight(-26,24.62,0,world),0)
 assert.equal(walkHeight(-16,22.25,0,world),0)
 let p={x:-20.8,z:24,level:0,yaw:0}
 for(const [x,z] of [[-20.8,22.25],[-11,22.25]]){p=movePlayer(p,x-p.x,z-p.z,world);assert.ok(Math.hypot(p.x-x,p.z-z)<.03)}
})

import {withCafePoster,posterSource,importPoster} from '../src/cafePoster.js'
test('poster defaults preserve bookkeeper choices and reject unsafe image sources',async()=>{
 const config={filmTitle:'다음 상영작 준비 중',filmPoster:'',startTime:'21:00'}
 const shown=withCafePoster(config)
 assert.equal(shown.filmTitle,'Call Me by Your Name')
 assert.ok(shown.filmPoster.endsWith('/posters/call-me-by-your-name-2026.jpg'))
 assert.equal(config.filmPoster,'');assert.equal(shown.startTime,'21:00')
 const custom={...config,filmTitle:'Chosen film',filmPoster:'https://example.com/chosen.jpg',filmUrl:'https://youtu.be/abcdefghijk'};const enriched=withCafePoster(custom);assert.equal(enriched.filmTitle,custom.filmTitle);assert.equal(enriched.filmPoster,custom.filmPoster);assert.equal(enriched.filmUrl,custom.filmUrl)
 assert.equal(posterSource('javascript:alert(1)'),'')
 assert.equal(posterSource('data:image/svg+xml;base64,AAAA'),'')
 assert.equal(posterSource('data:image/jpeg;base64,AAAA'),'data:image/jpeg;base64,AAAA')
 await assert.rejects(importPoster({type:'image/svg+xml',size:100}))
 await assert.rejects(importPoster({type:'image/jpeg',size:11*1024*1024}))
})
test('cinema partition blocks both wings but retains the dedicated doorway',()=>{
 assert.equal(walkHeight(-18,cinemaZ(38.85),0,world),null)
 assert.equal(walkHeight(-26,cinemaZ(38.85),0,world),null)
 assert.equal(walkHeight(-23,cinemaZ(38.85),0,world),null)
})

import {interactionAt as interactionWorld} from '../src/interactions.js'
test('invited guests can open the entrance pamphlet without blocking the entrance',()=>{
 const guest={x:-18.2,z:22.25,level:0,yaw:0}
 assert.equal(walkHeight(guest.x,guest.z,0,world),0)
 const action=interactionAt(guest,{world,entranceOpen:true,gateReady:true})
 assert.equal(action.type,'cafe');assert.equal(action.label,'책방지기의 초대장 펼치기')
 const seated=interactionAt({...guest,seated:{phase:'seated'}},{world})
 assert.equal(seated.type,'stand')
})

const interactionAt=(p,w)=>interactionWorld({...p,x:cafeX(p.x),z:cafeZ(p.z)},w)

import {cafeIdentity,CAFE_IDENTITY,DEFAULT_CAFE} from '../src/cafeData.js'
test('ghost collective concept preserves custom content and migrates goods once',()=>{
 const result=cafeIdentity({...DEFAULT_CAFE,menu:'Custom tea',startTime:'19:30'})
 assert.equal(result.title,'BOOk');assert.equal(result.menu,'Custom tea');assert.equal(result.startTime,'19:30')
 assert.ok(result.goods.includes('눈사람 실내화'));assert.equal(CAFE_IDENTITY.open,'10:00');assert.equal(CAFE_IDENTITY.close,'20:00')
 assert.equal(cafeIdentity(result),result)
 const edited={...result,title:'My cafe',goods:'책갈피'}
 assert.equal(cafeIdentity(edited),edited)
})

import {menuItems} from '../src/cafeMenu.js'
test('illustrated menu preserves edited prices and uses neutral artwork for custom dishes',()=>{
 assert.deepEqual(menuItems('카페라테 · 5,500원\n\n새 메뉴 | 7,000원'),[{name:'카페라테',price:'5,500원',art:2},{name:'새 메뉴',price:'7,000원',art:-1}])
 assert.equal(menuItems('레몬 케이크 · 5,500원')[0].art,8)
 assert.equal(menuItems('바닐라 라테 · 6,000원')[0].art,2)
 assert.equal(menuItems('').length,0)
})
test('cinema snack console blocks its cabinet but preserves the viewing aisle',()=>{
 assert.equal(walkHeight(-19.5,cinemaZ(33.5),0,world),null)
 assert.equal(walkHeight(-19.5,cinemaZ(35),0,world),0)
})

test('slow mailbox opens from its approach without capturing seated interactions',()=>{
 const player={x:-17.8,z:22.9,level:0,yaw:0}
 assert.equal(walkHeight(player.x,player.z,0,world),0)
 assert.equal(interactionAt(player,{world}).type,'cafeMail')
 assert.equal(interactionAt({...player,seated:{phase:'seated'}},{world}).type,'stand')
 assert.equal(walkHeight(-17.8,23.85,0,world),null)
})
test('new stationery migrates previous cafe settings once',()=>{
 const old={...DEFAULT_CAFE,conceptVersion:1,goods:'수제 컵'}
 const updated=cafeIdentity(old)
 assert.ok(updated.goods.includes('수제 컵'))
 assert.ok(updated.goods.includes('티백 모양 책갈피'))
 assert.equal(updated.conceptVersion,2)
 assert.equal(cafeIdentity(updated),updated)
})

import {cafeDisplays} from '../src/cafeDisplays.js'
test('expanded cafe wing is walkable but displays and outer wall remain solid',()=>{
 assert.equal(walkHeight(-30.7,20,0,world),0)
 assert.equal(walkHeight(-29,19.4,0,world),null)
 assert.equal(walkHeight(-34,20,0,world),null)
 assert.equal(walkHeight(-32,26,0,world),0)
})
test('genre displays retain selected books when categories exceed four',()=>{
 const books=Array.from({length:6},(_,i)=>({id:String(i),category:'분야'+i}))
 const groups=cafeDisplays(books)
 assert.equal(groups.length,4);assert.equal(groups.flatMap(g=>g.books).length,6)
 assert.equal(cafeDisplays([]).length,4)
})

test('two avatars can pass side by side in the aisle separating display and seating zones',()=>{
 for(const z of [21.35,22]){
 let p={x:-30.4,z,level:0,yaw:0}
 for(let i=0;i<104;i++){const next=movePlayer(p,.1,0,world);assert.ok(next.x>p.x+.09);p=next}
 }
})

test('cafe entrance offers invitation while display approaches offer books',()=>{
 assert.equal(interactionAt({x:-18.2,z:22.25,level:0},{world}).type,'cafe')
 assert.equal(interactionAt({x:-30.7,z:17,level:0},{world}).type,'cafeBooks')
 assert.equal(interactionAt({x:-26.5,z:20,level:0},{world}),null)
})
