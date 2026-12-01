import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,PlaneGeometry,MeshBasicMaterial,Raycaster,Vector3,Group,Points,PointsMaterial,BufferGeometry,Float32BufferAttribute} from 'three'
import {ROOM_SPOTS} from '../src/layout.js'
import {walkHeight} from '../src/navigation.js'
import {clickFloorTarget} from '../src/clickFloorTarget.js'
import {clearClickSegment,findClickPath} from '../src/clickNavigation.js'
import {WORLD_HEIGHT_SCALE} from '../src/worldScale.js'
import {cafeIdentity} from '../src/cafeData.js'
import {LEGACY_CAFE_MENU} from '../src/literaryMenu.js'
import {GHOST_MENU} from '../src/ghostMenu.js'
const world={end:45,gateReady:true,entranceOpen:true}
test('indoor and outdoor destination floors accept clicks and nearby walkable approaches',()=>{
 for(const [name,[x,z,level]] of Object.entries(ROOM_SPOTS)){
  const floor=new Mesh(new PlaneGeometry(1,1),new MeshBasicMaterial());floor.rotation.x=-Math.PI/2;floor.position.set(x,level*WORLD_HEIGHT_SCALE,z);floor.updateMatrixWorld(true)
  const hits=new Raycaster(new Vector3(x,floor.position.y+3,z),new Vector3(0,-1,0)).intersectObject(floor)
  const goal=clickFloorTarget(hits,world);assert.ok(goal,name)
  let start=null
  for(const [dx,dz] of [[.6,0],[-.6,0],[0,.6],[0,-.6]]){const h=walkHeight(x+dx,z+dz,level,world);if(h!==null&&clearClickSegment({x:x+dx,z:z+dz,level:h},goal,world)){start={x:x+dx,z:z+dz,level:h};break}}
  assert.ok(start,name+' has a walking approach');const path=findClickPath(start,goal,world);assert.ok(path,name);let p=start;for(const q of path){assert.ok(clearClickSegment(p,q,world),name);p=q}
  floor.geometry.dispose();floor.material.dispose()
 }
})
test('rain and glowing particles in front of the ground cannot intercept walking taps',()=>{
 const floor=new Mesh(new PlaneGeometry(3,3),new MeshBasicMaterial());floor.rotation.x=-Math.PI/2;floor.position.set(0,0,23)
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute([0,1,23],3));const points=new Points(g,new PointsMaterial());const root=new Group();root.add(points,floor);root.updateMatrixWorld(true)
 const hits=new Raycaster(new Vector3(0,4,23),new Vector3(0,-1,0)).intersectObjects(root.children,true)
 assert.equal(hits[0].object,points);assert.ok(clickFloorTarget(hits,world));g.dispose();points.material.dispose();floor.geometry.dispose();floor.material.dispose()
})
test('saved cafe receives reference menu once, then preserves later owner edits',()=>{
 const migrated=cafeIdentity({conceptVersion:2,title:'BOOk',menu:LEGACY_CAFE_MENU,goods:'내 굿즈',goodsReferenceVersion:2})
 assert.equal(migrated.menu,GHOST_MENU);assert.equal(migrated.menuArtworkVersion,2)
 const edited={...migrated,menu:'책방지기의 새 메뉴'};assert.equal(cafeIdentity(edited).menu,edited.menu)
})
