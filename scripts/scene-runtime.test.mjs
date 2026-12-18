import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {readFile,mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {mountBookcase} from './bookcase-harness.mjs'

const dir=await mkdtemp(path.resolve('outputs/scene-runtime-')),file=path.join(dir,'scene.mjs')
after(async()=>{assert.equal(path.dirname(dir),path.resolve('outputs'));await rm(dir,{recursive:true,force:true,maxRetries:5,retryDelay:100})})
await build({stdin:{contents:"export {WalkControl} from './src/ArchiveScene.jsx';export {default as StacksFinishes} from './src/StacksFinishes.jsx';export {makeStacks,ROOM_SPOTS} from './src/layout.js';export {SEATS} from './src/seating.js'",resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',resolveExtensions:['.js','.jsx','.json'],logLevel:'silent',define:{'import.meta.env.BASE_URL':'"/"'},plugins:[{name:'isolate-scene-control',setup(b){
 b.onLoad({filter:/[\\/]ArchiveScene\.jsx$/},async({path:file})=>({contents:(await readFile(file,'utf8'))+'\nexport {WalkControl}',loader:'jsx',resolveDir:path.resolve('src')}))
 // Keep the production controller and frame callbacks; omit avatar asset loading.
 b.onLoad({filter:/[\\/](AvatarModels|CinemaKit|LoungeBlanket)\.jsx$/},()=>({contents:'export default function Asset(){return null}',loader:'jsx'}))
 b.onLoad({filter:/[\\/]LibraryTransport\.jsx$/},()=>({contents:'export const RidingTransport=()=>null;export const TransportStation=()=>null;',loader:'jsx'}))
}}]})
const {WalkControl,StacksFinishes,makeStacks,ROOM_SPOTS,SEATS}=await import(pathToFileURL(file).href)

test('first scene frame, floor travel, sitting and standing keep a valid player state',async()=>{
 const oldWindow=globalThis.window,oldStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 globalThis.window=new EventTarget()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null}})
 const playerPosition={current:{}},reports={zones:[],seats:[]},door=()=>({open:true,amount:1})
 const props={playerPosition,layout:makeStacks([]),ladders:[],books:[],mode:'third',joy:{x:0,y:0},character:'ghost',gateReady:true,entranceOpen:true,entranceDoor:door(),verandaDoor:door(),studyDoor:door(),glassDoor:door(),cafeDoor:door(),gardenDoor:door(),onCloseSecret(){},onExperience(){},onZone:z=>reports.zones.push(z),onSeatStatus:s=>reports.seats.push(s)}
 let mounted,time=0
 const tick=(frames=1)=>{for(let i=0;i<frames;i++)mounted.advance(time+=1/60)}
 try{
  // With no teleport effect resetting the initial state, this is the startup frame.
  mounted=await mountBookcase(WalkControl,props)
  assert.doesNotThrow(()=>tick(2))
  assert.equal(reports.zones.at(-1),'저택 정원')
  for(const room of ['basement','spa-dry','spa-steam','spa-clay','reading','grandGlass','skyPlants','medusa','ancient','attic','estate']){
   await mounted.render({...props,teleport:{room}});tick(2)
   assert.deepEqual(playerPosition.current,{x:ROOM_SPOTS[room][0],z:ROOM_SPOTS[room][1],level:ROOM_SPOTS[room][2]})
  }
  const seat=SEATS.find(s=>s.id==='basement-sofa-east')
  ROOM_SPOTS['runtime-seat-test']=[seat.entry.x,seat.entry.z,seat.level,0]
  await mounted.render({...props,teleport:{room:'runtime-seat-test'}});tick(2)
  window.dispatchEvent(new Event('library-interact'));tick(120)
  assert.match(reports.seats.at(-1),/지하 숲 전망 소파.*휴식 중/)
  window.dispatchEvent(new Event('library-interact'));tick(120)
  assert.equal(reports.seats.at(-1),'')
  assert.ok(Math.hypot(playerPosition.current.x-seat.entry.x,playerPosition.current.z-seat.entry.z)<.01)
 }finally{
  if(mounted)await mounted.dispose()
  delete ROOM_SPOTS['runtime-seat-test'];globalThis.window=oldWindow
  if(oldStorage)Object.defineProperty(globalThis,'localStorage',oldStorage);else delete globalThis.localStorage
 }
})

test('shelf trim remains stable when genres reuse local bookcase numbers',async()=>{
 const errors=[],original=console.error
 console.error=(...args)=>errors.push(args.map(String).join(' '))
 let mounted
 try{
  const layout=makeStacks([])
  mounted=await mountBookcase(StacksFinishes,{layout})
  await mounted.render({layout:makeStacks(Array.from({length:120},(_,i)=>({id:String(i),category:'소설'})))})
  assert.deepEqual(errors.filter(e=>/same key|unique.*key/i.test(e)),[])
 }finally{if(mounted)await mounted.dispose();console.error=original}
})
