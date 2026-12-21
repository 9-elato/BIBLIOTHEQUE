import test from 'node:test'
import assert from 'node:assert/strict'
import {byId,STOPS,TRAINS,WORLDS,BETWEEN_SPOTS,BETWEEN_SEATS,present,exitAt,fullBouquet,twinSea,worldAt} from '../src/between/plan.js'
import {KEY,cross,writeJournal,loadJournal,observe,journal,normalizeJournal,finds,shelfEcho} from '../src/between/journal.js'
import {openVault,recordSnapshot,RECORD_KEYS} from '../src/recordStorage.js'
import {floors} from '../src/worldMapLayout.js'
import {ROOM_SPOTS,makeStacks} from '../src/layout.js'
import {walkHeight,floorName} from '../src/navigation.js'
import {findClickPath} from '../src/clickNavigation.js'
import {interactionAt} from '../src/interactions.js'
import {SEATS,prepareNearbySitting} from '../src/seating.js'

globalThis.window=new EventTarget()
const world={end:makeStacks([]).end,gateReady:true,entranceOpen:true,time:'morning',weather:'sunny'}
const interaction=p=>interactionAt(p,{gateReady:true,entranceOpen:true,world},true)
const start=k=>{const [x,z,level]=ROOM_SPOTS[k];return {x,z,level}}
const fresh=()=>{openVault('ground-test',{});loadJournal()}
const mapIds=()=>floors(world.end,{},journal())[0].rooms.map(r=>r.id)
test('doors follow time, weather and local observations, never chance',()=>{
 fresh()
 assert.equal(present(byId.handle,world,{}),false)
 assert.equal(present(byId.handle,{time:'evening'},{}),true)
 assert.equal(present(byId.rainDoor,{weather:'snow'},{}),false)
 assert.equal(present(byId.rainDoor,{weather:'rain'},{}),true)
 assert.equal(present(byId.north,world,{}),true)
 assert.equal(present(byId.tiny,world,{}),false)
 assert.equal(present(byId.tiny,world,{drawer:'today'}),true)
 assert.equal(present(byId.crack,world,{}),false)
 assert.equal(present(byId.crack,world,{spine:'today'}),true)
 assert.equal(present(byId.summit,{time:'evening'},{}),true)
 assert.equal(twinSea({time:'morning',weather:'fog'}),true)
 assert.equal(twinSea(world),false)
 assert.equal(new Set(['morning','noon','evening','night'].map(exitAt)).size,4)
 assert.notEqual(interaction(byId.rainDoor)?.station,'rainDoor')
})
test('only discovered rooms and paths appear on the floor plan, with a safe way back',()=>{
 fresh()
 for(const k of ['shelter','lane','court','path',...Object.keys(WORLDS)])assert.ok(!mapIds().includes(k),k)
 const route=[],go=k=>route.push(k)
 cross('timetable',world,go,'unread');cross('handle',world,go)
 assert.deepEqual(route,[])
 observe('shelter','arrow')
 assert.ok(mapIds().includes('shelter')&&mapIds().includes('path'))
 assert.ok(!mapIds().includes('court'))
 for(const [,room] of TRAINS){
  cross('timetable',world,go,room);assert.equal(route.at(-1),room)
  assert.ok(mapIds().includes(room));cross('leave-'+room,world,go);assert.equal(route.at(-1),'shelter')
 }
 assert.ok(!journal().found.crack&&!journal().found.tiny)
 cross('north',world,go);cross('see-passage',world,go)
 assert.equal(route.at(-1),'yesterday')
 loadJournal()
 cross('leave-yesterday',world,go);assert.equal(route.at(-1),'passage')
 cross('leave-passage',world,go);assert.equal(route.at(-1),'corridor')
 assert.equal(present(byId.north,{time:'evening'},journal().found),true)
 assert.equal(present(byId.handle,world,journal().found),false)
 observe('lane','court','briar','violet')
 assert.equal(fullBouquet(journal().found),false)
 observe('snowdrop');assert.ok(present(byId.hourflower,world,journal().found))
 cross('roseDoor',world,go);cross('leave-yesterday',world,go);assert.equal(route.at(-1),'court')
 cross('brick',world,go);assert.equal(route.at(-1),'letters')
 for(const key of [...Object.keys(WORLDS),'shelter','lane','court','path'])assert.ok(mapIds().includes(key))
 const plan=floors(world.end,{},journal())[0]
 for(const r of plan.rooms.filter(r=>r.discovered)){
  assert.ok(r.space[3]<plan.bounds[3]&&r.space[0]>0&&r.space[1]<plan.bounds[1])
  assert.ok(ROOM_SPOTS[r.id])
 }
})
test('all first-floor interaction targets support point-and-click and the physical interaction button',()=>{
 fresh();observe(...Object.keys(finds))
 const from={bell:'estate',glass:'vestibule',folio:'main',spine:'stacks',sea:'veranda',scallop:'beach',bottle:'beach',skim:'beach',drawer:'secret',notes:'secret',tea:'secret',arrow:'station',timetable:'station',brick:'station'}
 for(const p of STOPS){
  const origin=start(p.shore?'beach':p.room||from[p.id]||p.back||'court')
  assert.equal(walkHeight(p.x,p.z,p.level,world),p.level,p.id)
  assert.equal(interaction(p)?.station,p.id,p.id)
  const route=findClickPath(origin,p,world)
  assert.equal(route?.at(-1).id,p.id,p.id)
 }
 for(const [a,b] of [['station','shelter'],['shelter','lane'],['station','path'],['path','court'],['eastmeadow','oak'],['meadow','hilltop']]){
  assert.ok(findClickPath(start(a),start(b),world),a+' to '+b)
 }
})
test('landings, reading seats and thresholds remain supported on both sides',()=>{
 for(const [k,[x,z,y]] of Object.entries(BETWEEN_SPOTS)){
  assert.equal(walkHeight(x,z,y,world),y,k)
  if(WORLDS[k]){
   assert.equal(floorName(x,z,y),WORLDS[k].name)
   assert.equal(worldAt(x,z),WORLDS[k])
   assert.equal(walkHeight(x+WORLDS[k].w,z,0,world),null)
  }
 }
 for(const [id] of BETWEEN_SEATS){
  const s=SEATS.find(v=>v.id===id),p={...s.entry,level:s.level,yaw:0}
  assert.equal(prepareNearbySitting(p,world)?.seat.id,id,id)
  assert.equal(interaction(p).seat?.id,id,id)
 }
})
test('journal preserves book references, garden finds and settings in the correct account',()=>{
 fresh()
 const books=[{id:'1',status:'완독'},{id:'2',status:'읽고 싶음'}]
 assert.equal(shelfEcho(books),books[1])
 const date='2026-12-15'
 observe('violet')
 assert.ok(writeJournal({stand:2,vase:1,tea:2,cup:2,pot:1,flower:1,notes:[{id:'test',date,kind:4,book:'2',link:'violet',text:'겨울 여행'}],cups:[{id:'tea',date,tea:2,flower:1,pot:1,cup:2,scent:'비 온 뒤'}]}))
 const saved=recordSnapshot(),before=journal()
 assert.ok(RECORD_KEYS.includes(KEY))
 fresh();assert.equal(journal().notes.length,0);assert.deepEqual(journal().found,{})
 openVault('ground-test',saved);loadJournal();assert.deepEqual(journal(),before)
 assert.equal(journal().notes[0].book,books[1].id)
 assert.equal(journal().cups[0].scent,'비 온 뒤')
 assert.ok(writeJournal({notes:[]}));loadJournal();assert.equal(journal().notes.length,0)
 assert.equal(writeJournal({vase:2},{setItem(){throw Error('quota')}}),false)
 assert.ok(journal().error);assert.equal(journal().vase,1)
 const unknown=normalizeJournal({found:{imagined:'now'},back:{passage:'secret'},notes:[null],cup:99})
 assert.deepEqual(unknown,normalizeJournal())
})
