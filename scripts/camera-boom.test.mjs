import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Mesh,InstancedMesh,BoxGeometry,MeshBasicMaterial,Vector3} from 'three'
import {createCameraBoom,thirdPersonElevation,liftRideCamera} from '../src/cameraBoom.js'
import {collectCameraObstacles} from '../src/cameraOcclusion.js'

test('third person cannot orbit beneath the walking surface or over the pole',()=>{
 for(const pitch of [-10,-1.15,0,1.15,10]){const e=thirdPersonElevation(pitch);assert.ok(e>=.12&&e<=1.25)}
})
test('camera footprint stops before a wall even when the center ray misses its edge',()=>{
 const scene=new Scene(),wall=new Mesh(new BoxGeometry(2,5,.2),new MeshBasicMaterial());wall.position.set(1.08,1.5,2);scene.add(wall);scene.updateMatrixWorld(true)
 const clip=createCameraBoom(),eye=new Vector3(0,1.65,0),goal=new Vector3(0,1.65,5)
 clip(eye,goal,collectCameraObstacles(scene))
 assert.ok(goal.z<1.7,'near-plane margin stays in front of the wall edge');assert.ok(goal.z>.1)
 wall.geometry.dispose();wall.material.dispose()
})
test('low ceilings pull the camera back while a lower checked angle remains usable',()=>{
 const scene=new Scene(),roof=new Mesh(new BoxGeometry(12,.3,12),new MeshBasicMaterial());roof.position.set(0,3.1,0);scene.add(roof);scene.updateMatrixWorld(true)
 const clip=createCameraBoom(),eye=new Vector3(0,1.65,0),high=new Vector3(0,9,8),low=new Vector3(0,2.7,9)
 const obstacles=collectCameraObstacles(scene),a=clip(eye,high,obstacles),b=clip(eye,low,obstacles)
 assert.ok(high.y<2.95);assert.ok(b>a+3);assert.ok(low.y<2.95)
 roof.geometry.dispose();roof.material.dispose()
})
test('turning by the inn keeps the rider visible without crossing the wall or a canopy',()=>{
 const eye=new Vector3(0,1.65,0),clip=createCameraBoom()
 const wall=new Mesh(new BoxGeometry(20,12,.2)),roof=new Mesh(new BoxGeometry(16,.2,16))
 wall.position.set(0,5,1.65);roof.position.set(0,3.1,0)
 wall.updateMatrixWorld(true);roof.updateMatrixWorld(true)
 for(const obstacles of [[wall],[wall,roof]]){
  const goal=new Vector3(2,6,7),check=p=>clip(eye,p,obstacles)
  const original=check(goal)
  assert.ok(original<2)
  liftRideCamera(eye,goal,new Vector3(),check,5.2)
  assert.ok(goal.z<1.55&&Math.abs(goal.x/goal.z-2/7)<1e-6)
  if(obstacles.includes(roof))assert.ok(goal.y<3)
  else assert.ok(eye.distanceTo(goal)>4.5)
 }
 for(const m of [wall,roof]){m.geometry.dispose();m.material.dispose()}
})
test('an unobstructed boom and ignored inspection object keep their distance',()=>{
 const clip=createCameraBoom(),eye=new Vector3(0,1,0),goal=new Vector3(2,3,5),expected=goal.clone()
 clip(eye,goal,[]);assert.ok(goal.distanceTo(expected)<1e-10)
 const object=new Mesh(new BoxGeometry(10,10,.1),new MeshBasicMaterial());object.position.z=2;object.updateMatrixWorld(true)
 clip(eye,goal,[object],hit=>hit.object===object);assert.ok(goal.distanceTo(expected)<1e-10)
 object.geometry.dispose();object.material.dispose()
})
test('distant shelf meshes are culled before footprint raycasts',()=>{
 const geometry=new BoxGeometry(1,1,1),material=new MeshBasicMaterial(),objects=[];let calls=0
 for(let i=0;i<100;i++){const mesh=new Mesh(geometry,material);mesh.position.set(100+i,2,0);mesh.updateMatrixWorld(true);mesh.raycast=()=>{calls++};objects.push(mesh)}
 const goal=new Vector3(0,2,6);createCameraBoom()(new Vector3(0,1.65,0),goal,objects)
 assert.equal(calls,0);assert.ok(Math.abs(goal.z-6)<1e-10)
 geometry.dispose();material.dispose()
})

test('a disposed seasonal batch cannot break the camera before its cache refreshes',()=>{
 const geometry=new BoxGeometry(1,1,1),material=new MeshBasicMaterial(),batch=new InstancedMesh(geometry,material,1)
 batch.geometry=null
 const goal=new Vector3(0,1,5)
 assert.doesNotThrow(()=>createCameraBoom()(new Vector3(0,1,0),goal,[batch]))
 assert.equal(goal.z,5)
 geometry.dispose();material.dispose()
})
