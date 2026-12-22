import test from 'node:test'
import assert from 'node:assert/strict'
import {GENRES,makeStacks,shelfGenres} from '../src/layout.js'
import {normalizePlacements} from '../src/placements.js'
import {moveLibraryBooks} from '../src/libraryArchive.js'
import {roundNotice} from '../src/readingArchive.js'
import {seriesData} from '../src/literaryData.js'
import {checkNames,saveVolume} from '../src/workGroups.js'
import {normalizeJournal} from '../src/between/journal.js'
import {normalizeArts} from '../src/arts/collection.js'
import {mergeRecords} from '../src/recordMerge.js'
import {factoryStock,makeCandy,packCandyBox,emptyCandyProgress,mergeCandyProgress} from '../src/candyFactoryState.js'
import {advanceThermalDoors,makeThermalDoors,thermalSnapshot} from '../src/thermalDoors.js'
import {SPA_ROOMS} from '../src/forestSpaLayout.js'
import {BEACH,SHORE_STOPS,sandRadius} from '../src/seaWalk.js'
import {createShoreMotion,driveVan,ferryPose} from '../src/shoreMotion.js'
import {pilotFlight,landingSpot} from '../src/dream/flightPath.js'
import {displayWall,exhibitionFramePlacement,EXHIBITION_ROUTE} from '../src/cafeUpperLayout.js'
import {cafeWallBlocks,installGalleryWalls} from '../src/cafeWallCollision.js'
import {cafeX,cafeZ} from '../src/cafeExpansion.js'
import {defaultExhibition,saveExhibition} from '../src/cafeExhibition.js'
import {drinkGripPoint} from '../src/seatDrinkPose.js'

test('new physical shelf keeps identity and books when renamed and reordered',()=>{
 const books=[{id:'one',title:'one'},{id:'two',title:'two'}]
 const plan=[{id:'custom-123',name:'개인 분야'},{id:GENRES[3].id,name:'네 번째'}]
 const before=normalizePlacements(books,{})
 const after=moveLibraryBooks(before,['one'],{kind:'shelf',genre:'custom-123',slot:0})
 assert.deepEqual(normalizePlacements(books,after),after)
 assert.notDeepEqual(before.one,after.one)
 const genres=shelfGenres(plan)
 assert.equal(genres.length,GENRES.length+1)
 assert.equal(genres[1].name,'네 번째')
 const result=makeStacks(books,after,{},genres)
 assert.equal(result.sections[0].genre.id,'custom-123')
 assert.ok(result.sections[0].cases.length>0)
 assert.equal(shelfGenres([],after).at(-1).id,'custom-123')
})
test('rereading preview includes the original date and counts text entries once',()=>{
 const msg=roundNotice({started:'2026-03-01',completed:'2026-03-07',notes:'감상',quote:''},{journal:{question:'왜?',entries:[{text:'메모'},{text:'   '}]}})
 assert.match(msg,/2026-03-01 ~ 2026-03-07/)
 assert.match(msg,/글 3건/)
})
test('a rejected identity match survives a subsequent volume edit',()=>{
 const link={id:'volumes',type:'split',name:'series',no:1}
 const a=saveVolume({books:{}},'a',{characters:[{id:'a1',name:'우여'}]},link)
 const entry={characters:[{id:'b1',name:'우여'}]}
 const checked=checkNames(entry,[a.books.a],()=>false)
 const b=saveVolume(a,'b',checked,{...link,no:2})
 assert.equal(b.books.b.characters[0].id,'b1')
 for(const entries of [[b.books.a,b.books.b],[b.books.b,b.books.a]]){
  assert.equal(seriesData(entries).characters.length,2)
 }
 checkNames(b.books.b,[a.books.a],()=>assert.fail('already decided'))
 assert.equal(saveVolume(a,'b',checkNames(entry,[a.books.a],()=>true),{...link,no:2}).books.b.characters[0].id,'a1')
})
test('journal keeps a return token, frame fine adjustment and a dated observation',()=>{
 const returns={unread:{date:'2026-01-08',book:'k'}}
 assert.deepEqual(normalizeJournal({found:{unread:'2026-01-01'},returns}).returns,returns)
 const observations={first:{at:'2026-01-01',climate:'봄'}}
 const {frames,observations:saved}=normalizeArts({frames:{0:{height:1.35,offset:.55}},observations})
 assert.equal(frames[0].height,1.35)
 assert.equal(frames[0].offset,.55)
 assert.deepEqual(saved,observations)
})
test('parallel discoveries survive a merge and retain local display order',()=>{
 const key='mll-dreaming-attic-v1'
 const snap=(name,place)=>({[key]:JSON.stringify({found:[name],display:[name],visited:[place]})})
 const shared=JSON.parse(mergeRecords({},snap('star','clouds'),snap('castle','castle'))[key])
 assert.deepEqual(shared.found,['star','castle'])
 assert.deepEqual(shared.visited,['clouds','castle'])
 assert.deepEqual(shared.display,['star'])
})
test('count ingredients and newly made candy only once after retry and import',()=>{
 const p=makeCandy(emptyCandyProgress(),'bonbon','batch')
 const box=packCandyBox({...p,selection:['bonbon','bonbon','jelly']},{id:'one'})
 const {stock,cocoa}=factoryStock(mergeCandyProgress(p,box,box))
 assert.equal(stock.bonbon.left,4)
 assert.equal(stock.jelly.left,5)
 assert.equal(cocoa,24)
 assert.equal(factoryStock(makeCandy(box,'jelly','batch-2')).stock.jelly.left,11)
})
test('thermal retreat loses and recovers heat separately for each room',()=>{
 const doors=makeThermalDoors()
 for(const {id,bounds,door,temperature} of SPA_ROOMS){
  for(let i=0;i<30;i++)advanceThermalDoors(doors,{x:bounds[1],z:door,level:-5.2},.1)
  assert.ok(thermalSnapshot()[id]<temperature)
  for(let i=0;i<250;i++)advanceThermalDoors(doors,{x:0,z:0,level:0},.1)
  assert.equal(thermalSnapshot()[id],temperature)
 }
})
test('boat and camper respond to manual steering and stay on their surfaces',()=>{
 const m=createShoreMotion()
 const [dock,,van]=SHORE_STOPS
 let frame
 for(let i=0;i<900;i++)frame=ferryPose(m,.08,i,true,true,{ArrowUp:true})
 assert.ok(frame.x<dock.tx-100&&frame.x>=-247)
 assert.ok(frame.z<=dock.tz)
 const parked={x:van.tx,z:van.tz,yaw:0}
 let car=driveVan(parked,{ArrowLeft:true},.08)
 assert.notEqual(car.yaw,0)
 for(let i=0;i<240;i++)car=driveVan(car,{ArrowDown:true},.08)
 assert.ok(car.z<van.tz-1)
 assert.ok(sandRadius(car.x,car.z)<.83)
})
test('flight accepts garden and beach clearings and rejects furniture and open sea',()=>{
 const p={x:0,z:23,y:22,yaw:Math.PI,keys:{ArrowUp:true,KeyE:true}}
 assert.equal(landingSpot(null,p)?.[2],0)
 pilotFlight(p,.08,true)
 assert.ok(p.z<23&&p.y>22)
 assert.equal(landingSpot(null,{x:-36,z:-25,yaw:0})?.[2],BEACH.y)
 assert.equal(landingSpot(null,{x:-51.5,z:-16.64,yaw:0}),null)
 assert.equal(landingSpot(null,{x:-50,z:-56,yaw:0}),null)
 assert.equal(landingSpot('valley',{x:29,z:25,yaw:0}),null)
})
test('the fingers reach higher on a tall glass than a mug and a small cup',()=>{
 const y=vessel=>drinkGripPoint({vessel})[1]
 assert.ok(y('glass')>y('mug')&&y('mug')>y('cup'))
})
test('movable display walls keep frames attached and the exhibition path open',()=>{
 const draft=defaultExhibition()
 for(const room of draft.rooms){
  room.rail=.5
  room.frames[0].wall='rail'
 }
 const data=saveExhibition({},draft).exhibition
 const walls=data.rooms.map(displayWall)
 const uninstall=installGalleryWalls(walls.map(w=>w.rect))
 try{
  for(const [i,w] of walls.entries()){
   const room=data.rooms[i]
   const {position}=exhibitionFramePlacement(room.id,room.frames[0],room)
   assert.equal(position[0],w.x)
   assert.ok(cafeWallBlocks(cafeX(w.center),cafeZ(w.z),7.2))
   for(const [x,z] of EXHIBITION_ROUTE)assert.ok(Math.abs(x-w.center)>.52||Math.abs(z-w.z)>1.75)
  }
 }finally{uninstall()}
 assert.equal(cafeWallBlocks(cafeX(walls[0].center),cafeZ(walls[0].z),7.2),false)
})
