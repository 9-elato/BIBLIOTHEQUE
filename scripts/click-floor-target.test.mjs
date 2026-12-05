import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,MeshBasicMaterial,BoxGeometry,PlaneGeometry,Raycaster,Vector3,Group,InstancedMesh,Matrix4} from 'three'
import {clickFloorTarget} from '../src/clickFloorTarget.js'
import {findClickPath,clearClickSegment} from '../src/clickNavigation.js'
import {cafeX,cafeZ} from '../src/cafeExpansion.js'
const world={end:45,gateReady:true,entranceOpen:true}
const mat=new MeshBasicMaterial()
function sceneHits(objects,x,z){const root=new Group();root.add(...objects);root.updateMatrixWorld(true);return new Raycaster(new Vector3(x,8,z),new Vector3(0,-1,0)).intersectObjects(root.children,true)}
function floor(x,z){const m=new Mesh(new BoxGeometry(4,.2,4),mat);m.position.set(x,-.1,z);return m}
test('actual rendered cafe floor click produces a collision-safe walking route',()=>{
 const x=cafeX(-20.8),z=cafeZ(24),target=clickFloorTarget(sceneHits([floor(x,z)],x,z),world)
 assert.ok(target);const start={x:cafeX(-11),z:cafeZ(22.25),level:0},path=findClickPath(start,target,world);assert.ok(path)
 let p=start;for(const q of path){assert.ok(clearClickSegment(p,q,world));p=q}
 assert.equal(p,target)
})
test('furniture tops and clickable signs do not send the player to the floor behind them',()=>{
 const x=-11,z=22.25,table=new Mesh(new BoxGeometry(1,1,1),mat);table.position.set(x,.5,z)
 assert.equal(clickFloorTarget(sceneHits([floor(x,z),table],x,z),world),null)
 table.userData.noCameraCollision=true;table.__r3f={handlers:{onClick(){}}}
 assert.equal(clickFloorTarget(sceneHits([floor(x,z),table],x,z),world),null)
 delete table.__r3f;assert.ok(clickFloorTarget(sceneHits([floor(x,z),table],x,z),world))
})
test('instanced floor normals include the instance rotation',()=>{
 const m=new InstancedMesh(new PlaneGeometry(4,4),mat,1),matrix=new Matrix4().makeRotationX(-Math.PI/2);matrix.setPosition(-11,0,22.25);m.setMatrixAt(0,matrix)
 assert.ok(clickFloorTarget(sceneHits([m],-11,22.25),world))
})
