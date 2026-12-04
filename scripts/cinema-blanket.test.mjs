import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Texture,Matrix4,Mesh,MeshBasicMaterial,DoubleSide,Raycaster,Vector3} from 'three'
import {prepareLabrador,animateLabrador,disposeLabrador} from '../src/labradorMotion.js'
import {prepareFoxAvatar,animateFoxAvatar,disposeFoxAvatar} from '../src/foxAvatarMotion.js'
import {isFoxFamily} from '../src/avatarCharacters.js'
import {fitCinemaBlanket} from '../src/cinemaBlanket.js'
import {positionCinemaCup} from '../src/cinemaActions.js'
import {SOFAS} from '../src/layout.js'
import {LOUNGE_TRAY} from '../src/loungeRestLayout.js'
const loader=new GLTFLoader().register(()=>({name:'node-test-texture',loadTexture:()=>Promise.resolve(new Texture())}))
for(const [character,file] of [['labrador','labrador_arsenal'],['fox','fox_librarian'],['rabbit','rabbit_librarian'],['ghost','ghost_avatar']]){
 test(`${character}: fitted blanket clears seated body, has thickness and a bounded mesh cost`,async()=>{
  const data=readFileSync(new URL(`../public/models/${file}.glb`,import.meta.url))
  let {scene}=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');let prepared
  if(character==='labrador'){prepared=prepareLabrador(scene);for(let i=0;i<180;i++)animateLabrador(prepared,0,1/60,false,false,1);scene=prepared.copy}
  else if(isFoxFamily(character)){prepared=prepareFoxAvatar(scene,character);for(let i=0;i<180;i++)animateFoxAvatar(prepared,0,1/60,false,{amount:1});scene=prepared.copy}
  else {const box=new Box3().setFromObject(scene),scale=(character==='fox'?1.7:1.45)/(box.max.y-box.min.y);scene.scale.set(scale,scale*(character==='fox'?.82:1),scale*(character==='fox'?1.25:1));scene.position.y=-box.min.y*scale}
  scene.updateMatrixWorld(true)
  const g=fitCinemaBlanket(scene,new Matrix4(),character),cloth=new Mesh(g,new MeshBasicMaterial({side:DoubleSide})),body=[]
  scene.traverse(mesh=>{if(!mesh.isMesh||!mesh.visible)return;let p=mesh;while(p&&p!==scene){if(/arm|forepaw|plume|tail|football/i.test(p.name))return;p=p.parent}body.push(mesh)})
  cloth.updateMatrixWorld(true)
  assert.ok(g.attributes.position.count/3<2100)
  const ray=new Raycaster(),origin=new Vector3(),direction=new Vector3(0,0,-1)
  let checks=0
  for(let y=.05;y<.59;y+=.047)for(let x=-.36;x<.36;x+=.049){
   ray.set(origin.set(x,y,2),direction)
   const surface=ray.intersectObjects(body,false)[0],cover=ray.intersectObject(cloth,false)[0]
   if(surface&&cover){assert.ok(cover.point.z>surface.point.z+.025,`${character}: cloth penetrates body at ${x},${y}`);checks++}
  }
  assert.ok(checks>60)
  // The lower half of the glass must not cut through the fitted lap fabric.
  const mouth=new Vector3(0,isFoxFamily(character)?.73:.82,character==='labrador'?.527:.58),cup=new Vector3(),p=g.attributes.position
  for(let lift=0;lift<=1;lift+=.05){positionCinemaCup(cup,mouth,lift);for(let i=0;i<p.count;i++){
   const inside=p.getY(i)>cup.y&&p.getY(i)<cup.y+.38&&Math.hypot(p.getX(i)-cup.x,p.getZ(i)-cup.z)<.095
   assert.equal(inside,false,`${character}: cup intersects blanket at lift ${lift}`)
  }}
  const lounge=fitCinemaBlanket(scene,new Matrix4(),character,'lounge'),lp=lounge.attributes.position
  for(const sofa of SOFAS)for(let seat=0;seat<sofa.seats;seat++){
   const width=sofa.seats*.72+.35,side=(seat-(sofa.seats-1)/2)*.72
   for(let i=0;i<lp.count;i++){
    const x=lp.getX(i)+side,y=lp.getY(i)+.70,z=lp.getZ(i)+.24
    const arm=Math.abs(x)>width/2-.20&&Math.abs(x)<width/2+.03&&y>.55&&y<1.10&&z>-.48&&z<.56
    assert.equal(arm,false,`${character}: blanket intersects fireplace arm`)
    const tabletop=Math.abs(x-side)<LOUNGE_TRAY.width/2&&z>LOUNGE_TRAY.front-LOUNGE_TRAY.depth/2&&z<LOUNGE_TRAY.front+LOUNGE_TRAY.depth/2&&y>LOUNGE_TRAY.top-.05&&y<LOUNGE_TRAY.top
    assert.equal(tabletop,false,`${character}: blanket intersects personal tray`)
   }
  }
  lounge.dispose();g.dispose();cloth.material.dispose();if(prepared){if(isFoxFamily(character))disposeFoxAvatar(prepared);else disposeLabrador(prepared)}
 })
}
