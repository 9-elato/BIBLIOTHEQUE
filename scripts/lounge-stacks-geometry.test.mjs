import {MARU_Z,maruZ} from '../src/seaWalk.js'
import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm,readFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {Raycaster,Vector3,Mesh,BoxGeometry,MeshBasicMaterial,Texture,Matrix4} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mountBookcase,clickables} from './bookcase-harness.mjs'
import {SOFAS,makeStacks} from '../src/layout.js'
import {makeLadders} from '../src/ladderSystem.js'
import {BOOKBAR_ROOM} from '../src/readingLoungeLayout.js'
import {LOUNGE_TRAY} from '../src/loungeRestLayout.js'
import {SEATS} from '../src/seating.js'
const dir=await mkdtemp(path.resolve('outputs/lounge-geometry-')),file=path.join(dir,'runtime.mjs')
after(()=>{delete globalThis.__stacksReviewModel;return rm(dir,{recursive:true,force:true})})
const nook=await readFile('public/models/reading_nook.glb')
globalThis.__stacksReviewModel=(await new GLTFLoader().register(()=>({name:'test-images',loadTexture:()=>Promise.resolve(new Texture())})).parseAsync(nook.buffer.slice(nook.byteOffset,nook.byteOffset+nook.byteLength),'')).scene
await build({stdin:{contents:"export {default as LoungeRoom} from './src/LoungeRoom.jsx';export {default as LoungeBlanket} from './src/LoungeBlanket.jsx';export {Ladder,default as TallStacks} from './src/TallStacks.jsx';export {setInteractionWorld} from './src/interactionReach.js'",resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent',define:{'import.meta.env.BASE_URL':'"/"'},plugins:[{name:'local-model',setup(b){b.onLoad({filter:/[\\/]useLibraryModel\.[jt]sx?$/},()=>({contents:'export function useLibraryModel(){return {scene:globalThis.__stacksReviewModel}}',loader:'js'}))}}]})
const {LoungeRoom,LoungeBlanket,Ladder,TallStacks,setInteractionWorld}=await import(pathToFileURL(file).href)
const context=Object.fromEntries(['beginPath','moveTo','lineTo','stroke','save','translate','rotate','restore','ellipse','fill','arc','bezierCurveTo','quadraticCurveTo'].map(k=>[k,()=>{}]))
context.createLinearGradient=()=>({addColorStop(){}})
const ray=(scene,p,d,far)=>new Raycaster(new Vector3(...p),new Vector3(...d),0,far).intersectObjects(scene.children,true)

test('lounge production geometry: doorway stays open, ceilings are above all seats and trays support their cups',async()=>{
 const m=await mountBookcase(LoungeRoom,{time:'evening',weather:'rain',event:'winter'},{context})
 try{
  for(const y of [.3,.8,1.4,1.9,2.4])for(const x of [-10.65,-10.2,-9.75])
   assert.equal(ray(m.scene,[x,y,-5.8],[0,0,-1],1.6).length,0,'doorway obstructed')
  for(const seat of SEATS.filter(s=>s.id.startsWith('lounge-'))){
   const hit=ray(m.scene,[seat.anchor.x,2.5,seat.anchor.z],[0,1,0],5)[0]
   assert.ok(hit&&hit.point.y>7,'ceiling clearance '+seat.id)
  }
  for(const sofa of SOFAS)for(let i=0;i<sofa.seats;i++){
   const side=(i-(sofa.seats-1)/2)*.72,front=LOUNGE_TRAY.front-.13
   const x=sofa.x+Math.cos(sofa.turn)*side+Math.sin(sofa.turn)*front,z=sofa.z-Math.sin(sofa.turn)*side+Math.cos(sofa.turn)*front
   const hit=ray(m.scene,[x,.75,z],[0,-1,0],.3)[0]
   assert.ok(hit&&Math.abs(hit.point.y-LOUNGE_TRAY.top)<.015,'tray surface')
  }
 }finally{await m.dispose()}
})

test('lounge blanket and stacks ladder clicks require proximity and an unobstructed view',async()=>{
 for(const kind of ['blanket','ladder']){
  let picked=0;const item={x:15.1,z:-3.85,min:14.1,max:16.1,moving:false,target:15.1}
  const m=await mountBookcase(kind==='blanket'?LoungeBlanket:Ladder,kind==='blanket'?{onClick:()=>picked++}:{item})
  try{
   const target=clickables(m.scene)[0],point=kind==='blanket'?new Vector3(-16.8,.24,-1.8):new Vector3(15.1,.5,-3.85)
   const e={point,eventObject:target,object:target.children[0],stopPropagation(){}}
   const player={x:point.x,z:point.z+1.2,level:0}
   setInteractionWorld({...player,x:player.x+15},m.scene);target.__r3f.handlers.onClick(e)
   assert.equal(kind==='blanket'?picked:item.moving,kind==='blanket'?0:false,'distant click')
   const wall=new Mesh(new BoxGeometry(2,3,.1),new MeshBasicMaterial());wall.position.set(point.x,1,point.z+.6);m.scene.add(wall);m.scene.updateMatrixWorld(true)
   setInteractionWorld(player,m.scene);target.__r3f.handlers.onClick(e)
   assert.equal(kind==='blanket'?picked:item.moving,kind==='blanket'?0:false,'through wall')
   m.scene.remove(wall);wall.geometry.dispose();wall.material.dispose();target.__r3f.handlers.onClick(e)
   assert.equal(kind==='blanket'?picked:item.moving,kind==='blanket'?1:true,'near clear click')
  }finally{await m.dispose()}
 }
})

test('sea Blender model: cushion contacts and table height agree with seating and tea support',async()=>{
 const bytes=await readFile('public/models/veranda_furniture.glb')
 const source=(await new GLTFLoader().register(()=>({name:'test-images',loadTexture:()=>Promise.resolve(new Texture())})).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene
 source.position.z=MARU_Z
 source.updateMatrixWorld(true)
 for(const seat of SEATS.filter(s=>s.id.startsWith('veranda-'))){
  const surface=ray(source,[seat.anchor.x,.8,seat.anchor.z],[0,-1,0],1)[0]
  assert.ok(surface&&surface.point.y>=seat.height&&surface.point.y-seat.height<.05,'cushion contact '+seat.id)
  assert.equal(ray(source,[seat.entry.x,.4,seat.entry.z],[0,1,0],2).length,0,'approach obstruction')
 }
 const top=ray(source,[-15,1,maruZ(-11)],[0,-1,0],1)[0]
 assert.ok(top&&Math.abs(top.point.y-.5)<.01,'tea set supported at y=.5')
})

test('stacks production meshes and book instances stay below the upstairs floor',async()=>{
 const layout=makeStacks([]),m=await mountBookcase(TallStacks,{layout,ladders:makeLadders(layout),time:'evening',weather:'rain'},{context})
 try{
  const p=new Vector3(),instance=new Matrix4(),matrix=new Matrix4(),violations=[]
  const [left,right,back,front]=BOOKBAR_ROOM
  m.scene.traverseVisible(o=>{
   if(!o.isMesh)return
   const attr=o.geometry.attributes.position
   for(let n=0;n<(o.isInstancedMesh?o.count:1);n++){
    if(o.isInstancedMesh){o.getMatrixAt(n,instance);matrix.multiplyMatrices(o.matrixWorld,instance)}else matrix.copy(o.matrixWorld)
    for(let i=0;i<attr.count;i++){
     p.fromBufferAttribute(attr,i).applyMatrix4(matrix)
     if(p.x>left&&p.x<right&&p.z>back&&p.z<front&&p.y>=6.94&&violations.length<8)violations.push({mesh:o.name,x:p.x,y:p.y,z:p.z})
    }
   }
  })
  assert.deepEqual(violations,[],'lower shelves / ladder / windows penetrate bookbar floor')
 }finally{await m.dispose()}
})
