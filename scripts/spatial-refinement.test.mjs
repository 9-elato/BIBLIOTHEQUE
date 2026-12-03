import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {READING_LOUNGE_SOLIDS as solids} from '../src/readingLoungeLayout.js'
import {RAIN_BENCH,RAIN_TABLE,RAIN_PAVING,RAIN_REST,QUIET_SOLIDS,underRainCorridor} from '../src/quietLayout.js'
import {groundRoomFloors,GALLERY_FLOORS,GREENHOUSE_FLOORS} from '../src/floorSurfaces.js'
import {walkHeight,floorName} from '../src/navigation.js'
import {findClickPath} from '../src/clickNavigation.js'
import {ROOM_SPOTS} from '../src/layout.js'
import {DAYBED_QUILT_TOP,DAYBED_SUPPORT,daybedHeight} from '../src/daybedContact.js'
import {SEATS,startSitting,advanceSeating,startStanding} from '../src/seating.js'
const world={end:45,entranceOpen:true,gateReady:true}
const overlap=(a,b)=>Math.max(0,Math.min(a[1],b[1])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[2],b[2]))
const rect=id=>solids.find(s=>s.id===id).rect
test('book bar aisles clear the sofa backs by 1.35m at bar and 1.4m at bookshelves',()=>{
 assert.ok(rect('reading-north-upholstery')[2]-rect('book-bar')[3]>=1.35)
 assert.ok(rect('reading-shelves')[0]-rect('reading-east-upholstery')[1]>=1.4)
 for(const s of solids.filter(s=>/sofa|upper-|upholstery/.test(s.id)))assert.equal(overlap(s.rect,rect('reading-table')),0)
 const bounds=JSON.parse(readFileSync('src/generated/bookbarBounds.json','utf8'))
 for(const b of bounds){assert.ok(b.rect[0]>=7.6&&b.rect[1]<=15.06&&b.rect[2]>=-4.911&&b.rect[3]<=4.911,`${b.name} stays inside the plaster shell`)}
 for(const a of bounds.filter(b=>b.name.startsWith('Soft seat')))for(const b of bounds.filter(b=>b.name.startsWith('East cushion')))assert.equal(overlap(a.rect,b.rect),0,'sectional corner cushions meet without intersecting')
})
test('corridor table leaves a 1.9m gap beside the bench and a clear two-way landing',()=>{
 assert.ok(RAIN_TABLE.rect[0]-RAIN_BENCH.rect[1]>=1.89)
 for(let x=20.1;x<=26;x+=.12)for(const z of [-16.2,-15.6])assert.equal(walkHeight(x,z,0,world),0)
 assert.ok(underRainCorridor(RAIN_TABLE.x,RAIN_TABLE.z))
 assert.ok(findClickPath({x:20.1,z:-15.9,level:0},RAIN_REST,world))
 const [x,z,level]=ROOM_SPOTS.raincorridor;assert.equal(walkHeight(x,z,level,world),0);assert.equal(floorName(x,z,level),'지붕 있는 회랑')
 for(const s of QUIET_SOLIDS.filter(s=>s.id.startsWith('rain-post')))assert.equal(overlap(s.rect,RAIN_TABLE.rect),0)
})
test('extended rain paving does not duplicate building floors; upper sill remains a single surface',()=>{
 for(const end of [30,45,70])for(const f of groundRoomFloors(end))assert.equal(overlap(f.rect,RAIN_PAVING),0)
 const floors=[...GALLERY_FLOORS,...GREENHOUSE_FLOORS];for(let i=0;i<floors.length;i++)for(let j=i+1;j<floors.length;j++)assert.ok(overlap(floors[i].rect,floors[j].rect)<1e-8)
})
for(const character of ['ghost','fox','labrador'])test(`${character}: daybed support remains just above the quilt throughout recline and returns to floor`,()=>{
 let last=daybedHeight(0,character)
 for(let i=0;i<=360;i++){
  const a=i/360*Math.PI/2,h=daybedHeight(a,character),bottom=Math.min(...DAYBED_SUPPORT[character].map(([y,z])=>h+y*Math.cos(a)+z*Math.sin(a)))
  assert.ok(bottom>=DAYBED_QUILT_TOP+.014&&bottom<=DAYBED_QUILT_TOP+.016)
  assert.ok(Math.abs(h-last)<.015);last=h
 }
 const seat=SEATS.find(s=>s.id==='attic-daybed');let state=startSitting({...seat.entry,level:seat.level,yaw:0,character},seat,world),r
 for(let i=0;i<120;i++){r=advanceSeating(state,1/60,world);state=r.seating}
 assert.ok(Math.abs(r.pose.y-seat.level-daybedHeight(0,character))<1e-8)
 state.posture='lying';for(let i=0;i<180;i++){r=advanceSeating(state,1/60,world);state=r.seating}
 state=startStanding(state,world);for(let i=0;i<240&&state;i++){r=advanceSeating(state,1/60,world);state=r.seating}
 assert.equal(state,null);assert.equal(walkHeight(r.pose.x,r.pose.z,seat.level,world),seat.level)
})
