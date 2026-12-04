import test from 'node:test'
import assert from 'node:assert/strict'
import {startFloorTap,updateFloorTap,isFloorTap} from '../src/floorTap.js'
import {clickFloorTarget} from '../src/clickFloorTarget.js'
import {findClickPath,clearClickSegment} from '../src/clickNavigation.js'
import {Mesh,BoxGeometry,MeshBasicMaterial,Raycaster,Vector3} from 'three'
const world={end:45,entranceOpen:true,gateReady:true},rect={left:0,top:0,width:390,height:800}
for(const pointerType of ['mouse','touch'])test(`${pointerType}: floor tap resolves to a collision-safe route`,()=>{
 const e={pointerType,pointerId:1,clientX:190,clientY:500,type:'pointerdown'},tap=startFloorTap(e),up={...e,type:'pointerup',clientX:192};updateFloorTap(tap,up);assert.ok(isFloorTap(tap,up,rect))
 const floor=new Mesh(new BoxGeometry(8,.2,8),new MeshBasicMaterial());floor.position.set(0,-.1,25);floor.updateMatrixWorld(true)
 const hits=new Raycaster(new Vector3(0,5,25),new Vector3(0,-1,0)).intersectObject(floor),goal=clickFloorTarget(hits,world),start={x:0,z:23,level:0}
 assert.ok(goal);const path=findClickPath(start,goal,world);assert.ok(path);let p=start;for(const q of path){assert.ok(clearClickSegment(p,q,world));p=q}
 assert.equal(isFloorTap(tap,{...up,type:'pointercancel'},rect),false)
 updateFloorTap(tap,{...up,clientX:250});assert.equal(isFloorTap(tap,up,rect),false);floor.geometry.dispose();floor.material.dispose()
})
