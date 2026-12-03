import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {CAFE_FLOOR_TILES} from '../src/cafeGroundLayout.js'
import {CAFE_SERVICE,CAFE_BAR_PARTS,CAFE_SEAT_TURNS,CAFE_LOCAL_SEATS} from '../src/cafeLayout.js'
import {cafeX,cafeZ} from '../src/cafeExpansion.js'
import {BOOKMARK_TRAY,BOOKMARK_DISPLAYS,GOODS_SHELF,SHELF_GOODS,KEYRING_DISPLAY} from '../src/cafeGoodsDisplay.js'
import {walkHeight} from '../src/navigation.js'
import {findClickPath,clearClickSegment} from '../src/clickNavigation.js'
import {cafeBrowseAction} from '../src/cafeInteractionPoints.js'
import {SEATS,prepareNearbySitting} from '../src/seating.js'
const world={end:45,gateReady:true,entranceOpen:true},p=(x,z)=>({x:cafeX(x),z:cafeZ(z),level:0})
function checkRoute(from,to){
 const path=findClickPath(from,to,world);assert.ok(path,JSON.stringify(to))
 let prev=from;for(const q of path){assert.ok(clearClickSegment(prev,q,world));prev=q}
}
test('wide entrance has one continuous flush floor surface, without overlapping sill slabs',()=>{
 for(let x=-20;x< -12;x+=.065)for(const z of [21.6,22.25,22.9]){
  assert.equal(CAFE_FLOOR_TILES.filter(({rect:[l,r,b,f]})=>x>=l&&x<r&&z>=b&&z<f).length,1)
  // The invitation is deliberately off the centre line; test the clear entry lane.
  if(z===22.25)assert.equal(walkHeight(cafeX(x),cafeZ(z),0,world),0)
 }
 checkRoute(p(-12,22.25),p(-20,22.25))
})
test('order, pickup and working approaches are distinct and reachable without crossing a counter',()=>{
 const start=p(-16.5,22.25)
 for(const [key,type] of [['orderApproach','cafeMenu'],['pickupApproach','cafePickup']]){
  const target=p(...CAFE_SERVICE[key]);checkRoute(start,target);assert.equal(cafeBrowseAction(target)?.type,type)
 }
 checkRoute(start,p(...CAFE_SERVICE.workApproach))
 assert.equal(cafeBrowseAction(p(-17.4,22.25))?.type,'cafe','entry still offers only the invitation')
 assert.equal(cafeBrowseAction(p(...CAFE_SERVICE.workApproach)),null)
 assert.ok(CAFE_SERVICE.menu[2]>CAFE_SERVICE.kettle[2]+3)
 assert.ok(Math.abs(CAFE_SERVICE.menu[0]-CAFE_SERVICE.pickup[0])>1.5)
 const props=[['grinder',CAFE_SERVICE.grinder,.37],['drip1',CAFE_SERVICE.drips[0],.22],['drip2',CAFE_SERVICE.drips[1],.22],['kettle',CAFE_SERVICE.kettle,.45],['menu',CAFE_SERVICE.menu,.28],['cup',CAFE_SERVICE.pickup,.2]]
 for(let i=0;i<props.length;i++){
  const [name,[x,,z],radius]=props[i]
  assert.ok(CAFE_BAR_PARTS.some(({p:[cx,,cz],top:[w,,d]})=>x>cx-w/2&&x<cx+w/2&&z>cz-d/2&&z<cz+d/2),name+' rests over a counter')
  for(let j=i+1;j<props.length;j++){
   const [other,[qx,,qz],qr]=props[j]
   assert.ok(Math.hypot(x-qx,z-qz)>radius+qr+.12,name+' separated from '+other)
  }
 }
})
test('window seats face the view and private sofa backs face the circulation aisle',()=>{
 for(let i=0;i<2;i++)assert.ok(Math.sin(CAFE_SEAT_TURNS[i])<-.99)
 for(let i=2;i<4;i++){
  assert.ok(Math.cos(CAFE_SEAT_TURNS[i])>.99)
  assert.ok(CAFE_LOCAL_SEATS[i][1]-.49-23.5>=2,'two-person circulation before sofa backs')
 }
 for(const seat of SEATS.filter(s=>s.id.startsWith('cafe-seat-'))){
  checkRoute(p(-20,22.25),{...seat.entry,level:0})
  assert.equal(prepareNearbySitting({...seat.entry,level:0,yaw:0},world)?.seat.id,seat.id)
 }
})
test('representative goods use flat trays, a supported raised shelf and a smaller hanging keyring',async()=>{
 assert.equal(BOOKMARK_DISPLAYS.length+SHELF_GOODS.length+1,6)
 const trayTop=BOOKMARK_TRAY.position[1]+BOOKMARK_TRAY.size[1]/2
 for(const b of BOOKMARK_DISPLAYS){
  assert.equal(b.rotation[0],-Math.PI/2)
  assert.ok(b.position[1]>trayTop&&b.position[1]-trayTop<.02)
  assert.ok(Math.abs(b.position[0]-BOOKMARK_TRAY.position[0])+.22<BOOKMARK_TRAY.size[0]/2)
 }
 assert.ok(KEYRING_DISPLAY.position[0]>GOODS_SHELF.position[0]+GOODS_SHELF.size[0]/2+.5)
 const bytes=readFileSync(new URL('../public/models/cafe_reference_goods.glb',import.meta.url))
 const gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
 const boxes=SHELF_GOODS.map(([node,,position,scale])=>{
  const object=gltf.scene.getObjectByName(node).clone(true);object.position.set(...position);object.scale.setScalar(scale);object.updateMatrixWorld(true)
  const box=new Box3().setFromObject(object),top=GOODS_SHELF.position[1]+GOODS_SHELF.size[1]/2
  assert.ok(Math.abs(box.min.y-top)<.025,node+' rests on shelf')
  assert.ok(box.getSize(new Vector3()).x<1.1)
  return box
 })
 assert.equal(boxes[0].intersectsBox(boxes[1]),false)
})
