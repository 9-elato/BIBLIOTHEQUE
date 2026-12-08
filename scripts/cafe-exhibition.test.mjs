import test from 'node:test'
import assert from 'node:assert/strict'
import {DEFAULT_CAFE,cafeIdentity} from '../src/cafeData.js'
import {cafeMenu,cafeGoods,catalogItems,saveCatalog} from '../src/cafeCatalog.js'
import {menuItems} from '../src/cafeMenu.js'
import {drinkRecipe} from '../src/cafeDrink.js'
import {cafeExhibition,saveExhibition,exhibitionEndDate} from '../src/cafeExhibition.js'
import {cafeMagazinePages,saveCafeMagazine} from '../src/cafeMagazine.js'
import {EXHIBITION_ROOMS,EXHIBITION_ROUTE,exhibitionFramePlacement,exhibitionSurfaces} from '../src/cafeUpperLayout.js'
import {cafeX,cafeZ,CAFE_STAIR,PRIVATE_ROOMS,privateDoorApproach} from '../src/cafeExpansion.js'
import {findClickPath,clearClickSegment} from '../src/clickNavigation.js'
import {walkHeight} from '../src/navigation.js'
import {cafeBrowseAction} from '../src/cafeInteractionPoints.js'
const world={end:45,gateReady:true,entranceOpen:true},p=([x,z])=>({x:cafeX(x),z:cafeZ(z),level:7.2})
test('menu and goods edits survive identity migrations, reloads and deliberate empty collections',()=>{
 const old=cafeIdentity(DEFAULT_CAFE),menu=catalogItems(cafeMenu(old),'menu'),goods=catalogItems(cafeGoods(old))
 assert.ok(menu.length>5&&goods.length>5)
 menu[0]={...menu[0],name:'새 이름',image:'https://example.org/menu.jpg',kind:'dessert'}
 goods[0]={...goods[0],name:'바꾼 굿즈',image:'data:image/jpeg;base64,YQ=='}
 let saved=saveCatalog(saveCatalog(old,'menu',menu.slice(0,2)),'goods',[goods[0],{id:'new-object',name:'새 굿즈',image:'',description:'추가한 항목'}])
 saved=cafeIdentity(JSON.parse(JSON.stringify(saved)))
 assert.equal(menuItems(cafeMenu(saved)).length,2);assert.equal(cafeMenu(saved)[0].name,'새 이름');assert.equal(drinkRecipe(cafeMenu(saved)[0]),null)
 assert.equal(cafeGoods(saved).length,2);assert.equal(cafeGoods(saved)[0].image,'data:image/jpeg;base64,YQ==');assert.equal(cafeGoods(saved)[1].name,'새 굿즈')
 assert.deepEqual(cafeGoods(cafeIdentity(saveCatalog(saved,'goods',[]))),[])
 assert.deepEqual(cafeMenu(cafeIdentity(saveCatalog(saved,'menu',[]))),[])
 assert.throws(()=>saveCatalog(saved,'goods',[{id:'bad',name:'',image:''}]))
 assert.throws(()=>saveCatalog(saved,'goods',[{id:'bad',name:'실행 주소',image:'javascript:alert(1)'}]))
 assert.throws(()=>saveCatalog(saved,'menu',[menu[0],menu[0]]))
 assert.equal(DEFAULT_CAFE.menu,old.menu,'legacy content is not mutated')
})
test('curated exhibition preserves all materials, custom textures, frame changes and goods across reload',()=>{
 const draft=cafeExhibition({}),room=draft.rooms[2]
 draft.title='내년의 살롱';draft.durationMonths=12;room.wall={color:'#284f63',material:'linen',texture:'https://example.org/wall.webp'};room.ceiling.color='#eeddcc';room.floor.material='terrazzo'
 room.frames=[{...room.frames[0],id:'custom-frame',image:'https://example.org/photo.webp',wall:'east',offset:1,y:4,width:3,height:1.5,frame:'walnut',mat:'#eeeeee'}]
 draft.goods=[]
 const config=saveExhibition({menu:'preserved',customFlag:true},draft),again=cafeExhibition(JSON.parse(JSON.stringify(config)))
 assert.equal(config.menu,'preserved');assert.equal(config.customFlag,true);assert.equal(again.durationMonths,12)
 assert.deepEqual(again.rooms[2],room);assert.deepEqual(again.goods,[])
 const frames=again.rooms[2].frames;assert.equal(frames[0].id,'custom-frame');assert.equal(frames.length,1)
 assert.equal(exhibitionEndDate('2026-08-31',6),'2027-02-28');assert.equal(exhibitionEndDate('2026-02-30',6),'')
 assert.throws(()=>saveExhibition({}, {...draft,durationMonths:5}));assert.throws(()=>saveExhibition({}, {...draft,startDate:'2026-02-30'}))
 room.wall.texture='javascript:alert(1)';assert.throws(()=>saveExhibition({},draft))
})
test('exhibition poster joins existing binder pages once and follows changes from either editor',()=>{
 const existing={magazinePages:[{id:'my-page',title:'내 소식',note:'유지',image:''}]},pages=cafeMagazinePages(existing)
 assert.deepEqual(pages.map(p=>p.id),['cafe-exhibition','my-page'])
 const updated=saveCafeMagazine(existing,pages.map(p=>p.id==='cafe-exhibition'?{...p,image:'https://example.org/salon.jpg'}:p))
 assert.equal(cafeExhibition(updated).poster,'https://example.org/salon.jpg');assert.equal(cafeMagazinePages(updated).length,2)
 const next=saveExhibition(updated,{...cafeExhibition(updated),title:'다음 전시',poster:'https://example.org/next.jpg'})
 assert.equal(cafeMagazinePages(next)[0].image,'https://example.org/next.jpg');assert.match(cafeMagazinePages(next)[0].title,/다음 전시/)
 assert.equal(cafeMagazinePages(next)[1].note,'유지')
})
test('a continuous exhibition circuit visits all four rooms and returns to the private corridor',()=>{
 const route=EXHIBITION_ROUTE.map(p)
 for(let i=0;i<route.length;i++){
  assert.equal(walkHeight(route[i].x,route[i].z,7.2,world),7.2,'route stop '+i)
  if(i)assert.ok(clearClickSegment(route[i-1],route[i],world),'continuous route segment '+i)
 }
 for(const room of EXHIBITION_ROOMS){const [l,r,n,s]=room.bounds;assert.ok(route.some(v=>v.x>cafeX(l)&&v.x<cafeX(r)&&v.z>cafeZ(n)&&v.z<cafeZ(s)),room.id)}
 for(const room of PRIVATE_ROOMS)assert.ok(findClickPath(route[13],{...privateDoorApproach(room),level:7.2},world),room.id)
 assert.ok(findClickPath({x:CAFE_STAIR.to[0],z:CAFE_STAIR.to[2],level:7.2},p([-29.7,17.2]),world))
 assert.equal(cafeBrowseAction(p([-29.7,17.2])).type,'cafeExhibition');assert.equal(cafeBrowseAction(p([-27.5,38.2])).goodsZone,true)
})
test('custom frames stay on solid wall faces and cannot cover entrances or leave the room',()=>{
 for(const room of EXHIBITION_ROOMS)for(const wall of room.walls)for(const offset of [-5,0,.5,1,5]){
  const fit=exhibitionFramePlacement(room.id,{wall:wall.id,offset,width:40,height:40,y:-2}),[x,y,z]=fit.position,[l,r,n,s]=room.bounds
  assert.ok(x>l&&x<r&&z>n&&z<s);assert.ok(y-fit.height/2>=.54&&y+fit.height/2<6.4)
  assert.ok(fit.width<=wall.span-.4)
  const surface=exhibitionSurfaces(room).find(w=>Math.abs(w.turn-wall.turn)<.01&&Math.hypot(w.x-wall.x,w.z-wall.z)<Math.max(w.span,wall.span)/2)
  assert.ok(surface,'every hanging wall has the selected finish')
 }
})
