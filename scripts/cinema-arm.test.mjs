import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Texture,Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createCinemaArm,poseCinemaArm,disposeCinemaArm} from '../src/cinemaArmRig.js'
import {prepareLabrador,animateLabrador} from '../src/labradorMotion.js'
import {prepareFoxAvatar,animateFoxAvatar} from '../src/foxAvatarMotion.js'
import {isFoxFamily} from '../src/avatarCharacters.js'
const loader=new GLTFLoader().register(()=>({name:'test-texture',loadTexture:()=>Promise.resolve(new Texture())}))
for(const character of ['labrador','fox','rabbit'])test(`${character}: snack gestures keep shoulder geometry attached and restore the arm`,async()=>{
 const b=readFileSync(`public/models/${isFoxFamily(character)?character+'_librarian':'labrador_arsenal'}.glb`)
 let {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
 if(character==='labrador'){const model=prepareLabrador(scene);for(let i=0;i<90;i++)animateLabrador(model,0,1/60,false,false,1);scene=model.copy}
 else{const model=prepareFoxAvatar(scene,character);for(let i=0;i<90;i++)animateFoxAvatar(model,0,1/60,false,{amount:1});scene=model.copy}
 for(const side of ['L','R']){
  const node=scene.getObjectByName(isFoxFamily(character)?`Relaxed_forepaw_${side}`:`LabradorArm${side}`),rig=createCinemaArm(node,character)
  assert.ok(rig);const pos=node.position.clone(),rotation=node.quaternion.clone();let fixed=0
  for(const target of [new Vector3(side==='L'?-.6:.73,.7,.48),new Vector3(side==='L'?-.03:.12,.8,.65)]){
   poseCinemaArm(rig,target,1)
   assert.ok(node.position.equals(pos));assert.ok(node.quaternion.equals(rotation))
   for(const p of rig.parts){const attr=p.geometry.attributes.position
    if(p.mesh.userData.rabbitFur)assert.deepEqual(p.geometry.attributes.normal.array,p.original.attributes.normal.array,'hand gestures retain soft fur normals')
    for(let i=0;i<attr.count;i++){
     const actual=new Vector3().fromBufferAttribute(attr,i).applyMatrix4(p.toArm)
     assert.ok(Number.isFinite(actual.length()))
     if(p.weights[i]===0){assert.ok(actual.distanceTo(p.points[i])<1e-5);fixed++}
    }
   }
  }
  assert.ok(fixed>10,'attachment has unchanged vertices')
  poseCinemaArm(rig,new Vector3(),0)
  for(const p of rig.parts){const a=p.geometry.attributes.position,b=p.original.attributes.position;for(let i=0;i<a.count;i++)assert.ok(new Vector3().fromBufferAttribute(a,i).distanceTo(new Vector3().fromBufferAttribute(b,i))<1e-5)}
  disposeCinemaArm(rig);for(const p of rig.parts)assert.equal(p.mesh.geometry,p.original)
 }
})
