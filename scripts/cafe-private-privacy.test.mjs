import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {Box3,Raycaster,Vector3} from 'three'
import {mountBookcase} from './bookcase-harness.mjs'
import {PRIVATE_ROOMS,cafeX,cafeZ} from '../src/cafeExpansion.js'
import {privateCurtains,advancePrivateCurtain} from '../src/privateCurtain.js'
import {walkHeight} from '../src/navigation.js'
const dir=await mkdtemp(path.resolve('outputs/private-privacy-')),file=path.join(dir,'runtime.mjs')
after(()=>rm(dir,{recursive:true,force:true}))
await build({stdin:{contents:`import React from 'react';import Floor from './src/CafePrivateFloor.jsx';export {setPrivateSeat} from './src/privateRest.js';export function Room(){return <Floor Sign={()=>null} onOpen={()=>{}} time="evening" weather="rain"/>}`,loader:'jsx',resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent',plugins:[{name:'privacy-without-image-loading',setup(b){b.onLoad({filter:/[\\/](BookCover|CafeGoodsThumbnail)\.jsx$/},({path})=>({contents:path.includes('BookCover')?'export function BookCoverMesh(){return null};export function SpineTitle(){return null}':'export default function Thumbnail(){return null}',loader:'jsx'}))}}]})
const {Room,setPrivateSeat}=await import(pathToFileURL(file).href)
const opaqueHits=(scene,a,b)=>{
 const start=new Vector3(...a),dir=new Vector3(...b).sub(start),length=dir.length()
 return new Raycaster(start,dir.normalize(),0,length-.2).intersectObjects(scene.children,true).filter(h=>h.object.material?.opacity>=.5)
}

test('occupied rooms conceal their seated visitor from the corridor, landing and library',async()=>{
 const m=await mountBookcase(Room,{}, {context:{beginPath(){},moveTo(){},lineTo(){},stroke(){},bezierCurveTo(){},ellipse(){},fill(){}}})
 try{
  let frame=0
  for(const r of PRIVATE_ROOMS){
   setPrivateSeat(r.id,true)
   for(let i=0;i<50;i++)m.advance(++frame/60)
   m.scene.updateMatrixWorld(true)
   const target=[r.x,9.0,r.z]
   const rug=new Box3().setFromObject(m.scene.getObjectByName('Private rug '+r.id))
   const [left,right,north,south]=r.bounds
   assert.ok(rug.min.x>left+.08&&rug.max.x<right-.08&&rug.min.z>north+.08&&rug.max.z<south-.08,'rug fits between room walls')
   const lamp=new Box3().setFromObject(m.scene.getObjectByName('Private lamp '+r.id))
   assert.ok(Math.abs(lamp.min.y-7.83)<1e-5,'lamp base rests on the tabletop')
   for(const x of [-37,-36,-35])for(const z of [r.doorZ-2,r.doorZ,r.doorZ+2])assert.ok(opaqueHits(m.scene,[x,8.9,z],target).length,`${r.id}: corridor ${x}/${z}`)
   for(const z of [16.4,17.2])assert.ok(opaqueHits(m.scene,[-33.2,8.9,z],target).length,`${r.id}: stair landing`)
   assert.ok(opaqueHits(m.scene,[-20,12.3,5],target).length,'library attic is screened')
   // All windows remain real openings, with unoccluded rays in the seated direction.
   const end=[r.x+Math.sin(r.turn)*8,9.0,r.z+Math.cos(r.turn)*8]
   assert.equal(opaqueHits(m.scene,target,end).length,0,`${r.id}: view is not a wall`)
   setPrivateSeat(null,false)
   for(let i=0;i<50;i++)m.advance(++frame/60)
   m.scene.updateMatrixWorld(true)
   assert.equal(opaqueHits(m.scene,[r.doorX+.7,8.9,r.doorZ],[r.doorX-.7,8.9,r.doorZ]).length,0,'exit reopens')
  }
 }finally{setPrivateSeat(null,false);await m.dispose()}
})

test('privacy curtains block passage only when closed and reopen before walking resumes',()=>{
 const world={end:45,gateReady:true,entranceOpen:true}
 try{
  for(const r of PRIVATE_ROOMS){
   const x=cafeX(r.doorX-.16),z=cafeZ(r.doorZ)
   privateCurtains.set(r.id,1);assert.equal(walkHeight(x,z,7.2,world),null)
   let amount=1
   for(let i=0;i<24;i++)amount=advancePrivateCurtain(amount,false,1/60)
   assert.equal(amount,0);privateCurtains.set(r.id,amount)
   assert.equal(walkHeight(x,z,7.2,world),7.2)
  }
 }finally{privateCurtains.clear()}
})

test('all private rooms face the protected western forest, meadow and sea rather than the alley',()=>{
 assert.deepEqual(PRIVATE_ROOMS.map(r=>r.view),['sea','forest','meadow'])
 for(const r of PRIVATE_ROOMS){
  assert.ok(Math.sin(r.turn)<-.99)
  const x=cafeX(r.x)+Math.sin(r.turn)*32
  assert.ok(x<cafeX(-48),'view points beyond the western windows, away from every alley building')
 }
})
