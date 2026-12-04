import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm,readFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {Box3,Raycaster,Vector3,Texture} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mountBookcase,clickables} from './bookcase-harness.mjs'
import {makeStacks} from '../src/layout.js'
import {TABLES} from '../src/placements.js'
const dir=await mkdtemp(path.resolve('outputs/study-hall-geometry-')),file=path.join(dir,'runtime.mjs')
const prevWindow=globalThis.window,prevStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
const bytes=await readFile('public/models/stacks_seating.glb')
globalThis.__studyStacksModel=(await new GLTFLoader().register(()=>({name:'test-texture',loadTexture:()=>Promise.resolve(new Texture())})).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene
after(()=>{delete globalThis.__studyStacksModel})
globalThis.window=new EventTarget()
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null,setItem(){}}})
after(async()=>{globalThis.window=prevWindow;if(prevStorage)Object.defineProperty(globalThis,'localStorage',prevStorage);else delete globalThis.localStorage;await rm(dir,{recursive:true,force:true})})
await build({stdin:{contents:`import React from 'react';import GroundFloor from './src/GroundFloor.jsx';import StudyRoom from './src/StudyRoom.jsx';import SecretDetails from './src/SecretDetails.jsx';import MainRoomDetails from './src/MainRoomDetails.jsx';import LibraryDetails from './src/LibraryDetails.jsx';
 import PlacedBooks from './src/PlacedBooks.jsx';export {PlacedBooks};export function BooksOnTable(props){return <group><LibraryDetails/><PlacedBooks {...props}/></group>}export {setInteractionWorld} from './src/interactionReach.js';
 export function Rooms({layout}){return <group><GroundFloor layout={layout} open time="evening" weather="rain" onReady={()=>{}}/><StudyRoom open door={{open:true,amount:1}} time="evening" weather="rain" onNotes={()=>{}} onMusic={()=>{}}/><SecretDetails open time="evening"/><MainRoomDetails layout={layout} time="evening" zone="central"/><LibraryDetails/></group>}
 `,resolveDir:process.cwd(),loader:'jsx'},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent',define:{'import.meta.env.BASE_URL':'"/"'},plugins:[{name:'headless-lettering',setup(b){b.onLoad({filter:/[\\/]useLibraryModel\.[jt]sx?$/},()=>({contents:'export function useLibraryModel(url){if(!url.endsWith("stacks_seating.glb"))throw Error("Unexpected model: "+url);return {scene:globalThis.__studyStacksModel}}',loader:'js'}));b.onResolve({filter:/^@react-three\/drei$/},()=>({path:'drei',namespace:'test'}));b.onLoad({filter:/.*/,namespace:'test'},()=>({contents:'export const Text=()=>null;export const useGLTF=()=>{throw Error("Unexpected model load")};',loader:'js'}))}}]})
const {Rooms,PlacedBooks,BooksOnTable,setInteractionWorld}=await import(pathToFileURL(file).href)
const context=Object.fromEntries(['beginPath','moveTo','lineTo','stroke','save','translate','rotate','restore','ellipse','fill','arc','bezierCurveTo','quadraticCurveTo','putImageData'].map(k=>[k,()=>{}]))
context.createLinearGradient=()=>({addColorStop(){}})
context.createImageData=(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
const hits=(scene,p,d,far)=>new Raycaster(new Vector3(...p),new Vector3(...d),0,far).intersectObjects(scene.children,true)

test('production hall and study: completed jambs, clear secret passage, supported light and non-overlapping exit finish',async()=>{
 const m=await mountBookcase(Rooms,{layout:makeStacks([])},{context})
 try{
  for(let i=1;i<=90;i++)m.advance(i/60)
  m.scene.updateMatrixWorld(true)
  for(const side of [-1,1])assert.ok(hits(m.scene,[side*2.4,.7,6.5],[0,0,1],1).length,'south jamb gap')
  for(const y of [.4,1,1.8])assert.equal(hits(m.scene,[0,y,-12.6],[0,0,-1],8).length,0,'open secret route')
  assert.ok(hits(m.scene,[0,7.54,-24.7],[0,1,0],.04).length,'study suspension cap attaches to ceiling')
  assert.equal(hits(m.scene,[6.9,.2,-21.3],[0,-1,0],.3).length,0,'study floor/finish leaves exit patch to outdoor sill')
  assert.equal(hits(m.scene,[0,8.6,0],[1,0,0],1.3).length,0,'legacy second chandelier removed')
 }finally{await m.dispose()}
})

test('placed books of every thickness sit on the table and can only be retrieved within reach',async()=>{
 for(const table of TABLES.filter(t=>!t.stackColumns))for(const pages of [1,300,2000]){
  let picked=0
  const m=await mountBookcase(table.id==='central'?BooksOnTable:PlacedBooks,{books:[{id:'b',pages,title:'test'}],placements:{b:{kind:'table',tableId:table.id,slot:0}},onPick:()=>picked++},{context})
  try{
   const target=clickables(m.scene)[0],bounds=new Box3().setFromObject(target)
   assert.ok(Math.abs(bounds.min.y-table.y)<1e-5,`book/table contact ${table.id}/${pages}`)
   const point=bounds.getCenter(new Vector3()),event={point,eventObject:target,object:target.children[0],stopPropagation(){}}
   setInteractionWorld({x:point.x+20,z:point.z,level:0},m.scene);target.__r3f.handlers.onClick(event);assert.equal(picked,0)
   setInteractionWorld({x:point.x-1.4,z:point.z,level:0},m.scene);target.__r3f.handlers.onClick(event);assert.equal(picked,1)
  }finally{await m.dispose()}
 }
})
