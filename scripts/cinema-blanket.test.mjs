import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Texture,Matrix4,Mesh,MeshBasicMaterial,DoubleSide,Raycaster,Vector3,Group} from 'three'
import {prepareLabrador,animateLabrador,disposeLabrador} from '../src/labradorMotion.js'
import {prepareFoxAvatar,animateFoxAvatar,disposeFoxAvatar} from '../src/foxAvatarMotion.js'
import {isFoxFamily} from '../src/avatarCharacters.js'
import {BLANKETS,blanketProfile} from '../src/blanketStyles.js'
import {fitCinemaBlanket} from '../src/cinemaBlanket.js'
import {positionCinemaCup} from '../src/cinemaActions.js'
import {SOFAS} from '../src/layout.js'
import {LOUNGE_TRAY} from '../src/loungeRestLayout.js'
import {BOOK_COCKTAILS,bookCocktail} from '../src/bookBarMenu.js'
import {createSeatDrinkPose,poseSeatDrinkCup} from '../src/seatDrinkPose.js'
import {avatarMouthPoint,createMouthProbe} from '../src/avatarHandPose.js'
test('room throws vary by upholstery, thickness and fit',()=>{
 const profiles=['attic-daybed','roof-reading-0','terrace-sofa','attic-settee','study-desk','cloud-bench','spa-rest-bench'].map(id=>BLANKETS[blanketProfile(id)])
 assert.equal(new Set(profiles.map(p=>p.color)).size,profiles.length)
 assert.equal(new Set(profiles.map(p=>p.weave)).size,4)
 assert.ok(new Set(profiles.map(p=>p.width)).size>4)
 assert.ok(new Set(profiles.map(p=>p.thickness)).size>4)
})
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
  // The sleeping quilt must widen, stay above the character and keep
  // matching vertex counts during the transition from sitting to lying.
  const bed=fitCinemaBlanket(scene,new Matrix4(),character,'bed')
  const quilt=fitCinemaBlanket(scene,new Matrix4(),character,'lying')
  assert.equal(quilt.attributes.position.count,bed.attributes.position.count)
  assert.ok(quilt.boundingBox.max.x>bed.boundingBox.max.x+.10)
  assert.ok(quilt.boundingBox.min.y<bed.boundingBox.min.y-.21)
  const hem=quilt.attributes.position
  let bottom=Infinity
  for(let i=0;i<hem.count;i++)if(hem.getY(i)<-.45&&Math.abs(hem.getX(i))<.18)bottom=Math.min(bottom,hem.getZ(i))
  assert.ok(bottom<-.24,character+' blanket closes over the toes')
  for(const style of ['bed','lying','study','cloud','roof']){
   const fit=style==='bed'?bed:style==='lying'?quilt:fitCinemaBlanket(scene,new Matrix4(),character,style)
   cloth.geometry=fit
   for(let y=.035;y<.59;y+=.061)for(let x=-.38;x<.39;x+=.067){
    ray.set(origin.set(x,y,2),direction)
    const surface=ray.intersectObjects(body,false)[0],cover=ray.intersectObject(cloth,false)[0]
    if(surface)assert.ok(cover&&cover.point.z>surface.point.z+.02,character+' '+style+' drape '+x+','+y)
   }
   fit.dispose()
  }
  cloth.geometry=g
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
  const padded=fitCinemaBlanket(scene,new Matrix4(),character,'bookbar'),pp=padded.attributes.position
  assert.ok(padded.boundingBox.max.x-padded.boundingBox.min.x>lounge.boundingBox.max.x-lounge.boundingBox.min.x+.15,'wider bookbar quilt')
  assert.ok(pp.count/3<2800,'bounded quilt triangle cost')
  cloth.geometry=padded
  for(let y=.05;y<.59;y+=.047)for(let x=-.36;x<.36;x+=.049){
   ray.set(origin.set(x,y,2),direction);const surface=ray.intersectObjects(body,false)[0],cover=ray.intersectObject(cloth,false)[0]
   if(surface&&cover)assert.ok(cover.point.z>surface.point.z+.025,`${character}: padded quilt intersects body`)
  }
  const holder=new Group(),glass=new Group(),scratch=createSeatDrinkPose(),point=new Vector3(),inverseCup=new Matrix4();holder.add(glass);holder.updateMatrixWorld(true)
  const actualMouth=avatarMouthPoint(scene,character,new Matrix4(),new Vector3(),createMouthProbe())
  for(const design of BOOK_COCKTAILS)for(const lean of [0,.12])for(const action of ['sip','shelf'])for(let lift=0;lift<=1.001;lift+=.05){
   holder.rotation.x=-lean;holder.updateMatrixWorld(true)
   const coaster={x:-.92,y:.13,z:.10}
   poseSeatDrinkCup(glass,holder,actualMouth,bookCocktail(design),'right',{sip:action==='sip'?lift:0,shelf:action==='shelf'?lift:0},coaster,scratch);glass.updateWorldMatrix(true,false);inverseCup.copy(glass.matrixWorld).invert().multiply(holder.matrixWorld)
   for(let i=0;i<pp.count;i++){
    point.fromBufferAttribute(pp,i).applyMatrix4(inverseCup)
    // Check the authored bowl silhouette, including the changing stem width.
    for(let j=1;j<design.profile.length;j++){
     const [r0,y0]=design.profile[j-1],[r1,y1]=design.profile[j]
     if(point.y<=y0||point.y>=y1)continue
     const radius=r0+(r1-r0)*(point.y-y0)/(y1-y0)
     assert.ok(Math.hypot(point.x,point.z)>radius+.004,`${character}/${design.id}: quilt crosses glass at ${action} ${lift}, lean ${lean}`)
    }
   }
  }
  padded.dispose();lounge.dispose();g.dispose();cloth.material.dispose();if(prepared){if(isFoxFamily(character))disposeFoxAvatar(prepared);else disposeLabrador(prepared)}
 })
}
