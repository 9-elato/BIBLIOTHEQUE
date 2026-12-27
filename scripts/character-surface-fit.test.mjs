import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Vector3,Raycaster,Texture} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {bathAccessory} from '../src/avatarActionState.js'

const loader=new GLTFLoader().register(()=>({name:'fit-test-texture',loadTexture:()=>Promise.resolve(new Texture())}))
async function load(path){
 const bytes=readFileSync(path)
 const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
 scene.updateMatrixWorld(true);return scene
}
const [fox,rado,jindo,ore,oat,sourceRabbit]=await Promise.all([
 'public/models/fox_librarian.glb','public/models/labrador_arsenal.glb','public/models/jindo_ufc.glb',
 'public/models/rabbit_librarian.glb','public/models/oat_rabbit.glb','assets/blender/character_sources/rabbit_librarian.glb'
].map(load))
const box=o=>new Box3().setFromObject(o,true)

test('Rado pushes forward-facing sunglasses onto the forehead and wears a loose padded scarf',()=>{
 const head=box(rado.getObjectByName('Body_material_3'))
 const lenses=['L','R'].map(side=>rado.getObjectByName('Rado_crown_sunglass_lens_'+side))
 const [left,right]=lenses.map(lens=>box(lens).getCenter(new Vector3()))
 assert.ok(Math.abs(left.y-right.y)<.001&&Math.abs(left.z-right.z)<.001,'level, symmetric crown lenses')
 for(const lens of lenses){
  assert.ok(box(lens).max.y<head.max.y+.18,'glasses rest close to the crown without standing up like antennae')
  const p=lens.geometry.attributes.position,points=[]
  for(let i=0;i<p.count;i++)points.push(new Vector3().fromBufferAttribute(p,i).applyMatrix4(lens.matrixWorld))
  const normal=new Vector3(Math.sign(points[0].x)*.38,.79,.47).normalize()
  const heights=points.map(p=>normal.dot(p))
  const rise=Math.max(...heights)-Math.min(...heights)
  assert.ok(rise>.03&&rise<.081,'both lenses curve shallowly around the crown')
  const headMesh=rado.getObjectByName('Body_material_3')
  for(const p of points.filter((_,i)=>i%7===0)){
   const hit=new Raycaster(p.clone().add(normal),normal.clone().negate()).intersectObject(headMesh)[0]
   assert.ok(hit&&hit.distance>.999&&hit.distance<1.105,'lens above the actual scalp')
  }
 }
 const neck=rado.getObjectByName('Rado_covered_neck'),scarf=rado.getObjectByName('Arsenal_original_knitted_scarf')
 assert.ok(scarf.userData.continuousThickness>=.05&&scarf.userData.continuousThickness<=.09,'flat knit keeps a soft fabric thickness')
 const front=[]
 scarf.traverse(mesh=>{if(!mesh.isMesh)return;const p=mesh.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   const v=new Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld)
   if(Math.abs(v.x)<.25&&v.y>1.35&&v.y<1.80&&v.z>0)front.push(v)
  }
 })
 assert.ok(front.length>20)
 const opening=new Box3().setFromPoints(front)
 for(const v of front){
  const hit=new Raycaster(new Vector3(v.x,v.y,4),new Vector3(0,0,-1)).intersectObject(neck)[0]
  assert.ok(hit&&v.z>hit.point.z+.05,'wrap clears the actual neck at each stitch')
 }
 const chin=[];const headMesh=rado.getObjectByName('Body_material_3'),p=headMesh.geometry.attributes.position
 for(let i=0;i<p.count;i++){
  const v=new Vector3().fromBufferAttribute(p,i).applyMatrix4(headMesh.matrixWorld)
  if(Math.abs(v.x)<.25&&v.z>.35)chin.push(v.y)
 }
 assert.ok(chin.length>20)
 assert.ok(opening.max.y<Math.min(...chin)-.05,'front wrap rests below the front chin surface')
})

test('Siru has shaded apricot ear folds and both puppy noses fit their muzzle',()=>{
 for(const side of ['L','R']){
  const ear=jindo.getObjectByName('Siru_folded_ear_'+side)
  const color=ear.geometry.attributes.color
  let inner=0,outer=0
  for(let i=0;i<color.count;i++){
   if(color.getX(i)-color.getZ(i)>.111)inner++
   if(color.getZ(i)>.66)outer++
  }
  assert.ok(inner>15&&outer>inner,'a white border around a warm inner fold')
 }
 for(const scene of [rado,jindo]){
  const nose=box(scene.getObjectByName('Body_material_14'))
  const gap=Math.abs(scene.getObjectByName('LabradorEyeL').position.x-scene.getObjectByName('LabradorEyeR').position.x)
  const ratio=nose.getSize(new Vector3()).x/gap
  assert.ok(scene===rado?ratio>.40&&ratio<.43:ratio>.37&&ratio<.40,'compact felt nose relative to pupil spacing')
  const center=nose.getCenter(new Vector3())
  const hit=new Raycaster(new Vector3(center.x,center.y,4),new Vector3(0,0,-1)).intersectObject(scene.getObjectByName('Body_material_3'),true)[0]
  assert.ok(hit&&nose.min.z<hit.point.z&&nose.max.z>hit.point.z,'nose is mounted into the muzzle')
 }
})

test('Uyeo has rigid level frames in front of both eyes with pads resting on the muzzle',()=>{
 const head=fox.getObjectByName('Head_•_cream_cheek_mask'),ray=new Raycaster()
 const left=box(fox.getObjectByName('Spectacle_rim_L')).getCenter(new Vector3())
 const right=box(fox.getObjectByName('Spectacle_rim_R')).getCenter(new Vector3())
 assert.ok(Math.abs(left.y-right.y)<.001&&Math.abs(left.z-right.z)<.001)
 for(const side of ['L','R']){
  const rim=fox.getObjectByName('Spectacle_rim_'+side),position=rim.geometry.attributes.position
  const centre=box(rim).getCenter(new Vector3()),eye=box(fox.getObjectByName('Eye_'+side))
  assert.ok(centre.z>eye.max.z+.015&&centre.z<eye.max.z+.05)
  assert.ok(Math.abs(centre.y-eye.getCenter(new Vector3()).y)<.004)
  for(let i=0;i<position.count;i+=19){
   const p=new Vector3().fromBufferAttribute(position,i).applyMatrix4(rim.matrixWorld)
   ray.set(new Vector3(p.x,p.y,4),new Vector3(0,0,-1))
   const hit=ray.intersectObject(head,true)[0]
   assert.ok(hit,'rim remains over the face')
   assert.ok(p.z-hit.point.z>.045&&p.z-hit.point.z<.34,'rigid rim clears the raised cheeks')
   const plane=p.z+.285*(Math.abs(p.x)-.425)+.223*(p.y-2.46)
   assert.ok(Math.abs(plane-centre.z)<.027,'only the wire thickness extends outside the lens plane')
  }
  for(const prefix of ['Temple_','Spectacle_hinge_','Spectacle_hinge_screw_','Spectacle_nose_pad_','Spectacle_pad_support_']){
   const detail=fox.getObjectByName(prefix+side)
   assert.ok(detail,prefix+side);assert.equal(bathAccessory(detail,'fox'),true)
  }
  const pad=box(fox.getObjectByName('Spectacle_nose_pad_'+side)),c=pad.getCenter(new Vector3())
  ray.set(new Vector3(c.x,c.y,4),new Vector3(0,0,-1))
  const hit=ray.intersectObject(head,true)[0]
  assert.ok(hit&&Math.abs(pad.min.z-hit.point.z)<.025,'nose pad rests on the face')
 }
})

test('temples connect to the hinges and reach their intended ear folds',()=>{
 for(const [scene,rims,arms,hinges] of [
  [fox,'Spectacle_rim_','Temple_','Spectacle_hinge_'],
  [rado,'Rado_crown_sunglass_rim_','Rado_crown_sunglass_temple_','Rado_crown_sunglass_hinge_']
 ]){
  const sides=['L','R'].map(side=>{
   const arm=scene.getObjectByName(arms+side),pivot=scene.getObjectByName(hinges+side)
   assert.equal(bathAccessory(pivot,scene===fox?'fox':'labrador'),true)
   const rim=box(scene.getObjectByName(rims+side)),hinge=box(pivot),p=arm.geometry.attributes.position
   const centres=[],points=[]
   for(let i=0;i<p.count;i++)points.push(new Vector3().fromBufferAttribute(p,i).applyMatrix4(arm.matrixWorld))
   assert.ok(points.some(v=>rim.containsPoint(v))&&points.some(v=>hinge.containsPoint(v)))
   if(scene===rado){
    const bounds=box(arm)
    assert.ok(bounds.min.z>0&&bounds.min.y<3.15,'the short temple ends at the ear rather than crossing the nape')
    for(const y of [3.11,3.17,3.23,3.29,3.35]){
     const section=points.filter(v=>Math.abs(v.y-y)<.032)
     assert.ok(section.length,'continuous downturned arm')
     centres.push(new Box3().setFromPoints(section).getCenter(new Vector3()))
    }
    return centres
   }
   for(const z of [.22,.10,0,-.10,-.2,-.3,-.40]){
    const section=points.filter(v=>Math.abs(v.z-z)<.035)
    assert.ok(section.length,'no gap along the arm')
    centres.push(new Box3().setFromPoints(section).getCenter(new Vector3()))
   }
   const heights=centres.slice(0,4).map(c=>c.y)
   assert.ok(Math.max(...heights)-Math.min(...heights)<.08,'smooth line to the ear')
   assert.ok(centres.at(-1).y<centres[2].y-.12,'tip hooks behind the ear')
   return centres
  })
  sides[0].forEach((p,i)=>assert.ok(p.setX(-p.x).distanceTo(sides[1][i])<.009,'mirrored fit'))
 }
})

function worldPoints(mesh){
 const p=mesh.geometry.attributes.position,points=[]
 for(let i=0;i<p.count;i++)points.push(new Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld).toArray().map(v=>v.toFixed(5)).join(','))
 return [...new Set(points)].sort()
}
test('both rabbit bellies use the original continuous torso without an offset plate',()=>{
 const expected=worldPoints(sourceRabbit.getObjectByName('Pear_body'))
 for(const scene of [ore,oat]){
  assert.equal(scene.getObjectByName('Oat_cream_tummy'),undefined)
  assert.equal(scene.getObjectByName('Ivory_bib'),undefined)
  assert.deepEqual(worldPoints(scene.getObjectByName('Pear_body')),expected,'belly marking never changes or duplicates the body surface')
 }
 const white=ore.getObjectByName('Pear_body').material,beige=oat.getObjectByName('Pear_body').material
 assert.deepEqual(white.color.toArray(),[1,1,1]);assert.equal(white.map,null)
 assert.ok(beige.map,'cream marking is embedded as torso color')
 assert.ok(white.roughness>=.98&&beige.roughness>=.98,'both coats stay matte')
})
