import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Texture,Vector3,Matrix4} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {prepareLabrador,animateLabrador,disposeLabrador} from '../src/labradorMotion.js'
import {updateDogGarments} from '../src/dogGarments.js'
import {createCinemaArm,poseCinemaArm,disposeCinemaArm} from '../src/cinemaArmRig.js'

const loader=new GLTFLoader().register(()=>({name:'cloth-test-images',loadTexture:()=>Promise.resolve(new Texture())}))
for(const [character,stem] of [['labrador','labrador_arsenal'],['jindo','jindo_ufc']]){
 const b=readFileSync(`public/models/${stem}.glb`)
 const {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
 if(character==='jindo')test('Siru: sleeveless jersey and bindings stay on the torso when the paws move',()=>{
  const model=prepareLabrador(scene,character)
  try{
   assert.ok(model.garments.pieces.length&&model.garments.torsoOnly)
   updateDogGarments(model,0,1/60,{})
   const count=model.garments.updates
   model.parts.ArmL.node.rotation.x-=.65
   model.parts.ArmR.node.rotation.x+=.65
   model.walk=1
   updateDogGarments(model,1,1/60,{},true)
   assert.equal(model.garments.updates,count)
  }finally{disposeLabrador(model)}
 })
 if(character==='labrador')test(`${character}: shoulder stays sewn to the body while sleeves and cuffs follow a raised paw`,()=>{
  const model=prepareLabrador(scene,character),arm=model.parts.ArmL.node,ik=createCinemaArm(arm,character)
  try{
   const sleeve=model.garments.pieces.find(p=>p.role==='sleeve'&&p.arm===arm)
   const cuff=model.garments.pieces.find(p=>p.role==='cuff'&&p.arm===arm)
   assert.ok(sleeve&&cuff)
   const before=Array.from(cuff.geometry.attributes.position.array)
   arm.rotation.x-=.65
   arm.updateWorldMatrix(true,true)
   const target=ik.palm.clone().applyMatrix4(arm.matrixWorld).add(new Vector3(.05,.30,.20))
   poseCinemaArm(ik,target,1)
   updateDogGarments(model,1,1/60,{amount:0})
   model.copy.updateWorldMatrix(true,true)
   const toCopy=new Matrix4().copy(model.copy.matrixWorld).invert().multiply(sleeve.mesh.matrixWorld),v=new Vector3(),rest=new Vector3()
   let anchors=0
   for(let i=0;i<sleeve.rest.length/3;i++){
    rest.fromArray(sleeve.rest,i*3)
    if(rest.y<1.66)continue
    anchors++;v.fromBufferAttribute(sleeve.geometry.attributes.position,i).applyMatrix4(toCopy)
    assert.ok(v.distanceTo(rest)<.006,`shoulder seam opened by ${v.distanceTo(rest)}`)
   }
   assert.ok(anchors>5)
   assert.ok(before.some((v,i)=>Math.abs(v-cuff.geometry.attributes.position.array[i])>.01),'cuff follows the actual hand deformation')
   const a=new Vector3(),b=new Vector3(),c=new Vector3(),p=cuff.geometry.attributes.position,index=cuff.geometry.index
   let volume=0
   for(let i=0;i<index.count;i+=3){a.fromBufferAttribute(p,index.getX(i));b.fromBufferAttribute(p,index.getX(i+1));c.fromBufferAttribute(p,index.getX(i+2));volume+=a.dot(b.cross(c))/6}
   assert.ok(volume>0,'raised cuff retains an outward-facing, closed fabric wall')
   for(const p of model.garments.pieces)assert.ok([...p.geometry.attributes.position.array,...p.geometry.attributes.normal.array].every(Number.isFinite))
  }finally{disposeCinemaArm(ik);disposeLabrador(model)}
 })
 test(`${character}: cloth returns to its rest shape, skips unchanged poses and preserves cached geometry`,()=>{
  const source=[];scene.traverse(n=>{if(n.isMesh)source.push([n.geometry,Array.from(n.geometry.attributes.position.array)])})
  const model=prepareLabrador(scene,character)
  try{
   updateDogGarments(model,0,1/60,{})
   const rest=model.garments.pieces.map(p=>Array.from(p.geometry.attributes.position.array))
   for(let i=0;i<120;i++){animateLabrador(model,i/60,1/60,true,false,1);updateDogGarments(model,i/60,1/60,{amount:1},true)}
   assert.ok(model.garments.pieces.some((p,k)=>p.geometry.attributes.position.array.some((v,i)=>Math.abs(v-rest[k][i])>.01)))
   for(let i=0;i<240;i++){animateLabrador(model,i/60,1/60,false,false,0);updateDogGarments(model,i/60,1/60,{},false)}
   model.garments.pieces.forEach((p,k)=>p.geometry.attributes.position.array.forEach((v,i)=>assert.ok(Math.abs(v-rest[k][i])<.0001)))
   const count=model.garments.updates
   for(let i=0;i<30;i++)updateDogGarments(model,10+i/60,1/60,{})
   assert.equal(model.garments.updates,count,'no vertex/normal work while pose is unchanged')
   source.forEach(([geometry,positions])=>assert.deepEqual(Array.from(geometry.attributes.position.array),positions))
  }finally{disposeLabrador(model)}
 })
 test(`${character}: every textured garment has valid UVs and shallow nonmetallic relief`,()=>{
  const json=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
  for(const material of json.materials){
   if(!/jersey|sweatshirt|scarf knit|soft white fabric|inner hood/i.test(material.name))continue
   assert.ok(material.normalTexture.scale<=.31)
   assert.ok((material.normalTexture.texCoord??0)>=0,'normal maps do not reference a missing UV channel')
   assert.equal(material.pbrMetallicRoughness.metallicFactor,0)
  }
  const model=prepareLabrador(scene,character)
  try{for(const piece of model.garments.pieces.filter(p=>['sleeve','cuff'].includes(p.role))){
   const {index,attributes:{uv,position}}=piece.geometry
   const a=new Vector3(),b=new Vector3(),c=new Vector3()
   for(let i=0;i<index.count;i+=3){
    const [u,v,w]=[index.getX(i),index.getX(i+1),index.getX(i+2)]
    a.fromBufferAttribute(position,u);b.fromBufferAttribute(position,v).sub(a);c.fromBufferAttribute(position,w).sub(a)
    if(b.cross(c).lengthSq()<1e-12)continue
    const area=(uv.getX(v)-uv.getX(u))*(uv.getY(w)-uv.getY(u))-(uv.getX(w)-uv.getX(u))*(uv.getY(v)-uv.getY(u))
    assert.ok(Math.abs(area)>1e-10,'sleeve ends have nondegenerate texture tangents')
   }
  }}finally{disposeLabrador(model)}
 })
}
