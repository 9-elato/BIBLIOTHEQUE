import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Vector3,Texture,Matrix3,Raycaster} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {prepareLabrador,animateLabrador,disposeLabrador} from '../src/labradorMotion.js'

const loader=new GLTFLoader().register(()=>({name:'dog-reference-texture',loadTexture:()=>Promise.resolve(new Texture())}))
async function load(stem){
 const data=readFileSync(`public/models/${stem}.glb`)
 const {scene}=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
 scene.updateMatrixWorld(true)
 return scene
}
const [rado,jindo]=await Promise.all(['labrador_arsenal','jindo_ufc'].map(load))

test('small glossy dog eyes are inset into the satin face and crown glasses stay removable',()=>{
 for(const [id,scene] of [['labrador',rado],['jindo',jindo]]){
  const model=prepareLabrador(scene,id);model.copy.updateMatrixWorld(true)
  const head=model.copy.getObjectByName('Body_material_3')
  for(const {node} of model.eyes){
   const box=new Box3().setFromObject(node,true),c=box.getCenter(new Vector3())
   const hit=new Raycaster(new Vector3(c.x,c.y,3),new Vector3(0,0,-1)).intersectObject(head,true)[0]
   assert.ok(hit&&box.max.z-hit.point.z>0&&box.max.z-hit.point.z<.039,'small visible eye dome')
   assert.ok(box.min.z<hit.point.z,'eye base stays inside the face')
   assert.ok(node.material.roughness>=.20&&node.material.roughness<=.35)
   assert.ok(node.material.specularIntensity>.5&&node.material.specularIntensity<1)
  }
  const glasses=[];model.copy.traverse(o=>{if(o.name.startsWith('Rado_crown_sunglass'))glasses.push(o)})
  assert.equal(glasses.length,id==='labrador'?11:0)
  for(const o of glasses){assert.equal(o.userData.avatarRemovable,true);assert.ok(new Box3().setFromObject(o,true).min.y>new Box3().setFromObject(model.eyes[0].node,true).max.y,'glasses above eyes')}
  disposeLabrador(model)
 }
})

test('both puppies have a broad stop, a short nose and a distinct lower jaw',()=>{
 for(const scene of [rado,jindo]){
  const nose=new Box3().setFromObject(scene.getObjectByName('Body_material_14'),true)
  const cheek=(x,y)=>new Raycaster(new Vector3(x,y,4),new Vector3(0,0,-1)).intersectObject(scene.getObjectByName('Body_material_3'))[0].point.z
  const span=nose.max.z-cheek(0,2.70)
  assert.ok(span>.25&&span<.43)
  assert.ok(cheek(.19,2.24)>nose.max.z-.16,'paired muzzle pads keep their volume')
  assert.ok(cheek(0,2.04)>cheek(0,2.70)+.115,'round chin projects beyond forehead')
 }
 const tail=scene=>new Box3().setFromObject(scene.getObjectByName('LabradorTail'),true)
 assert.ok(tail(jindo).max.y>tail(rado).max.y+.28)
})

test('Siru has a compact rear curl and a lowered fabric hood with attached cords',()=>{
 const tailBounds=new Box3().setFromObject(jindo.getObjectByName('LabradorTail'),true),tail=tailBounds.getSize(new Vector3())
 assert.ok(tail.x>.65&&tail.x<1.05&&tail.z>.70,'compact curl rises behind the body')
 assert.ok(Math.abs(tailBounds.getCenter(new Vector3()).x)<.20,'tail no longer wraps around one hip')
 const hood=jindo.getObjectByName('Jindo_lowered_hood_pouch'),size=new Box3().setFromObject(hood).getSize(new Vector3())
 assert.ok(size.x>1.30&&size.x<1.55&&size.y>.60,'soft rear pouch stays inside the shoulder span')
 const rim=jindo.getObjectByName('Jindo_hood_rolled_rim'),rimPoints=[]
 rim.traverse(n=>{if(n.isMesh){const p=n.geometry.attributes.position;for(let i=0;i<p.count;i++)rimPoints.push(new Vector3().fromBufferAttribute(p,i).applyMatrix4(n.matrixWorld))}})
 const front=rimPoints.filter(p=>p.z>.35),back=rimPoints.filter(p=>p.z<-.35)
 assert.ok(Math.min(...front.map(p=>p.y))+.17<Math.max(...back.map(p=>p.y)),'hood slopes to a V above the strings')
 assert.ok(Math.max(...back.map(p=>p.y))>1.82,'fabric rises behind the neck')
 jindo.traverse(n=>{if(!n.isMesh||!n.name.startsWith('Hood_drawstring_eyelet'))return
  const center=new Box3().setFromObject(n).getCenter(new Vector3())
  assert.ok(Math.min(...rimPoints.map(p=>p.distanceTo(center)))<.04,'cord eyelet is sewn into the hood rim')
 })
})

test('Rado sleeve trim covers the mitten at the cuff instead of clipping into it',()=>{
 for(const side of ['L','R'])for(const dy of [-.009,0,.009])for(const offset of [.702,.76,.84,.914]){
  const height=1.16+.30*(offset-.806)+dy
  const x=offset*(side==='L'?-1:1),ray=new Raycaster(new Vector3(x,height,4),new Vector3(0,0,-1))
  const skin=ray.intersectObject(rado.getObjectByName('Arm'+side+'_material_0'),true)[0]
  const trim=ray.intersectObject(rado.getObjectByName('Arsenal_red_sleeve_cuff_'+side),true)[0]
  assert.ok(skin&&trim)
  assert.ok(trim.point.z-skin.point.z>.008,'red trim has visible clearance over the hand')
 }
})

test('sleeve roots overlap the actual torso surface without detached shoulder caps',()=>{
 const ray=new Raycaster(),v=new Vector3()
 for(const [scene,prefix] of [[rado,'Arsenal_white_sleeve_'],[jindo,'Jindo_sweatshirt_sleeve_']]){
  const shirt=scene.getObjectByName('Body_material_6')
  for(const side of ['L','R']){
   const sleeve=scene.getObjectByName(prefix+side),p=sleeve.geometry.attributes.position
   let overlap=0
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(sleeve.matrixWorld)
    if(v.y<1.54||v.y>1.70||Math.abs(v.x)>.65)continue
    ray.set(new Vector3(v.x,v.y,4),new Vector3(0,0,-1))
    const hits=ray.intersectObject(shirt,false)
    if(hits.length>=2&&v.z<=hits[0].point.z&&v.z>=hits.at(-1).point.z)overlap++
   }
   assert.ok(overlap>10,`${prefix}${side}: attached shoulder has ${overlap} embedded vertices`)
  }
 }
})
test('inset eyes have a dark core, warm iris and an animated lash margin',()=>{
 for(const scene of [rado,jindo])for(const side of ['L','R']){
  const eye=scene.getObjectByName('LabradorEye'+side)
  const a=eye.geometry.attributes.color
  const reds=Array.from({length:a.count},(_,i)=>a.getX(i))
  assert.ok(Math.min(...reds)<.01&&Math.max(...reds)>.045)
  assert.ok(scene.getObjectByName('Upper_eyelid_'+side).morphTargetDictionary.Close===0)
 }
})

test('ear roots share surface positions and smooth normals with the head',()=>{
 for(const [scene,prefix] of [[rado,'Rado_floppy_ear_'],[jindo,'Siru_folded_ear_']]){
  const head=scene.getObjectByName('Body_material_3'),points=new Map()
  function samples(mesh){
   const p=mesh.geometry.attributes.position,n=mesh.geometry.attributes.normal,m=new Matrix3().getNormalMatrix(mesh.matrixWorld),out=[]
   for(let i=0;i<p.count;i++){
    const v=new Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld)
    out.push([v.toArray().map(x=>x.toFixed(5)).join(','),new Vector3().fromBufferAttribute(n,i).applyMatrix3(m).normalize()])
   }
   return out
  }
  for(const [key,normal] of samples(head))points.set(key,normal)
  for(const side of ['L','R']){
   let shared=0
   for(const [key,normal] of samples(scene.getObjectByName(prefix+side))){
    if(!points.has(key))continue
    shared++;assert.ok(points.get(key).dot(normal)>.999,'ear/head border has no hard lighting seam')
   }
   assert.ok(shared>20,'ear is joined to the head, not a detached overlapping lobe')
  }
 }
})

test('hoodie pocket and UFC patch follow the chest surface with a small sewn-on thickness',()=>{
 const shirt=jindo.getObjectByName('Body_material_6'),ray=new Raycaster()
 for(const [name,maxGap] of [['Jindo_UFC_red_patch',.040],['Jindo_kangaroo_pocket',.060]]){
  const object=jindo.getObjectByName(name),p=object.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   const v=new Vector3().fromBufferAttribute(p,i).applyMatrix4(object.matrixWorld)
   ray.set(new Vector3(v.x,v.y,4),new Vector3(0,0,-1))
   const hit=ray.intersectObject(shirt,false)[0]
   assert.ok(hit,'cloth lies over the sweatshirt')
   const gap=v.z-hit.point.z
   assert.ok(gap>=-.003&&gap<=maxGap,`${name} surface gap ${gap}`)
  }
 }
})

test('the golden coat has hanging ears and Siru has two softly folded ears',()=>{
 for(const side of ['L','R']){
  const floppy=rado.getObjectByName('Rado_floppy_ear_'+side),folded=jindo.getObjectByName('Siru_folded_ear_'+side)
  const f=new Box3().setFromObject(floppy,true),u=new Box3().setFromObject(folded,true)
  const face=new Box3().setFromObject(jindo.getObjectByName('Body_material_3'),true)
  const color=floppy.geometry.attributes.color
  const light=Array.from({length:color.count},(_,i)=>color.getX(i))
  assert.ok(Math.max(...light)>.8&&Math.min(...light)<.50)
  assert.ok(f.min.y<2.12&&f.max.y<3.40,'retriever ears hang along the cheeks')
  assert.ok(f.getSize(new Vector3()).z>.80)
  assert.ok(u.max.y>face.max.y&&u.min.y<face.max.y-.31,'both ear roots meet the skull')
  const p=folded.geometry.attributes.position,tip=[]
  for(let i=0;i<p.count;i++){
   const v=new Vector3().fromBufferAttribute(p,i).applyMatrix4(folded.matrixWorld)
   if(v.z>u.max.z-.054)tip.push(v)
  }
  const lip=new Box3().setFromPoints(tip)
  assert.ok(lip.getSize(new Vector3()).x>.12&&lip.min.y<u.max.y-.18,'rounded tip falls forward from the crest')
  assert.ok(folded.morphTargetDictionary.Fold===0)
  const fp=floppy.geometry.attributes.position,upper=[],middle=[],lower=[]
  for(let i=0;i<fp.count;i++){
   const v=new Vector3().fromBufferAttribute(fp,i).applyMatrix4(floppy.matrixWorld)
   if(v.y>3.12&&v.y<3.26)upper.push(v)
   if(v.y>2.53&&v.y<2.73)middle.push(v)
   if(v.y>2.11&&v.y<2.23)lower.push(v)
  }
  const width=points=>new Box3().setFromPoints(points).getSize(new Vector3()).x
  assert.ok(width(middle)>width(lower)*1.2&&width(middle)>width(upper)*1.15,'Rado ear has a full middle and a softly tapered free end')
 }
 for(const scene of [rado,jindo]){
  const coat=scene.getObjectByName('Body_material_3').material
  assert.ok(coat.roughness>.84&&coat.normalMap&&coat.vertexColors,'matte pile, relief and local occlusion')
  assert.ok(new Box3().setFromObject(scene.getObjectByName('Dog_belly')).max.y<1.8,'no old cut head fragments protrude through the collar')
 }
})

test('head, body, arms and tails retain balanced companion proportions in all views',()=>{
 for(const scene of [rado,jindo]){
  const head=new Box3().setFromObject(scene.getObjectByName('Body_material_3'))
  const torso=new Box3().setFromObject(scene.getObjectByName('Body_material_6'))
  const foot=new Box3().setFromObject(scene.getObjectByName('LabradorLegL'),true)
  const headHeight=head.max.y-head.min.y,bodyHeight=head.min.y-foot.min.y
  assert.ok(headHeight/bodyHeight>.90&&headHeight/bodyHeight<1.12,'head and body are close in height')
  for(const side of ['L','R']){
   const arm=new Box3().setFromObject(scene.getObjectByName('Arm'+side+'_material_0'))
   assert.ok(arm.min.y>torso.min.y+.139&&arm.max.y<torso.max.y+.05,'paws rest beside the waist')
   assert.ok(arm.getSize(new Vector3()).y/bodyHeight>.32&&arm.getSize(new Vector3()).y/bodyHeight<.48)
  }
  const tail=new Box3().setFromObject(scene.getObjectByName('LabradorTail'),true)
  assert.ok(tail.min.y<bodyHeight*.5&&tail.max.y<head.min.y+.20,'tail stays attached below the neck')
  scene.getObjectByName('LabradorTail').traverse(o=>{
   if(!o.isMesh)return
   if(o.name.startsWith('Down_')){
    assert.ok(o.geometry.attributes.color&&o.morphTargetInfluences.length===2)
    return
   }
   assert.equal(o.material,scene.getObjectByName('Body_material_3').material,'tail uses the same matte coat as the head')
   assert.ok(o.geometry.attributes.uv,'tail carries continuous short-coat texture coordinates')
   const p=o.geometry.attributes.position,index=o.geometry.index,a=new Vector3(),b=new Vector3(),c=new Vector3()
   let volume=0
   for(let i=0;i<(index?.count||p.count);i+=3){
    a.fromBufferAttribute(p,index?index.getX(i):i);b.fromBufferAttribute(p,index?index.getX(i+1):i+1);c.fromBufferAttribute(p,index?index.getX(i+2):i+2)
    volume+=a.dot(b.cross(c))/6
   }
   assert.ok(volume>0,'tail faces point outward for correct coat lighting')
  })
 }
})

test('tailored sleeves and Siru wristband follow the arms through walking and reading',()=>{
 for(const [id,scene,prefix] of [['labrador',rado,'Arsenal_white_sleeve_'],['jindo',jindo,'Jindo_sweatshirt_sleeve_']]){
  const model=prepareLabrador(scene,id)
  try{
   for(const side of ['L','R']){
    const sleeve=model.copy.getObjectByName(prefix+side)
    assert.equal(sleeve.parent,model.parts['Arm'+side].node)
    const local=sleeve.matrix.clone()
    animateLabrador(model,.5,1/60,true,true,0)
    model.copy.updateMatrixWorld(true)
    assert.deepEqual(sleeve.matrix.elements,local.elements,'fabric stays attached to the arm')
   }
   if(id==='jindo'){
    assert.equal(model.copy.getObjectByName('Jindo_red_wristband').parent,model.parts.ArmL.node)
    assert.ok(model.copy.getObjectByName('Jindo_UFC_red_patch'))
    assert.ok(model.copy.getObjectByName('Jindo_kangaroo_pocket'))
   }else{
    assert.ok(model.copy.getObjectByName('Arsenal_shield_patch'))
    assert.ok(model.copy.getObjectByName('Arsenal_original_knitted_scarf'))
    assert.ok(model.copy.getObjectByName('Arsenal_original_scarf_fringe'))
    assert.equal(model.copy.getObjectByName('Arsenal_scarf_lettering'),undefined,'original scarf has no added ARSENAL text')
    assert.equal(model.parts.Football,undefined)
   }
  }finally{disposeLabrador(model)}
 }
})

test('toy bodies taper through the shoulders and both rounded feet have stable level soles',()=>{
 for(const scene of [rado,jindo]){
  function slice(mesh,min,max){
   const points=[],p=mesh.geometry.attributes.position
   for(let i=0;i<p.count;i++){
    const v=new Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld)
    if(v.y>=min&&v.y<=max)points.push(v)
   }
   assert.ok(points.length>8,'cross-section is represented by real mesh vertices')
   return new Box3().setFromPoints(points)
  }
  const shirt=scene.getObjectByName('Body_material_6')
  const shoulders=slice(shirt,1.63,1.72),chest=slice(shirt,.95,1.14)
  assert.ok(shoulders.getSize(new Vector3()).x<chest.getSize(new Vector3()).x*.82,'rounded shoulder taper replaces a cylindrical torso')
  const floors=[]
  for(const side of ['L','R']){
   const foot=scene.getObjectByName('Leg'+side+'_material_0'),bounds=new Box3().setFromObject(foot,true)
   floors.push(bounds.min.y)
   const sole=slice(foot,bounds.min.y-.001,bounds.min.y+.001),toe=slice(foot,.10,.34),ankle=slice(foot,.59,.70)
   assert.ok(sole.getSize(new Vector3()).x>.25&&sole.getSize(new Vector3()).z>.25,'broad level sole makes contact rather than balancing on a spherical point')
   assert.ok(toe.max.z>ankle.max.z+.08,'rounded toe extends forward from the short ankle')
  }
  assert.ok(Math.abs(floors[0]-floors[1])<1e-5,'both feet share the same floor height')
  const model=prepareLabrador(scene)
  assert.ok(model.eyes[0].node.material.roughness<model.copy.getObjectByName('Body_material_14').material.roughness)
  assert.ok(model.copy.getObjectByName('Body_material_14').material.roughness<model.copy.getObjectByName('Body_material_3').material.roughness)
  disposeLabrador(model)
 }
})
