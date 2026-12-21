import {CHARACTER_PROFILES,isGhostFamily} from '../src/avatarCharacters.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {act} from 'react'
import {movementPose,stagePose} from '../src/arts/performance.js'
import {avatarHarness} from './avatar-motion-harness.mjs'
import {avatarHandNodes,avatarMouthPoint,createMouthProbe} from '../src/avatarHandPose.js'
import {cinemaStrawTip,CINEMA_SNACK_DURATION,cinemaSnackMotion,returnCinemaSnack,cinemaBodyRecline} from '../src/cinemaActions.js'

const characters=CHARACTER_PROFILES.map(({id})=>id)
const waltz=beat=>movementPose({kind:'dance',beat:.5,start:0},beat*500)

test('all eight actors put a cup down, read, release props for a waltz and resume',async t=>{
 const harness=await avatarHarness()
 try{for(const character of characters)await t.test(character,async()=>{
  const actor=await harness.mount(character,{}, {id:'novel',pages:240},{vessel:'mug',color:'#ba9767'})
  try{
   const cup=actor.scene.getObjectByName('Carried drink'),volume=actor.scene.getObjectByName('Carried book')
   const nodes=avatarHandNodes(actor.scene,character)
   const hand=actor.scene.getObjectByName('Ghost hand left')
   const grip=()=>new Vector3(.14,.14,0).applyMatrix4(cup.matrixWorld)
   const check=()=>{
    assertUpright(cup,'even a swaying actor keeps the cup upright')
    if(isGhostFamily(character))assert.ok(hand.getWorldPosition(new Vector3()).distanceTo(grip())<.005)
    else assert.ok(nearestVertex(nodes.left,grip())<.1)
   }
   for(const yaw of [0,.73,1.64]){
    actor.step({yaw},2)
    assert.ok(cup.visible&&!volume.visible)
    check()
   }
   const seat=(stage,elapsed)=>({amount:1,seatId:'glass-settee',bookbar:{stage,elapsed,cafe:true,hasDrink:true}})
   actor.step(seat('placing',.6),12)
   assert.ok(cup.visible&&!volume.visible)
   actor.step(seat('parked',0),40)
   assert.ok(volume.visible)
   actor.step(seat('lifting',.2),12)
   assert.equal(volume.visible,false)
   const foot=actor.scene.getObjectByName('LabradorLegL')||actor.scene.getObjectByName('Boot_L')
   const sample=beat=>{
    actor.step({arts:waltz(beat)},30)
    assert.equal(cup.visible,false)
    assert.equal(volume.visible,false)
    assert.ok(!actor.scene.getObjectByName('LabradorFootball')?.visible)
    return (foot||hand).getWorldPosition(new Vector3())
   }
   assert.ok(sample(2.5).distanceTo(sample(3.5))>.03,'opposite beats have distinct poses')
   actor.step({},40)
   assert.ok(cup.visible)
   check()
  }finally{await actor.dispose()}
 })}finally{await harness.dispose()}
})

test('waltz finishes at its starting mark without a jump or a held step',()=>{
 for(const beat of [0,24,24.24]){
  const p=waltz(beat)
  assert.ok(Math.hypot(p.x,p.z,p.step,p.roll,p.lean,Math.sin(p.turn))<1e-8)
  assert.ok(Math.cos(p.turn)>.9999)
 }
})

test('a waltz begun at the gramophone eases onto the floor and returns to the same heading',()=>{
 const guest={x:5.8,z:14.85,bodyYaw:-1.24}
 const song={x:1.5,z:19,kind:'dance',beat:.5,start:0}
 let previous
 for(let frame=0;frame<=720;frame++){
  const point=stagePose(song,frame*1000/60,guest)
  if(frame===0||frame===720){
   assert.ok(Math.hypot(point.x-guest.x,point.y,point.z-guest.z)<1e-8)
   assert.ok(Math.cos(point.turn-guest.bodyYaw)>.9999)
  }
  if(frame===360)assert.ok(Math.hypot(point.x-song.x,point.z-song.z)<.001)
  if(previous)assert.ok(Math.hypot(point.x-previous.x,point.z-previous.z)<.13)
  previous=point
 }
})
const up=new Vector3(0,1,0),probe=createMouthProbe(),inverse=new Matrix4()
function accessories(actor){return actor.scene.getObjectByName('Avatar accessories')}
function mouth(actor,character){
 const root=accessories(actor);root.updateWorldMatrix(true,true)
 return avatarMouthPoint(actor.scene,character,inverse.copy(root.matrixWorld).invert(),new Vector3(),probe).applyMatrix4(root.matrixWorld)
}
function geometrySnapshot(node){const result=[];node?.traverse(n=>{if(n.isMesh)result.push(Array.from(n.geometry.attributes.position.array))});return result}
function changed(node,baseline){const now=geometrySnapshot(node);return now.some((array,i)=>array.some((n,j)=>Math.abs(n-baseline[i][j])>1e-5))}
function nearestVertex(node,target){
 let minimum=Infinity;const point=new Vector3()
 node.updateWorldMatrix(true,true);node.traverse(n=>{if(!n.isMesh)return
  const p=n.geometry.attributes.position
  for(let i=0;i<p.count;i++)minimum=Math.min(minimum,point.fromBufferAttribute(p,i).applyMatrix4(n.matrixWorld).distanceTo(target))
 });return minimum
}
function assertUpright(node,message){assert.ok(new Vector3(0,1,0).transformDirection(node.matrixWorld).dot(up)>1-1e-8,message)}

test('production avatars use the requested hand, meet the mouth, and return smoothly',async t=>{
 const harness=await avatarHarness()
 try{for(const character of characters)await t.test(character,async()=>{
  const actor=await harness.mount(character,{amount:1,cinema:true})
  try{
   const nodes=avatarHandNodes(actor.scene,character),rest={left:geometrySnapshot(nodes.left),right:geometrySnapshot(nodes.right)}
   const root=accessories(actor)
   if(!isGhostFamily(character)){
    for(const side of ['left','right']){
     const p=nodes[side].getWorldPosition(new Vector3()).applyMatrix4(new Matrix4().copy(root.matrixWorld).invert())
     assert.ok(side==='left'?p.x>=0:p.x<=0,'left/right use the character viewpoint')
    }
   }
   for(const recline of [0,.42])for(const yaw of [0,.73,2.1])for(const kind of ['popcorn','cola']){
    const snack={kind,elapsed:kind==='cola'?1.8:1.3}
    actor.step({amount:1,cinema:true,recline:cinemaBodyRecline(recline,snack),yaw,snack})
    const active=kind==='popcorn'?'left':'right',inactive=active==='left'?'right':'left'
    const cup=actor.scene.getObjectByName('Cinema cola'),bucket=actor.scene.getObjectByName('Cinema popcorn bucket'),kernel=actor.scene.getObjectByName('Cinema popcorn kernel')
    assertUpright(cup,`${kind}: glass upright at recline ${recline}`)
    const bucketUp=new Vector3(0,1,0).transformDirection(bucket.matrixWorld).dot(up)
    assert.ok(bucketUp>.9&&bucketUp<.99,'bucket has a shallow supported tilt toward the paw, independent of body recline')
    const contact=kind==='cola'?new Vector3(...cinemaStrawTip(character)).applyMatrix4(cup.matrixWorld):kernel.getWorldPosition(new Vector3())
    assert.ok(contact.distanceTo(mouth(actor,character))<(kind==='cola'?1e-6:.06),'food/straw reaches the mouth')
    if(isGhostFamily(character)&&kind==='cola'){
     const sheet=actor.scene.getObjectByName('GHOST_OnePiece_Sheet'),positions=sheet.geometry.attributes.position
     const toCup=new Matrix4().copy(cup.matrixWorld).invert().multiply(sheet.matrixWorld),point=new Vector3()
     for(let i=0;i<positions.count;i++){
      point.fromBufferAttribute(positions,i).applyMatrix4(toCup)
      assert.equal(point.y>.02&&point.y<.38&&Math.hypot(point.x,point.z)<.095,false,'upright glass clears the reclining ghost sheet')
     }
    }
    const grip=kind==='cola'?new Vector3(-.12,.24,0).applyMatrix4(cup.matrixWorld):kernel.getWorldPosition(new Vector3())
    if(isGhostFamily(character)){
     const hand=actor.scene.getObjectByName('Ghost hand '+active)
     assert.equal(hand.visible,true);assert.equal(actor.scene.getObjectByName('Ghost hand '+inactive).visible,false)
     assert.ok(hand.getWorldPosition(new Vector3()).distanceTo(grip)<1e-6)
    }else{
     assert.ok(changed(nodes[active],rest[active]),`${kind} uses ${active} hand`)
     assert.equal(changed(nodes[inactive],rest[inactive]),false,'other hand stays relaxed')
     assert.ok(nearestVertex(nodes[active],grip)<.12,'the paw actually reaches the prop')
    }
   }
   // Drive the real frame callbacks through full snack cycles and interrupted
   // sips, including their release. A static endpoint check missed this before.
   for(const kind of ['popcorn','cola']){
    let previous=null
    for(let elapsed=0;elapsed<CINEMA_SNACK_DURATION[kind];elapsed+=1/60){
     const snack={kind,elapsed}
     actor.step({amount:1,cinema:true,recline:cinemaBodyRecline(.42,snack),snack},1)
     const cup=actor.scene.getObjectByName('Cinema cola'),p=cup.getWorldPosition(new Vector3())
     if(previous)assert.ok(p.distanceTo(previous)<.07,'cup path has no frame jumps')
     previous=p;assertUpright(cup,'glass stays upright during its path')
    }
   }
   const returning=returnCinemaSnack({kind:'cola',elapsed:1.8})
   for(let elapsed=0;elapsed<=.45;elapsed+=1/60){
    const snack={...returning,returnElapsed:elapsed}
    actor.step({amount:1,cinema:true,recline:.42,snack},1)
    if(elapsed<.30)assert.equal(cinemaSnackMotion(snack).reach,1,'hold the cup until parked')
   }
   actor.step({amount:1,cinema:true})
   if(isGhostFamily(character))for(const side of ['left','right'])assert.equal(actor.scene.getObjectByName('Ghost hand '+side).visible,false)
   else for(const side of ['left','right'])assert.equal(changed(nodes[side],rest[side]),false,'arm restores the original mesh')
  }finally{await actor.dispose()}
 })}finally{await harness.dispose()}
})

test('books leave faces visible and both hands follow the book through posture changes',async t=>{
 const harness=await avatarHarness()
 try{for(const character of characters)await t.test(character,async()=>{
  const actor=await harness.mount(character,{}, {id:'audit-book',title:'A book',pages:180,color:'#70816b'})
  try{
   for(const pose of [{amount:0},{amount:1},{amount:1,recline:.42},{amount:1,recline:Math.PI/2}]){
    actor.step(pose)
    const root=accessories(actor),book=actor.scene.getObjectByName('Carried book'),local=new Matrix4().copy(root.matrixWorld).invert()
    const lip=mouth(actor,character).applyMatrix4(local),top=new Vector3(0,.265,0).applyMatrix4(book.matrixWorld).applyMatrix4(local)
    assert.ok(top.y<lip.y-.04,'book stays below the face')
    const nodes=avatarHandNodes(actor.scene,character)
    for(const side of ['left','right']){
     const target=new Vector3(side==='left'?-.32:.32,-.05,.03).applyMatrix4(book.matrixWorld)
     if(isGhostFamily(character)){
      const hand=actor.scene.getObjectByName('Ghost hand '+side)
      assert.equal(hand.visible,true);assert.ok(hand.getWorldPosition(new Vector3()).distanceTo(target)<.002,'both ghost hands grip the book')
     }else assert.ok(nearestVertex(nodes[side],target)<.12,'both paws grip the book')
    }
   }
   actor.step({amount:1,cinema:true})
   assert.equal(actor.scene.getObjectByName('Carried book').visible,false,'cinema releases the carried book')
   actor.step({amount:0})
   assert.equal(actor.scene.getObjectByName('Carried book').visible,true,'book returns after the exclusive action')
   actor.moving.current=true
   for(let frame=0;frame<120;frame++){
    actor.step({amount:0},1)
    if(frame%10)continue
    const book=actor.scene.getObjectByName('Carried book'),nodes=avatarHandNodes(actor.scene,character)
    for(const side of ['left','right']){
     const target=new Vector3(side==='left'?-.32:.32,-.05,.03).applyMatrix4(book.matrixWorld)
     if(isGhostFamily(character))assert.ok(actor.scene.getObjectByName('Ghost hand '+side).getWorldPosition(new Vector3()).distanceTo(target)<.012,'walking ghost keeps both hands on the book')
     else assert.ok(nearestVertex(nodes[side],target)<.12,'walking paws keep hold of the book')
    }
   }
   const volume=actor.scene.getObjectByName('Carried book'),raised=volume.position.y
   await actor.render({volume:null})
   actor.step({},8)
   assert.ok(volume.visible&&volume.position.y<raised-.04&&volume.userData.fold>.25)
   await act(async()=>actor.step({},14))
   assert.equal(volume.visible,false)
  }finally{await actor.dispose()}
 })}finally{await harness.dispose()}
})

test('carried drinks rise, remain level during the return stroke and leave the hand only at the bottom',async t=>{
 const harness=await avatarHarness()
 try{for(const character of characters)await t.test(character,async()=>{
  const actor=await harness.mount(character)
  try{
   await act(async()=>actor.holdDrink({name:'tea',vessel:'mug',color:'#944a25'}))
   actor.step({},3)
   const cup=actor.scene.getObjectByName('Carried drink'),low=cup.position.y
   actor.step({},30)
   const high=cup.position.y
   assert.ok(high-low>.2)
   await act(async()=>actor.holdDrink(null))
   actor.step({},9)
   assert.ok(cup.visible&&cup.position.y<high-.09&&cup.position.y>low)
   const axis=new Vector3(0,1,0).transformDirection(cup.matrixWorld)
   assert.ok(axis.y>.999)
   await act(async()=>actor.step({},14))
   assert.equal(actor.scene.getObjectByName('Carried drink'),undefined)
  }finally{await actor.dispose()}
 })}finally{await harness.dispose()}
})
