import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Vector3,Texture} from 'three'
import {prepareLabrador,animateLabrador,disposeLabrador,FOX_MATCH} from '../src/labradorMotion.js'
const data=readFileSync(new URL('../public/models/labrador_arsenal.glb',import.meta.url))
// Node validates geometry/animation; embedded image headers are checked separately below.
const loader=new GLTFLoader().register(()=>({name:'node-test-texture',loadTexture:()=>Promise.resolve(new Texture())}))
const gltf=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')

test('Rado has recessed puppy eyes at the measured companion scale',()=>{
 const model=prepareLabrador(gltf.scene)
 const size=new Box3().setFromObject(model.copy,true).getSize(new Vector3())
 assert.ok(size.z<FOX_MATCH.depth*1.08&&size.z>FOX_MATCH.depth*.80,'sculpted muzzle and tapered tail retain the companion scale')
 assert.ok(Math.abs(model.scale-1.7/model.copy.getObjectByName('CHARACTER_ROOT').userData.avatarReferenceHeight)<1e-10)
 for(const name of ['LabradorEyeL','LabradorEyeR']){
  const eye=model.copy.getObjectByName(name);assert.ok(eye?.isMesh,name)
  const s=new Box3().setFromObject(eye,true).getSize(new Vector3()).toArray()
  const spacing=Math.abs(model.eyes[0].node.position.x-model.eyes[1].node.position.x)*model.scale
  assert.ok(s[0]/spacing>.25&&s[0]/spacing<.29&&s[2]<s[0])
  assert.ok(eye.material.vertexColors&&eye.geometry.attributes.color)
 }
})
test('Rado closes the sculpted lids with the glossy eyes and can relax between blinks',()=>{
 const model=prepareLabrador(gltf.scene)
 for(const {node} of model.eyes){assert.ok(node.material.roughness>=.24&&node.material.roughness<=.35);assert.ok(node.material.specularIntensity>.5&&node.material.specularIntensity<1);assert.equal(node.material.sheen,0);assert.equal(node.material.map,null);assert.equal(node.material.normalMap,null)}
 for(const time of [2.79,7.66,8.04,11.96,17.4]){
  animateLabrador(model,time,1/60,false,false,0)
  for(const e of model.eyes){
   assert.ok(e.node.scale.y/e.scale.y<.06)
   assert.equal(e.lid.morphTargetInfluences[0],1)
  }
 }
 animateLabrador(model,0,1/60,false,false,0,.6)
 assert.ok(model.eyes.every(e=>e.node.scale.y/e.scale.y<.55))
 animateLabrador(model,0,1/60,false,false,0);for(const e of model.eyes)assert.equal(e.node.scale.y,e.scale.y)
 disposeLabrador(model)
})

test('relaxed Labrador keeps an animatable bare arm without boxing materials',()=>{
 const json=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
 assert.ok(!json.materials.some(m=>/glove/i.test(m.name)))
 const arm=gltf.scene.getObjectByName('LabradorArmR')
 assert.ok(arm)
 let meshes=0;arm.traverse(o=>{if(o.isMesh)meshes++})
 assert.ok(meshes>0)
})
test('labrador export contains animated parts within a real-time mesh budget',()=>{
 const model=prepareLabrador(gltf.scene)
 assert.equal(Object.keys(model.parts).length,5)
 const size=new Box3().setFromObject(model.copy,true).getSize(new Vector3())
 assert.ok(size.y>1.45&&size.y<1.60,'the round reference head keeps the body below its former capped height')
 assert.equal(model.copy.getObjectByName('LabradorFootball'),undefined)
 model.copy.traverse(n=>assert.ok(!/Cap \//.test(n.material?.name||'')))
 let triangles=0,calls=0
 model.copy.traverse(o=>{if(o.isMesh){triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;calls+=o.geometry.groups.length||1}})
 assert.ok(triangles<65000,`${triangles} triangles`);assert.ok(calls<65,`${calls} material draws`)
 console.log(`Labrador budget: ${triangles} triangles / ${calls} material draws / ${data.length} bytes`)
})
test('labrador walking, reading, sitting and returning to idle do not accumulate transforms',()=>{
 const model=prepareLabrador(gltf.scene),leg=model.parts.LegL
 animateLabrador(model,1,1/60,true,false,0)
 assert.notEqual(leg.node.rotation.x,leg.rotation.x)
 for(let i=0;i<180;i++)animateLabrador(model,i/60,1/60,false,true,1)
 assert.equal(model.parts.Football,undefined)
 assert.ok(model.copy.scale.y<model.scale*.85)
 assert.ok(model.parts.ArmL.node.rotation.x<model.parts.ArmL.rotation.x-.4)
 for(let i=0;i<240;i++)animateLabrador(model,i/60,1/60,false,false,0)
 assert.equal(model.parts.Football,undefined)
 assert.ok(Math.abs(model.copy.scale.y-model.scale)<.0001)
 assert.ok(leg.node.position.distanceTo(leg.position)<.0001)
 assert.equal(leg.node.rotation.x,leg.rotation.x)
 assert.ok(Math.abs(model.parts.ArmL.node.rotation.x-model.parts.ArmL.rotation.x)<.0001)
 // Cached geometry and transforms remain reusable when switching characters.
 const again=prepareLabrador(gltf.scene)
 assert.equal(again.parts.LegL.node.rotation.x,leg.rotation.x)
})

test('cloth normal texture is embedded in the GLB for browser delivery',()=>{
 const jsonLength=data.readUInt32LE(12),json=JSON.parse(data.toString('utf8',20,20+jsonLength))
 assert.ok(json.materials.some(m=>m.normalTexture))
 const image=json.images[0],view=json.bufferViews[image.bufferView]
 assert.equal(image.mimeType,'image/png')
 const offset=20+jsonLength+8+(view.byteOffset||0)
 assert.equal(data.subarray(offset,offset+8).toString('hex'),'89504e470d0a1a0a')
 assert.equal(data.readUInt32BE(offset+16),128)
 assert.equal(data.readUInt32BE(offset+20),128)
 assert.ok(view.byteLength>100)
})

test('combed undercoat, fine knit and jersey retain distinct finishes in the web asset',()=>{
 const json=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
 const materials=['Rado / honey undercoat','Rado / red scarf knit','Rado / red jersey'].map(name=>json.materials.find(m=>m.name===name))
 assert.equal(new Set(materials.map(m=>m.normalTexture.index)).size,3)
 for(const material of materials)assert.equal(material.pbrMetallicRoughness.baseColorTexture,undefined)
 for(const mat of materials)assert.ok(mat.normalTexture.scale>0&&mat.normalTexture.scale<=.39)
 assert.ok(materials[1].pbrMetallicRoughness.roughnessFactor>materials[2].pbrMetallicRoughness.roughnessFactor)
})


test('repeated Labrador switches dispose owned eyes and palette without releasing cached assets',()=>{
 const originalGeometries=new Set(),originalMaterials=new Set(),originalTextures=new Set()
 gltf.scene.traverse(o=>{
  if(!o.isMesh)return
  originalGeometries.add(o.geometry)
  for(const material of Array.isArray(o.material)?o.material:[o.material]){
   originalMaterials.add(material)
   for(const value of Object.values(material))if(value?.isTexture)originalTextures.add(value)
  }
 })
 let sharedDisposals=0
 const onSharedDispose=()=>sharedDisposals++
 const shared=[...originalGeometries,...originalMaterials,...originalTextures]
 shared.forEach(resource=>resource.addEventListener('dispose',onSharedDispose))
 try{
  for(let i=0;i<20;i++){
   const model=prepareLabrador(gltf.scene)
   assert.equal(model.ownedGeometries.size,model.garments.pieces.length)
   assert.equal(model.ownedMaterials.size,model.materials.size)
   const owned=[...model.ownedGeometries,...model.ownedMaterials]
   let ownDisposals=0
   for(const resource of owned){
    assert.ok(!shared.includes(resource))
    resource.addEventListener('dispose',()=>ownDisposals++)
   }
   animateLabrador(model,1,.016,true,false,0)
   disposeLabrador(model)
   assert.equal(ownDisposals,owned.length)
   assert.equal(sharedDisposals,0)
  }
 }finally{shared.forEach(resource=>resource.removeEventListener('dispose',onSharedDispose))}
})
