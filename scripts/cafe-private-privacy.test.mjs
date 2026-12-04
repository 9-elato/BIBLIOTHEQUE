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
await build({stdin:{contents:`import React from 'react';import Floor from './src/CafePrivateFloor.jsx';export {setPrivateSeat} from './src/privateRest.js';export function Room(){return <Floor Sign={()=>null} onOpen={()=>{}} time="evening" weather="rain"/>}`,loader:'jsx',resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent'})
const {Room,setPrivateSeat}=await import(pathToFileURL(file).href)
const opaqueHits=(scene,a,b)=>{
 const start=new Vector3(...a),dir=new Vector3(...b).sub(start),length=dir.length()
 return new Raycaster(start,dir.normalize(),0,length-.2).intersectObjects(scene.children,true).filter(h=>h.object.material?.opacity>=.5)
}

test('occupied rooms conceal their seated visitor from the corridor, landing and library',async()=>{
 const m=await mountBookcase(Room,{})
 try{
  let frame=0
  for(const r of PRIVATE_ROOMS){
   setPrivateSeat(r.id,true)
   for(let i=0;i<50;i++)m.advance(++frame/60)
   m.scene.updateMatrixWorld(true)
   const target=[r.x,9.0,r.z]
   const rug=new Box3().setFromObject(m.scene.getObjectByName('Private rug '+r.id))
   const index=PRIVATE_ROOMS.indexOf(r),left=[-30.5,-26.5,-22.5][index],right=[-26.5,-22.5,-16][index]
   assert.ok(rug.min.x>left+.08&&rug.max.x<right-.08&&rug.min.z>24.08&&rug.max.z<30.92,'rug fits between room walls')
   const lamp=new Box3().setFromObject(m.scene.getObjectByName('Private lamp '+r.id))
   assert.ok(Math.abs(lamp.min.y-7.83)<1e-5,'lamp base rests on the tabletop')
   for(let x=-31;x<-16.5;x+=.7)for(const z of [18.5,21,23.2])assert.ok(opaqueHits(m.scene,[x,8.9,z],target).length,`${r.id}: corridor ${x}/${z}`)
   for(const z of [16.4,17.2])assert.ok(opaqueHits(m.scene,[-33.2,8.9,z],target).length,`${r.id}: stair landing`)
   assert.ok(opaqueHits(m.scene,[-20,12.3,5],target).length,'library attic is screened')
   // All windows remain real openings, with unoccluded rays in the seated direction.
   const end=[r.x+Math.sin(r.turn)*8,9.0,r.z+Math.cos(r.turn)*8]
   assert.equal(opaqueHits(m.scene,target,end).length,0,`${r.id}: view is not a wall`)
   setPrivateSeat(null,false)
   for(let i=0;i<50;i++)m.advance(++frame/60)
   m.scene.updateMatrixWorld(true)
   assert.equal(opaqueHits(m.scene,[r.x,8.9,23.4],[r.x,8.9,25]).length,0,'exit reopens')
  }
 }finally{setPrivateSeat(null,false);await m.dispose()}
})

test('privacy curtains block passage only when closed and reopen before walking resumes',()=>{
 const world={end:45,gateReady:true,entranceOpen:true}
 try{
  for(const r of PRIVATE_ROOMS){
   const x=cafeX(r.x),z=cafeZ(r.doorZ+.16)
   privateCurtains.set(r.id,1);assert.equal(walkHeight(x,z,7.2,world),null)
   let amount=1
   for(let i=0;i<24;i++)amount=advancePrivateCurtain(amount,false,1/60)
   assert.equal(amount,0);privateCurtains.set(r.id,amount)
   assert.equal(walkHeight(x,z,7.2,world),7.2)
  }
 }finally{privateCurtains.clear()}
})

test('room viewing directions lead to the existing sea, southern grove and open meadow',()=>{
 const [sea,forest,field]=PRIVATE_ROOMS
 assert.equal(sea.view,'sea');assert.ok(Math.sin(sea.turn)<-.99)
 assert.equal(forest.view,'forest');assert.ok(Math.cos(forest.turn)>.99)
 assert.equal(field.view,'meadow')
 const distance=32,x=cafeX(field.x)+Math.sin(field.turn)*distance,z=cafeZ(field.z)+Math.cos(field.turn)*distance
 assert.ok(x>-5&&x<20&&z>cafeZ(31)&&z<cafeZ(60),'field sightline faces beyond the relocated cafe into the southern meadow')
})
