import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {prepareFoxAvatar,animateFoxAvatar,disposeFoxAvatar} from '../src/foxAvatarMotion.js'
import {CHARACTER_CHOICES,savedCharacter} from '../src/avatarCharacters.js'
import {stampVisit,normalizeMembership,mergeMembershipStamps} from '../src/cafeMembership.js'
import {DAYBED_SUPPORT,daybedHeight,DAYBED_QUILT_TOP} from '../src/daybedContact.js'
import {bathAccessory} from '../src/avatarActionState.js'

async function load(character){
 const b=readFileSync(`public/models/${character}_librarian.glb`)
 return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene
}

test('rabbit has padded ears, fuller cheeks and torso, a smaller tail and no inherited fox spectacles',async()=>{
 const fox=prepareFoxAvatar(await load('fox')),rabbit=prepareFoxAvatar(await load('rabbit'),'rabbit')
 try{
  assert.ok(Math.abs(fox.scale-rabbit.scale)<1e-8)
  fox.copy.updateMatrixWorld(true);rabbit.copy.updateMatrixWorld(true)
  for(const name of ['Boot_L','Boot_R','Relaxed_forepaw_L','Relaxed_forepaw_R']){
   const a=new Box3().setFromObject(fox.copy.getObjectByName(name)),b=new Box3().setFromObject(rabbit.copy.getObjectByName(name))
   assert.ok(Math.abs(a.getCenter(new Vector3()).y-b.getCenter(new Vector3()).y)<.025,name+' retains interaction height')
  }
  const body=new Box3().setFromObject(rabbit.copy.getObjectByName('Pear_body')).getSize(new Vector3())
  const foxBody=new Box3().setFromObject(fox.copy.getObjectByName('Pear_body')).getSize(new Vector3())
  assert.ok(body.x>foxBody.x*1.18);assert.ok(body.z>foxBody.z*1.25)
  const face=new Box3().setFromObject(rabbit.copy.getObjectByName('Head_•_cream_cheek_mask')).getSize(new Vector3())
  assert.ok(face.x>1.03,'round cheek silhouette')
  const ears=['L','R'].map(side=>rabbit.copy.getObjectByName('Sculpted_ear_'+side))
  for(let i=0;i<ears.length;i++){
   const ear=ears[i],size=new Box3().setFromObject(ear).getSize(new Vector3())
   assert.ok(size.y>size.x*1.8);assert.ok(size.z>.20,'padded ear depth');assert.ok(ear.getObjectByName('Rabbit_inner_ear_'+['L','R'][i]))
   assert.ok(ear.position.y>2.9,'ear pivot is at the head, not the feet')
  }
  const tail=new Box3().setFromObject(rabbit.copy.getObjectByName('Rabbit_tail')).getSize(new Vector3())
  assert.ok(tail.y<.32&&tail.x<.32)
  assert.equal(rabbit.copy.getObjectByName('Cube'),undefined)
  assert.equal(rabbit.copy.getObjectByName('Plume_•_ivory_dipped_brush'),undefined)
  rabbit.copy.traverse(node=>assert.ok(!/^(Bridge|Spectacle_rim_|Temple_)/.test(node.name),'no spectacle geometry'))
  let triangles=0
  rabbit.copy.traverse(node=>{
   if(!node.isMesh)return
   triangles+=(node.geometry.index?.count||node.geometry.attributes.position.count)/3
   assert.equal(Boolean(node.userData.rabbitFur),false,'individual bright fibre blades are removed')
  })
  assert.ok(triangles<50000,'removing fibre geometry keeps the character lightweight')
 }finally{disposeFoxAvatar(fox);disposeFoxAvatar(rabbit)}
})

test('slim opaque black sunglasses reveal the upper eyes and come off for bathing',async()=>{
 const source=await load('rabbit'),model=prepareFoxAvatar(source,'rabbit')
 try{
  model.copy.updateMatrixWorld(true)
  const eyewear=[];model.copy.traverse(node=>{if(node.userData.rabbitEyewear)eyewear.push(node)})
  assert.equal(eyewear.length,7,'two frames, lenses and temples plus a bridge')
  assert.ok(eyewear.every(node=>bathAccessory(node,'rabbit')))
  for(const side of ['L','R']){
   const lens=model.copy.getObjectByName('Rabbit_sunglasses_lens_'+side),eye=model.copy.getObjectByName('Eye_'+side)
   assert.equal(lens.material.transparent,false)
   assert.equal(lens.material.opacity,1,'the eyes show above the opaque lenses')
   assert.ok(Math.max(...lens.material.color.toArray())<.005,'black lens')
   assert.equal(lens.material.depthWrite,true)
   assert.equal(lens.castShadow,false)
   const cover=new Box3().setFromObject(lens),eyes=new Box3().setFromObject(eye),center=eyes.getCenter(new Vector3())
   assert.ok(cover.min.x<center.x&&cover.max.x>center.x&&cover.min.y<center.y&&cover.max.y>center.y)
   const lensSize=cover.getSize(new Vector3()),eyeSize=eyes.getSize(new Vector3())
   assert.ok(lensSize.y<lensSize.x*.35,'narrow horizontal sunglasses')
   const exposed=(eyes.max.y-cover.max.y)/eyeSize.y
   assert.ok(exposed>.15&&exposed<.4,'a small part of the upper eye peeks above the frame')
   assert.ok(cover.min.z>eyes.max.z,'lenses sit ahead of the eyes without intersecting them')
   assert.equal(bathAccessory(eye,'rabbit'),false)
  }
 }finally{disposeFoxAvatar(model)}
})

test('rabbit animation and clone disposal leave the cached model reusable',async()=>{
 const source=await load('rabbit'),before=source.toJSON(),model=prepareFoxAvatar(source,'rabbit')
 const ear=model.copy.getObjectByName('Sculpted_ear_L'),eye=model.copy.getObjectByName('Eye_L'),foot=model.copy.getObjectByName('Boot_L')
 const restEar=ear.rotation.z,restEye=eye.scale.y,restFoot=foot.position.clone()
 for(let i=0;i<90;i++)animateFoxAvatar(model,i/60,1/60,true,{})
 assert.notEqual(ear.rotation.z,restEar);assert.ok(foot.position.distanceTo(restFoot)>.01)
 for(let i=0;i<180;i++)animateFoxAvatar(model,2,1/60,false,{amount:1,privateRelax:1})
 assert.ok(Math.abs(model.copy.scale.y/model.scale-.82)<1e-6);assert.ok(eye.scale.y<restEye*.2)
 for(let i=0;i<240;i++)animateFoxAvatar(model,0,1/60,false,{})
 assert.ok(Math.abs(model.copy.scale.y/model.scale-1)<1e-6);assert.ok(foot.position.distanceTo(restFoot)<1e-6)
 let disposed=0;source.traverse(o=>{if(o.isMesh)o.geometry.addEventListener('dispose',()=>disposed++)})
 disposeFoxAvatar(model);assert.equal(disposed,0);assert.deepEqual(source.toJSON(),before)
 const again=prepareFoxAvatar(source,'rabbit');assert.equal(again.copy.getObjectByName('Eye_L').scale.y,restEye);disposeFoxAvatar(again)
})

test('Ore keeps a matte white coat and a small stoic mouth',async()=>{
 const model=prepareFoxAvatar(await load('rabbit'),'rabbit')
 try{
  let whiteParts=0
  model.copy.traverse(node=>{
   if(!node.isMesh||!(node.userData.rabbitWhiteCoat??node.parent?.userData.rabbitWhiteCoat))return
   whiteParts++
   assert.ok(node.material.isMeshPhysicalMaterial,'soft diffuse shading preserves the rounded body')
   assert.deepEqual(node.material.color.toArray(),[1,1,1])
   assert.deepEqual(node.material.emissive.toArray(),[0,0,0],'the coat must not glow')
   assert.ok(node.material.roughness>=.96,'matte coat')
   assert.equal(node.material.metalness,0)
   assert.ok(node.material.sheen<=.1&&node.material.specularIntensity<=.1,'no sharp fabric sparkle')
   assert.equal(node.material.vertexColors,false)
   assert.equal(node.material.map,null)
  })
  assert.ok(whiteParts>=9,'white coat covers the face, body, ears, paws and tail')
  assert.equal(model.copy.getObjectByName('CHARACTER_ROOT').userData.expression,'quiet, stoic; small level mouth')
  const mouth=model.copy.getObjectByName('Mouth_•_small_smile'),points=mouth.geometry.attributes.position
  let center=0,corners=0,nCenter=0,nCorners=0
  for(let i=0;i<points.count;i++){
   const x=Math.abs(points.getX(i))
   if(x<.025){center+=points.getY(i);nCenter++}
   if(x>.085){corners+=points.getY(i);nCorners++}
  }
  assert.ok(nCenter&&nCorners)
  assert.ok(Math.abs(corners/nCorners-center/nCenter)<.014,'quiet almost level mouth, without a pronounced pout')
 }finally{disposeFoxAvatar(model)}
})

test('rabbit selection and dated membership stamps survive reload and merge',()=>{
 assert.ok(CHARACTER_CHOICES.some(([id,label])=>id==='rabbit'&&label==='오레'))
 assert.equal(savedCharacter('rabbit'),'rabbit');assert.equal(savedCharacter('unknown'),'ghost')
 const record=stampVisit({visits:[]},new Date('2026-12-04T01:00:00Z'),'rabbit')
 const loaded=normalizeMembership(JSON.parse(JSON.stringify(record)))
 assert.equal(loaded.stamps['2026-12-04'].character,'rabbit')
 assert.deepEqual(mergeMembershipStamps(record,loaded),record.stamps)
})

test('rabbit has measured daybed support throughout recline',()=>{
 assert.ok(DAYBED_SUPPORT.rabbit?.length>10)
 for(let i=0;i<=90;i++){
  const angle=i*Math.PI/180,height=daybedHeight(angle,'rabbit')
  const lowest=Math.min(...DAYBED_SUPPORT.rabbit.map(([y,z])=>y*Math.cos(angle)+z*Math.sin(angle)))+height
  assert.ok(Math.abs(lowest-(DAYBED_QUILT_TOP+.015))<1e-8)
 }
})
