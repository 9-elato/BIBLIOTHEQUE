import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog,available,closestExhibit,flowering} from '../src/conservatory/catalog.js'
import {FLOOR,LOFT,GARDEN_SPOTS,gateInBloom,gardenHeight} from '../src/conservatory/plan.js'
import {walkHeight,movePlayer,floorName} from '../src/navigation.js'
import {normalizeArts} from '../src/arts/collection.js'
import {foliage} from '../src/conservatory/foliage.js'
import {findClickPath} from '../src/clickNavigation.js'
import {interactionAt} from '../src/interactions.js'

const world={gateReady:true,entranceOpen:true,end:42,season:'spring',time:'night'}
const spots=Object.fromEntries(Object.entries(GARDEN_SPOTS).map(([id,[x,z,level]])=>[id,{x,z,level}]))
spots.old={x:0,z:-9.4,level:FLOOR}

// Replay the same movement increments and waypoint tolerance as WalkControl.
function travel(a,b){
 let p=spots[a]
 const path=findClickPath(p,spots[b],world)
 assert.ok(path?.length,a+' → '+b)
 for(const goal of path){
  for(let j=0;j<=600;j++){
   const distance=Math.hypot(goal.x-p.x,goal.z-p.z)
   if(distance<.08)break
   const step=Math.min(distance,.18),next=movePlayer(p,(goal.x-p.x)/distance*step,(goal.z-p.z)/distance*step,world)
   assert.ok(j<600&&Math.hypot(next.x-p.x,next.z-p.z)>=step*.5,'blocked en route to '+b)
   p=next
  }
 }
 const g=spots[b]
 assert.ok(Math.hypot(p.x-g.x,p.z-g.z,p.level-g.level)<.1,b)
}

test('both flanking arches, the two opposing gardens and both directions of the spiral can be walked',()=>{
 for(const x of [-4.4,-2.12,2.12,4.4]){
  for(let i=Math.abs(x)>4?10:0;i<=35;i++)assert.equal(walkHeight(x,-28-.1*i,FLOOR,world),FLOOR)
 }
 assert.equal(walkHeight(0,-30.1,FLOOR,world),null)
 for(const [a,b] of [['old','grandGlass'],['grandGlass','old'],['grandGlass','medusa'],['medusa','ancient'],['grandGlass','skyPlants'],['skyPlants','glassSpiral'],['skyPlants','seedVault']])travel(a,b)
})
test('all exhibits have a named public viewpoint, a usable interaction and a stable, private record',()=>{
 const ids=new Set()
 for(const item of catalog){
  const {id,at}=item
  assert.ok(item.zone,id)
  assert.equal(floorName(at.x,at.z,at.level),item.zone,id)
  assert.equal(walkHeight(at.x,at.z,at.level,world),at.level,id)
  assert.equal(closestExhibit(at,'night').id,id)
  assert.equal(interactionAt(at,{world}).station,id)
  ids.add(id)
 }
 assert.equal(ids.size,catalog.length)
 const d=normalizeArts({fieldBook:{'garden-rib':'2026-08-21',unknown:true},fieldNotes:{'garden-rib':'첫 발견',unknown:'no'},medusaVisits:3,vault:true})
 assert.deepEqual(d.fieldBook,{'garden-rib':'2026-08-21'})
 assert.deepEqual(d.fieldNotes,{'garden-rib':'첫 발견'})
 assert.equal(d.medusaVisits,3)
 assert.ok(d.vault)
 assert.deepEqual(normalizeArts({}).fieldBook,{})
})
test('day and moonlight foliage keep valid colors and geometry through every season and vine gate state',()=>{
 for(const season of ['spring','summer','autumn','winter'])for(const night of [false,true]){
  const g=foliage(season,night,night||season==='spring')
  try{
   const {position,color,flex}=g.attributes
   assert.ok(position.count>0)
   assert.equal(position.count,color.count)
   assert.equal(flex.count,position.count)
   assert.ok(color.array.every(Number.isFinite))
   assert.ok(position.array.every(Number.isFinite))
  }finally{g.dispose()}
 }
})
test('light, rain, proximity, music and a seasonal or moonlit entrance are independent',()=>{
 assert.ok(gateInBloom('night','winter')&&gateInBloom('morning','spring'))
 assert.ok(!gateInBloom('morning','autumn'))
 assert.equal(gardenHeight(-5.5,-46.4,LOFT,false),null)
 assert.equal(gardenHeight(-5.5,-46.4,LOFT,true),LOFT)
 assert.equal(gardenHeight(-5.5,-48,LOFT,true),null)
 for(const [key,condition] of [['mist',{weather:'rain'}],['pendulum',{near:true}],['chorus',{music:true}],['bellJar',{time:'night'}],['sun',{weather:'sunny',time:'morning'}]]){
  assert.ok(!flowering(key,{}))
  assert.ok(flowering(key,condition))
 }
 const lunar=catalog.find(x=>x.key==='lunar')
 assert.ok(!available(lunar,'noon')&&available(lunar,'night'))
 assert.equal(closestExhibit(lunar.at,'noon'),undefined)
})
test('retired rooms disappear from travel while previous field notes survive a save cycle',()=>{
 for(const name of ['herbarium','salonGlass','peculiar'])assert.ok(!Object.hasOwn(GARDEN_SPOTS,name))
 for(const id of ['garden-desk','garden-teaGlass']){
  assert.ok(!catalog.some(item=>item.id===id))
  const raw={fieldBook:{[id]:'2026-04-01',orphan:'2026-03-31'},fieldNotes:{[id]:'첫 꽃'}}
  const restored=normalizeArts(normalizeArts(raw))
  assert.deepEqual(restored.fieldBook,{[id]:'2026-04-01'})
  assert.equal(restored.fieldNotes[id],'첫 꽃')
 }
})
test('the grass corridor on the east side has no step or glass partition',()=>{
 for(let i=0;i<150;i++){
  const x=10.24+i*.098
  assert.equal(walkHeight(x,-40,FLOOR,world),FLOOR)
  assert.equal(floorName(x,-40,FLOOR),x<19?'파충류 정원':'선사시대 정원')
 }
})
