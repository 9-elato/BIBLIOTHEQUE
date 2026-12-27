import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Group,Texture,Matrix4,Vector3,Mesh,MeshBasicMaterial,DoubleSide,Raycaster} from 'three'
import {CHARACTER_PROFILES,isDogFamily,isFoxFamily} from '../src/avatarCharacters.js'
import {prepareLabrador,animateLabrador,disposeLabrador} from '../src/labradorMotion.js'
import {prepareFoxAvatar,animateFoxAvatar,disposeFoxAvatar} from '../src/foxAvatarMotion.js'
import {createCinemaArm,poseCinemaArm,disposeCinemaArm} from '../src/cinemaArmRig.js'
import {updateDogGarments} from '../src/dogGarments.js'
import {fitCinemaBlanket} from '../src/cinemaBlanket.js'
import {createCinemaHead,poseCinemaHead,restoreCinemaHead} from '../src/cinemaHeadPose.js'
import {avatarHandNodes,avatarMouthPoint,createMouthProbe,createCupPose,poseCinemaCup,poseCinemaBucket} from '../src/avatarHandPose.js'
import {cinemaSnackMotion,cinemaBodyRecline,returnCinemaSnack,POPCORN_PICK} from '../src/cinemaActions.js'
test('popcorn sits up before reaching, takes three bites and returns without moving the recliner',()=>{
 const m=t=>cinemaSnackMotion({kind:'popcorn',elapsed:t})
 assert.equal(m(.3).reach,0);assert.ok(m(.3).upright>.7)
 assert.ok(cinemaBodyRecline(.42,{kind:'popcorn',elapsed:.5})<0)
 let visits=0,previous=false
 for(let t=0;t<6.6;t+=.01){const up=m(t).lift>.99;if(up&&!previous)visits++;previous=up}
 assert.equal(visits,3);assert.ok(m(6.599).upright<.0001)
 assert.equal(cinemaBodyRecline(.42,null),.42)
 const stop=returnCinemaSnack({kind:'popcorn',elapsed:1.4})
 assert.equal(cinemaBodyRecline(.42,stop),cinemaBodyRecline(.42,{kind:'popcorn',elapsed:1.4}))
 assert.ok(cinemaBodyRecline(.42,{...stop,returnElapsed:.449})>.419)
})
const loader=new GLTFLoader().register(()=>({name:'test-texture',loadTexture:()=>Promise.resolve(new Texture())}))
for(const character of CHARACTER_PROFILES.filter(c=>isDogFamily(c.id)||isFoxFamily(c.id)))test(`${character.id}: popcorn arm has fixed segments, attached shoulder, mouth contact and complete reset`,async()=>{
 const b=readFileSync('public/'+character.model),{scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
 const dog=isDogFamily(character.id),model=dog?prepareLabrador(scene,character.id):prepareFoxAvatar(scene,character.id),root=new Group()
 root.add(model.copy);const head=createCinemaHead(model.copy,root,character.id),arm=createCinemaArm(avatarHandNodes(model.copy,character.id).left,character.id)
 for(let i=0;i<120;i++)if(dog)animateLabrador(model,0,1/60,false,false,1);else animateFoxAvatar(model,0,1/60,false,{amount:1})
 root.updateMatrixWorld(true)
 const resting=fitCinemaBlanket(model.copy,new Matrix4(),character.id),lower=fitCinemaBlanket(model.copy,new Matrix4(),character.id,'cinema-snack'),cloth=new Mesh(resting.clone(),new MeshBasicMaterial({side:DoubleSide})),ray=new Raycaster(),body=[]
 model.copy.traverse(mesh=>{if(!mesh.isMesh||!mesh.visible)return;let p=mesh;while(p&&p!==model.copy){if(/arm|forepaw|plume|tail|football/i.test(p.name))return;p=p.parent}body.push(mesh)})
 root.add(cloth)
 const mouth=new Vector3(),probe=createMouthProbe(),inverse=new Matrix4(),target=new Vector3(),cup=new Group(),bucket=new Group(),cupPose=createCupPose();root.add(cup,bucket)
 const originals=head.parts.map(p=>{p.node.updateMatrix();return p.node.matrix.clone()})
 for(const t of [.55,.8,1.25,2.1,3.05,4.85,5.9,6.2]){
  restoreCinemaHead(head);root.rotation.x=-cinemaBodyRecline(.42,{kind:'popcorn',elapsed:t});root.updateMatrixWorld(true);inverse.copy(root.matrixWorld).invert()
  const motion=cinemaSnackMotion({kind:'popcorn',elapsed:t})
  poseCinemaHead(head,root,motion.lift);avatarMouthPoint(model.copy,character.id,inverse,mouth,probe)
  poseCinemaCup(cup,root.matrixWorld,mouth,0,cupPose);poseCinemaBucket(bucket,cupPose);bucket.updateWorldMatrix(true,false)
  const lip=bucket.worldToLocal(mouth.clone().applyMatrix4(root.matrixWorld))
  assert.ok(lip.y>.25||Math.hypot(lip.x,lip.z)>.2,character.id+' muzzle must stay outside the popcorn tub')
  target.fromArray(POPCORN_PICK).applyMatrix4(bucket.matrixWorld).applyMatrix4(inverse).lerp(mouth,motion.lift);target.z+=.045*Math.sin(Math.PI*motion.lift);target.applyMatrix4(root.matrixWorld)
  poseCinemaArm(arm,target,motion.reach,true)
  if(dog)updateDogGarments(model,t,1/60,{amount:1,cinema:true},false)
  const attr=cloth.geometry.attributes.position;for(let i=0;i<attr.array.length;i++)attr.array[i]=resting.attributes.position.array[i]+(lower.attributes.position.array[i]-resting.attributes.position.array[i])*motion.upright
  attr.needsUpdate=true;cloth.geometry.computeBoundingSphere();root.updateMatrixWorld(true)
  for(let y=.02;y<.65;y+=.07)for(let x=-.42;x<.43;x+=.07){
   ray.set(new Vector3(x,y,2).applyMatrix4(root.matrixWorld),new Vector3(0,0,-1).transformDirection(root.matrixWorld))
   const surface=ray.intersectObjects(body,false)[0],cover=ray.intersectObject(cloth,false)[0]
   if(surface&&cover)assert.ok(cover.distance<surface.distance-.015,`${character.id}: snack blanket/body overlap at ${t}, ${x}, ${y}`)
  }
  if(motion.reach>0){assert.ok(Math.abs(arm.upper.length()+arm.lower.length()-arm.length*.82)<1e-8,'no arm stretching')}
  if(motion.reach>.99&&motion.lift<.01)assert.ok(arm.reached.distanceTo(target)<.10,`${character.id}: paw reaches near rim, gap ${arm.reached.distanceTo(target)}`)
  if(motion.lift>.99)assert.ok(arm.reached.distanceTo(mouth.clone().applyMatrix4(root.matrixWorld))<.075,'kernel at paw touches mouth')
  for(const part of arm.parts){const p=part.geometry.attributes.position;for(let i=0;i<p.count;i++)if(part.weights[i]===0)assert.ok(new Vector3().fromBufferAttribute(p,i).applyMatrix4(part.toArm).distanceTo(part.points[i])<1e-5,'shoulder stays attached')}
 }
 restoreCinemaHead(head);for(let i=0;i<head.parts.length;i++)assert.deepEqual(head.parts[i].node.matrix.elements,originals[i].elements)
 poseCinemaArm(arm,new Vector3(),0);for(const p of arm.parts){const a=p.geometry.attributes.position,b=p.original.attributes.position;for(let i=0;i<a.count;i++)assert.ok(new Vector3().fromBufferAttribute(a,i).distanceTo(new Vector3().fromBufferAttribute(b,i))<1e-5)}
 resting.dispose();lower.dispose();cloth.geometry.dispose();cloth.material.dispose();disposeCinemaArm(arm);if(dog)disposeLabrador(model);else disposeFoxAvatar(model)
})
