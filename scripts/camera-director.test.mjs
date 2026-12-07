import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {mountBookcase,THREE} from './bookcase-harness.mjs'

test('production camera restores views, prioritizes input, clips walls and frames first-person hands on both platforms',async()=>{
 const dir=await mkdtemp(path.resolve('outputs','camera-director-'));let actor
 try{
  const file=path.join(dir,'probe.mjs')
  await build({stdin:{contents:`
   import React,{useRef} from 'react';import {useThree,useFrame} from '@react-three/fiber';
   import useWorldCamera from './src/useWorldCamera.js';import FirstPersonArms from './src/FirstPersonArms.jsx';
   export {updateCameraSettings} from './src/cameraPreferences.js';export let probe;
   export function Probe({mode='third',wall=false,inspectBook=false}){
    const avatar=useRef(),player=useRef({x:0,z:0,level:0,yaw:0,bodyYaw:0,pitch:0,keys:new Set()}),pose=useRef({amount:0}),moving=useRef(false),zoom=useRef(1),cameraYaw=useRef(0),clearArea=useRef(null),input=useRef({dragging:()=>false,reset(){}});
    const store=useThree();store.gl.domElement.getBoundingClientRect=()=>({left:0,top:0,width:400,height:400});const driver=useWorldCamera({mode,blocked:false,player,avatar,pose,moving,zoom,cameraYaw,clearArea,character:'fox',input});
    probe={driver,player,pose,moving,zoom,clearArea,camera:store.camera,scene:store.scene,input};
    useFrame((s,dt)=>driver.update({dt,zone:'중앙 홀',visualY:0,front:0,side:0}),-3);
    return <><group ref={avatar} name="test-avatar" userData={{player:true}}><mesh><boxGeometry args={[.5,1,.5]}/><meshBasicMaterial/></mesh></group>{inspectBook&&<mesh name="test-inspection-book" userData={{inspect:{label:"Test book",bookId:"test"}}} position={[0,1.65,0]}><boxGeometry args={[.4,.6,.15]}/><meshBasicMaterial/></mesh>}{wall&&<mesh position={[0,3,2]}><boxGeometry args={[10,8,.2]}/><meshBasicMaterial/></mesh>}<FirstPersonArms player={player} pose={pose} moving={moving} character="fox" book={{id:'test',title:'Test book',color:'#725139'}}/></>
   }`,resolveDir:process.cwd(),sourcefile:'camera-probe.jsx',loader:'jsx'},bundle:true,platform:'node',format:'esm',packages:'external',define:{'import.meta.env.BASE_URL':'"/"'},outfile:file,logLevel:'silent'})
  const mod=await import(pathToFileURL(file));actor=await mountBookcase(mod.Probe,{}, {browser:true});let elapsed=0
  const steps=(count=120)=>{for(let i=0;i<count;i++){elapsed+=1/60;actor.advance(elapsed);mod.probe.camera.updateMatrixWorld(true);actor.scene.updateMatrixWorld(true)}}
  steps();const p=mod.probe
  const fixedYaw=p.player.current.yaw
  p.player.current.bodyYaw=2.4;p.moving.current=true;steps(180)
  assert.equal(p.player.current.yaw,fixedYaw,'default walking cannot turn the camera automatically')
  p.moving.current=false;p.clearArea.current={left:220,top:10,right:390,bottom:390};steps()
  assert.ok(!p.camera.view?.enabled,'popups cannot shift the walking projection')
  p.clearArea.current=null
  p.player.current.seated={seat:{id:'test-rest',turn:2.1},phase:'seated'};steps()
  p.driver.rotate({yaw:.3});steps();const restYaw=p.player.current.yaw
  p.player.current.seated=null;steps();assert.equal(p.player.current.yaw,restYaw,'standing keeps the manually chosen view')
  p.driver.rotate({yaw:.65,pitch:.18});p.driver.zoom(1.3);p.moving.current=true;steps(30)
  assert.equal(p.player.current.manualOrbit,true,'moving cannot overwrite active manual input');p.moving.current=false
  steps();const saved={yaw:p.player.current.yaw,pitch:p.player.current.pitch,zoom:p.zoom.current,position:p.camera.position.clone(),quaternion:p.camera.quaternion.clone()}
  await actor.render({mode:'free'});mod.probe.driver.rotate({yaw:.9,pitch:.2});mod.probe.driver.zoom(1.5);steps()
  assert.ok(p.camera.position.distanceTo(saved.position)>1);assert.equal(p.player.current.x,0);assert.equal(p.player.current.z,0)
  await actor.render({mode:'third'});steps(180)
  assert.equal(p.player.current.yaw,saved.yaw);assert.equal(p.player.current.pitch,saved.pitch);assert.equal(p.zoom.current,saved.zoom);assert.ok(p.camera.position.distanceTo(saved.position)<.002)
  assert.ok(p.camera.quaternion.angleTo(saved.quaternion)<.002)
  await actor.render({mode:'first'});steps(180)
  assert.equal(actor.scene.getObjectByName('test-avatar').visible,false);assert.equal(actor.scene.getObjectByName('first-person-hands').visible,true)
  const first=p.camera.position.clone();await actor.render({mode:'inspect'});steps();assert.ok(p.camera.position.distanceTo(first)<.002,'selection starts in the existing first-person view')
  await actor.render({mode:'first'});steps()
  for(const [aspect,fov] of [[390/844,70],[844/390,70],[390/844,50]]){
   mod.updateCameraSettings({fov});p.camera.aspect=aspect;p.camera.updateProjectionMatrix();steps(180)
   const rig=actor.scene.getObjectByName('first-person-view-model');for(const hand of rig.children.slice(0,2)){
    const point=hand.getWorldPosition(new THREE.Vector3()).project(p.camera)
    assert.ok(Math.abs(point.x)<.95&&Math.abs(point.y)<1,`hand stays in frame at aspect ${aspect}, fov ${fov}`)
   }
  }
  mod.updateCameraSettings({showHands:false});steps(1);assert.equal(actor.scene.getObjectByName('first-person-hands').visible,false)
  mod.updateCameraSettings({showHands:true,fov:70});await actor.dispose();actor=await mountBookcase(mod.Probe,{wall:true},{browser:true});steps(180)
  assert.ok(mod.probe.camera.position.z<1.9,'camera stays on the player side of the wall')
  // A crowded mobile HUD near a wall used to reduce camera.zoom almost to zero.
  for(const aspect of [390/844,844/390,1366/900]){
   const q=mod.probe;q.camera.aspect=aspect;q.camera.updateProjectionMatrix()
   q.clearArea.current={left:5,top:5,right:35,bottom:42}
   for(const pitch of [-1.15,0,1.15]){
    q.player.current.pitch=pitch;q.player.current.manualOrbit=true;steps(180)
    assert.equal(q.camera.zoom,1,'small popup gaps cannot widen the perspective')
    assert.ok(q.camera.position.y>=1.65,'walking orbit stays above the eye and floor')
    assert.ok(q.camera.position.toArray().every(Number.isFinite))
    assert.ok(q.camera.projectionMatrix.elements.every(Number.isFinite))
   }
  }
  await actor.dispose();actor=await mountBookcase(mod.Probe,{inspectBook:true},{browser:true});steps()
  await actor.render({mode:'inspect',inspectBook:true});steps();mod.probe.driver.pick({clientX:200,clientY:200});steps()
  const preview=actor.scene.getObjectByName('inspection-preview');assert.ok(preview,'the real camera picker opens the inspection stage')
  for(const aspect of [390/844,844/390]){
   mod.probe.camera.aspect=aspect;mod.probe.camera.updateProjectionMatrix();steps(180)
   const box=new THREE.Box3().setFromObject(preview)
   for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){const point=new THREE.Vector3(x,y,z).project(mod.probe.camera);assert.ok(Math.abs(point.x)<1&&Math.abs(point.y)<1,'inspection stays framed after orientation changes')}
  }
  await actor.render({mode:'third',inspectBook:true});steps();assert.equal(actor.scene.getObjectByName('inspection-preview'),undefined);assert.equal(mod.probe.camera.layers.mask,1)
 }finally{if(actor)await actor.dispose();await rm(dir,{recursive:true,force:true})}
})
