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
const [fox,rado,jindo]=await Promise.all(['fox_librarian','labrador_arsenal','jindo_ufc'].map(load))

test('small glossy dog eyes are inset into the satin face and crown glasses stay removable',()=>{
 for(const [id,scene] of [['labrador',rado],['jindo',jindo]]){
  const model=prepareLabrador(scene,id);model.copy.updateMatrixWorld(true)
  const head=model.copy.getObjectByName('Body_material_3')
  for(const {node} of model.eyes){
   const box=new Box3().setFromObject(node,true),c=box.getCenter(new Vector3())
   const hit=new Raycaster(new Vector3(c.x,c.y,3),new Vector3(0,0,-1)).intersectObject(head,true)[0]
   assert.ok(hit&&box.max.z-hit.point.z>0&&box.max.z-hit.point.z<.025,'small visible eye dome')
   assert.ok(box.min.z<hit.point.z,'eye base stays inside the face')
   assert.ok(node.material.roughness>=.24&&node.material.roughness<=.35)
   assert.ok(node.material.specularIntensity>.5&&node.material.specularIntensity<1)
  }
  const glasses=[];model.copy.traverse(o=>{if(o.name.startsWith('Rado_crown_sunglass'))glasses.push(o)})
  assert.equal(glasses.length,id==='labrador'?11:0)
  for(const o of glasses){assert.equal(o.userData.avatarRemovable,true);assert.ok(new Box3().setFromObject(o,true).min.y>new Box3().setFromObject(model.eyes[0].node,true).max.y,'glasses above eyes')}
  disposeLabrador(model)
 }
})

test('Rado has the broader retriever muzzle and Jindo has the longer tapered profile',()=>{
 const nose=scene=>new Box3().setFromObject(scene.getObjectByName('Body_material_14'),true)
 const a=nose(rado),b=nose(jindo)
 assert.ok(b.max.z>a.max.z+.06&&b.max.z<1.31&&a.max.z>1.10)
 assert.ok(a.getSize(new Vector3()).x>b.getSize(new Vector3()).x*1.27)
 const cheek=(scene,y)=>new Raycaster(new Vector3(0,y,4),new Vector3(0,0,-1)).intersectObject(scene.getObjectByName('Body_material_3'))[0].point.z
 assert.ok(cheek(jindo,2.41)>cheek(rado,2.41)+.09)
 assert.ok(cheek(jindo,2.41)-cheek(jindo,2.7)>.15)
 const tail=scene=>new Box3().setFromObject(scene.getObjectByName('LabradorTail'),true)
 assert.ok(tail(jindo).max.y>tail(rado).max.y+.7)
})

test('Jindo has a compact rear curl and a lowered fabric hood with attached cords',()=>{
 const tailBounds=new Box3().setFromObject(jindo.getObjectByName('LabradorTail')),tail=tailBounds.getSize(new Vector3())
 assert.ok(tail.x>.65&&tail.x<1.05&&tail.z>.70,'compact curl rises behind the body')
 assert.ok(Math.abs(tailBounds.getCenter(new Vector3()).x)<.20,'tail no longer wraps around one hip')
 const hood=jindo.getObjectByName('Jindo_lowered_hood_pouch'),size=new Box3().setFromObject(hood).getSize(new Vector3())
 assert.ok(size.x>1.30&&size.x<1.55&&size.y>.60,'soft rear pouch stays inside the shoulder span')
 const rim=jindo.getObjectByName('Jindo_hood_rolled_rim'),rimPoints=[]
 rim.traverse(n=>{if(n.isMesh){const p=n.geometry.attributes.position;for(let i=0;i<p.count;i++)rimPoints.push(new Vector3().fromBufferAttribute(p,i).applyMatrix4(n.matrixWorld))}})
 const front=rimPoints.filter(p=>p.z>.35),back=rimPoints.filter(p=>p.z<-.35)
 assert.ok(Math.max(...front.map(p=>p.y))<1.70,'front hood opening is low rather than a rigid neck ring')
 assert.ok(Math.max(...back.map(p=>p.y))>1.82,'fabric rises behind the neck')
 jindo.traverse(n=>{if(!n.isMesh||!n.name.startsWith('Hood_drawstring_eyelet'))return
  const center=new Box3().setFromObject(n).getCenter(new Vector3())
  assert.ok(Math.min(...rimPoints.map(p=>p.distanceTo(center)))<.04,'cord eyelet is sewn into the hood rim')
 })
})

test('Rado sleeve trim covers the mitten at the cuff instead of clipping into it',()=>{
 for(const side of ['L','R'])for(const height of [1.26,1.27,1.29])for(const offset of [.75,.85,.92,1.02]){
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
function normalizedShape(mesh){
 const positions=mesh.geometry.attributes.position,points=[]
 // Eye placement follows the curved cheek normal; compare the intrinsic
 // contour independently of that intended mounting rotation.
 for(let i=0;i<positions.count;i++)points.push(new Vector3().fromBufferAttribute(positions,i))
 const bounds=new Box3().setFromPoints(points),center=bounds.getCenter(new Vector3()),size=bounds.getSize(new Vector3())
 return [...new Set(points.map(p=>p.sub(center).divide(size).toArray().map(v=>v.toFixed(3).replace('-0.000','0.000')).join(',')))].sort()
}

test('both dog eyes share the rounded fox contour, rather than only matching its dimensions',()=>{
 const expected=normalizedShape(fox.getObjectByName('Eye_L'))
 for(const scene of [rado,jindo])for(const side of ['L','R']){
  assert.deepEqual(normalizedShape(scene.getObjectByName('LabradorEye'+side)),expected)
 }
})

test('ear roots share surface positions and smooth normals with the head',()=>{
 for(const [scene,prefix] of [[rado,'Rado_floppy_ear_'],[jindo,'Jindo_upright_ear_']]){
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

test('designer toys keep cream floppy ears and rounded ivory triangular ears',()=>{
 assert.equal(rado.getObjectByName('Body_material_3').material.color.getHexString(),'f3ddbb')
 assert.equal(jindo.getObjectByName('Body_material_3').material.color.getHexString(),'fffdf7')
 for(const side of ['L','R']){
  const floppy=rado.getObjectByName('Rado_floppy_ear_'+side),upright=jindo.getObjectByName('Jindo_upright_ear_'+side)
  const f=new Box3().setFromObject(floppy),u=new Box3().setFromObject(upright)
  const face=new Box3().setFromObject(jindo.getObjectByName('Body_material_3'))
  const color=floppy.geometry.attributes.color,coat=rado.getObjectByName('Body_material_3').material.color
  assert.ok(color,'folded ear has a soft baked color gradient')
  let lightest=0,darkest=1
  for(let i=0;i<color.count;i++){const value=color.getX(i)*floppy.material.color.r/coat.r;lightest=Math.max(lightest,value);darkest=Math.min(darkest,value)}
  assert.ok(lightest>.99&&lightest<1.01&&darkest>.70&&darkest<.90,'ear folds have visible warm shading while keeping a seamless cream border')
  assert.equal(upright.material.color.getHexString(),'fffdf7')
  assert.ok(f.min.y<2.12&&f.max.y<3.40,'Labrador ears fold from the upper head and hang along the cheeks')
  assert.ok(f.getSize(new Vector3()).z>.80,'Labrador ear has a broad side silhouette')
  assert.ok(u.getSize(new Vector3()).z>.50,'Jindo ear has thickness from the side')
  assert.ok(u.max.y>face.max.y+.30&&u.min.y<face.max.y-.35,'Jindo ears stand up with roots inside the head')
  const p=upright.geometry.attributes.position,tip=[]
  for(let i=0;i<p.count;i++){
   const v=new Vector3().fromBufferAttribute(p,i).applyMatrix4(upright.matrixWorld)
   if(v.y>u.max.y-.10)tip.push(v)
  }
  const tipWidth=new Box3().setFromPoints(tip).getSize(new Vector3()).x
  assert.ok(tipWidth>.13&&tipWidth<u.getSize(new Vector3()).x*.60,'Jindo has a rounded triangular corner, not a needle tip')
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
  assert.ok(coat.roughness>.55&&coat.roughness<.75,'smooth matte vinyl catches a restrained highlight')
  assert.equal(coat.normalMap,null,'toy skin has no fur or grain texture')
  assert.ok(new Box3().setFromObject(scene.getObjectByName('Dog_belly')).max.y<1.8,'no old cut head fragments protrude through the collar')
 }
})

test('head, body, arms and tails retain balanced companion proportions in all views',()=>{
 for(const scene of [rado,jindo]){
  const head=new Box3().setFromObject(scene.getObjectByName('Body_material_3'))
  const torso=new Box3().setFromObject(scene.getObjectByName('Body_material_6'))
  const foot=new Box3().setFromObject(scene.getObjectByName('LabradorLegL'))
  const headHeight=head.max.y-head.min.y,bodyHeight=head.min.y-foot.min.y
  assert.ok(headHeight/bodyHeight>.90&&headHeight/bodyHeight<1.12,'head and body are close in height')
  for(const side of ['L','R']){
   const arm=new Box3().setFromObject(scene.getObjectByName('Arm'+side+'_material_0'))
   assert.ok(arm.min.y>torso.min.y+.25&&arm.max.y<torso.max.y+.05,'paws rest beside the waist')
   assert.ok(arm.getSize(new Vector3()).y/bodyHeight>.32&&arm.getSize(new Vector3()).y/bodyHeight<.45)
  }
  const tail=new Box3().setFromObject(scene.getObjectByName('LabradorTail'))
  assert.ok(tail.min.y<bodyHeight*.5&&tail.max.y<head.min.y+.20,'tail stays attached below the neck')
  scene.getObjectByName('LabradorTail').traverse(o=>{
   if(!o.isMesh)return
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

test('tailored sleeves and Jindo wristband follow the arms through walking and reading',()=>{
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
   const foot=scene.getObjectByName('Leg'+side+'_material_0'),bounds=new Box3().setFromObject(foot)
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
