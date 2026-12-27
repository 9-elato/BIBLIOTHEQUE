import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Group,Texture,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {prepareLabrador,animateLabrador,disposeLabrador} from '../src/labradorMotion.js'
import {updateDogGarments} from '../src/dogGarments.js'
import {savedCharacter,characterProfile} from '../src/avatarCharacters.js'

const id=savedCharacter('jindo')
const bytes=readFileSync('public/'+characterProfile(id).model)
const loader=new GLTFLoader().register(()=>({name:'siru-tests',loadTexture:()=>Promise.resolve(new Texture())}))
const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
const bounds=node=>new Box3().setFromObject(node,true)
const prepare=()=>prepareLabrador(scene,id)

test('Siru keeps the saved white dog, its wardrobe and a small mobile mesh budget',()=>{
 assert.equal(id,'jindo')
 assert.equal(characterProfile(id).name,'시루')
 const m=prepare()
 try{
  const get=n=>m.copy.getObjectByName(n)
  const head=bounds(get('Body_material_3')),all=bounds(m.copy),height=all.max.y-all.min.y
  const width=head.max.x-head.min.x,span=m.eyes[1].node.position.x*m.scale*2
  assert.ok(height>1.5&&height<1.62)
  assert.ok(width/height>.47&&width/height<.53)
  assert.ok((all.max.y-head.min.y)/height>.47&&(all.max.y-head.min.y)/height<.51)
  assert.ok(span/width>.36&&span/width<.4)
  for(const e of m.eyes){
   const eyeWidth=bounds(e.node).getSize(new Vector3()).x
   assert.ok(eyeWidth/span>.26&&eyeWidth/span<.30)
  }
  const sign=get('Jindo_UFC_red_patch')
  assert.ok(sign.material.color.r>sign.material.color.b*4&&get('Jindo_UFC_lettering'))
  assert.ok(get('Paw_pads_L')&&get('Paw_pads_R'))
  let triangles=0,calls=0
  m.copy.traverse(o=>{if(o.isMesh){triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;calls++}})
  assert.ok(triangles<65000&&calls<65&&bytes.length<3_200_000)
  assert.ok(m.siru.tufts.every(o=>!o.castShadow))
 }finally{disposeLabrador(m)}
})

test('Siru glances before tilting, blinks at irregular intervals and keeps both ear seams fixed',()=>{
 const m=prepare(),head=m.siru.head
 try{
  const blinks=[]
  let closed=false,max=0,min=0,lead=false
  for(let frame=0;frame<60*24;frame++){
   const time=frame/60
   animateLabrador(m,time,1/60,false,false,0)
   const e=m.eyes[0],blink=e.top.morphTargetInfluences[0]>.8
   if(blink&&!closed)blinks.push(time)
   closed=blink
   if(blink)assert.ok(e.node.scale.y<.22&&e.bottom.morphTargetInfluences[0]>.8)
   max=Math.max(max,head.rotation.z);min=Math.min(min,head.rotation.z)
   if(time<2.05&&Math.abs(e.node.position.x-e.position.x)>.001&&Math.abs(head.rotation.z)<.001)lead=true
   assert.ok(Math.abs(m.siru.body.rotation.z)<1e-7)
   assert.ok(Math.abs(m.siru.plume.morphTargetInfluences[0])<1)
  }
  assert.ok(lead&&max>.25&&max<.32&&min<-.35&&min>-.44)
  assert.ok(blinks.length>=4)
  for(let i=1;i<blinks.length;i++)assert.ok(blinks[i]-blinks[i-1]>=3&&blinks[i]-blinks[i-1]<=7)
  const key=v=>v.toArray().map(x=>x.toFixed(5)).join(',')
  const surface=m.copy.getObjectByName('Body_material_3').geometry.attributes.position
  const seams=new Set(Array.from({length:surface.count},(_,i)=>key(new Vector3().fromBufferAttribute(surface,i))))
  for(const e of m.eyes){
   const g=e.ear.geometry
   let count=0
   for(let i=0;i<g.attributes.position.count;i++){
    if(!seams.has(key(new Vector3().fromBufferAttribute(g.attributes.position,i))))continue
    assert.ok(new Vector3().fromBufferAttribute(g.morphAttributes.position[0],i).length()<.00001)
    count++
   }
   assert.ok(count>20)
  }
 }finally{disposeLabrador(m)}
})

test('Siru locks alternating footfalls to the floor on a straight and gentle turn at 30/60 Hz',()=>{
 for(const [fps,speed,curve] of [[60,3.6,0],[30,3.6,.45],[60,6.4,0]]){
  const m=prepare(),root=new Group(),player={x:0,z:0,bodyYaw:0}
  root.add(m.copy)
  const anchors=[null,null],pins=[0,0],heights=[0,0]
  try{
   for(let step=0;step<fps*1.5;step++){
    if(step){
     player.bodyYaw+=curve/fps
     player.x-=Math.sin(player.bodyYaw)*speed/fps;player.z-=Math.cos(player.bodyYaw)*speed/fps
    }
    root.position.set(player.x,0,player.z);root.rotation.y=player.bodyYaw+Math.PI
    animateLabrador(m,step/fps,1/fps,true,false,0,0,0,null,player)
    root.updateMatrixWorld(true)
    for(const [i,leg] of [m.parts.LegL,m.parts.LegR].entries()){
     const y=bounds(leg.node).min.y
     assert.ok(y>=-.00001,`sole below floor by ${-y}`)
     heights[i]=Math.max(heights[i],y)
     if(!leg.planted){anchors[i]=null;continue}
     const pad=new Vector3(0,-.591,.12).applyMatrix4(leg.node.matrixWorld)
     assert.ok(Math.abs(y)<.00001)
     if(anchors[i]){
      assert.ok(anchors[i].distanceTo(pad)<.00001,'the same toe stays planted')
      pins[i]++
     }
     anchors[i]=pad
    }
   }
   assert.ok(pins.every(i=>i>=5)&&heights.every(h=>h>.10))
   for(let i=0;i<120;i++)animateLabrador(m,2+i/60,1/60,false,false,0,0,0,null,player)
   for(const leg of [m.parts.LegL,m.parts.LegR])assert.ok(leg.node.position.distanceTo(leg.position)<.00001)
  }finally{disposeLabrador(m)}
 }
})

test('Siru’s layered hood and drawstrings follow motion while the chest patch stays sewn down',()=>{
 const m=prepare()
 try{
  const items=m.garments.pieces,find=name=>items.find(p=>p.mesh.name===name)
  const cord=find('Hood_drawstring_L'),rim=find('Jindo_hood_rolled_rim'),patch=find('Jindo_UFC_red_patch')
  const capture=p=>Array.from(p.geometry.attributes.position.array)
  const old=[cord,rim,patch].map(capture)
  for(let i=0;i<20;i++){
   animateLabrador(m,i/60,1/60,true,false,0)
   updateDogGarments(m,i/60,1/60,{},true)
  }
  for(const [i,p] of [cord,rim].entries())assert.ok(capture(p).some((x,j)=>Math.abs(x-old[i][j])>.0005))
  assert.deepEqual(capture(patch),old[2])
  assert.notEqual(m.siru.curl.morphTargetInfluences[0],m.siru.curl.morphTargetInfluences[1])
 }finally{disposeLabrador(m)}
})
