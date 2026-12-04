import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {readFile,mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {Texture,Vector3,Raycaster} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mountBookcase} from './bookcase-harness.mjs'
import {SEATS,startSitting,startStanding,advanceSeating} from '../src/seating.js'
import {walkHeight,movePlayer} from '../src/navigation.js'
import {findClickPath} from '../src/clickNavigation.js'
import {interactionAt} from '../src/interactions.js'
import {ATTIC_TELESCOPE,atticX} from '../src/atticLayout.js'
import {CHARACTER_PROFILES} from '../src/avatarCharacters.js'
const world={end:45,gateReady:true,entranceOpen:true},level=10.6
const bytes=await readFile('public/models/attic_furnishings.glb')
const source=(await new GLTFLoader().register(()=>({name:'image-stub',loadTexture:()=>Promise.resolve(new Texture())})).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene
globalThis.__atticReviewSource=source
const dir=await mkdtemp(path.resolve('outputs/attic-spatial-')),file=path.join(dir,'runtime.mjs')
after(async()=>{delete globalThis.__atticReviewSource;await rm(dir,{recursive:true,force:true})})
await build({stdin:{contents:"export {AtticDetails} from './src/RoomDetails.jsx';export {default as AtticFurnishings} from './src/AtticFurnishings.jsx';export {setInteractionWorld} from './src/interactionReach.js'",resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent',define:{'import.meta.env.BASE_URL':'"/"'},plugins:[{name:'disk-model',setup(b){b.onLoad({filter:/[\\/]useLibraryModel\.[jt]sx?$/},()=>({contents:'export function useLibraryModel(){return {scene:globalThis.__atticReviewSource}}',loader:'js'}))}}]})
const {AtticDetails,AtticFurnishings,setInteractionWorld}=await import(pathToFileURL(file).href)

test('production trim leaves the relocated doorway and rear window physically open',async()=>{
 const m=await mountBookcase(AtticDetails,{time:'evening'})
 try{
  for(const y of [.2,.6,1.2,1.8,2.4,2.9])for(const z of [3.12,3.7,4.28]){
   const ray=new Raycaster(new Vector3(-15.6+3.4,level+y,z),new Vector3(1,0,0),0,1.2)
   assert.equal(ray.intersectObjects(m.scene.children,true).length,0,`door ${y},${z}`)
  }
  for(const x of [-1,0,1]){
   const ray=new Raycaster(new Vector3(-15.6+x,level+3.5,-6),new Vector3(0,0,-1),0,1)
   assert.equal(ray.intersectObjects(m.scene.children,true).length,0,'legacy wall blocks rear window')
  }
 }finally{await m.dispose()}
})

test('rebuilt Blender furniture leaves the doorway free and fittings reach their supporting walls',()=>{
 source.updateMatrixWorld(true)
 for(const y of [.3,.7,1.2,1.8,2.15,2.8])for(const z of [3.12,3.7,4.28]){
  const ray=new Raycaster(new Vector3(3.4,y,z),new Vector3(1,0,0),0,1.2)
  assert.equal(ray.intersectObjects(source.children,true).length,0,`furnishing across door ${y},${z}`)
 }
 const v=new Vector3(),mount=[] ,chalk=[]
 source.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
  if(v.y>1.9&&v.y<2.4&&v.z>5&&v.z<5.3&&v.x>3.7)mount.push(v.x)
  if(v.y>1.7&&v.y<3.9&&v.z<-2.2&&v.z>-5.25&&v.x<-3.8)chalk.push(v.x)
 }})
 assert.ok(Math.max(...mount)>=4.064,'wall sconce backing reaches east plaster')
 assert.ok(Math.min(...chalk)<=-4.044,'chalkboard backing reaches west plaster')
})

test('all attic and terrace seats support approach, sitting and standing for every character',()=>{
 const start={x:atticX(-12.2),z:3.7,level}
 for(const seat of SEATS.filter(s=>s.level===level)){
  assert.ok(findClickPath(start,{...seat.entry,level},world),seat.id+' approach path')
  assert.ok(findClickPath({...seat.entry,level},start,world),seat.id+' exit path')
  for(const {id:character} of CHARACTER_PROFILES){
   let state=startSitting({...seat.entry,level,yaw:0,bodyYaw:0,character},seat,world),result
   assert.ok(state,seat.id+'/'+character)
   for(let i=0;i<180&&state.phase!=='seated';i++)state=advanceSeating(state,1/60,world).seating
   assert.equal(state.phase,'seated')
   if(seat.id==='attic-daybed'){
    state={...state,posture:'lying'}
    for(let i=0;i<180;i++){result=advanceSeating(state,1/60,world);state=result.seating;assert.ok(Number.isFinite(result.pose.y))}
    assert.ok(state.recline>1.56)
   }
   state=startStanding(state,world);assert.equal(state.exitBlocked,false)
   for(let i=0;i<360&&state;i++){result=advanceSeating(state,1/60,world);state=result.seating}
   assert.equal(state,null,seat.id+' stand');assert.equal(walkHeight(result.pose.x,result.pose.z,level,world),level)
  }
 }
})

test('walls, tent fabric and deck guards stop movement while the tent centre stays open',()=>{
 for(const localX of [-2,0,2]){
  const p={x:atticX(-15.6+localX),z:5.6,level}
  const q=movePlayer(p,0,6,world);assert.ok(Math.abs(q.z-11.6)<.02)
  const back=movePlayer(q,0,-6,world);assert.ok(Math.abs(back.z-5.6)<.02)
 }
 for(const side of [-1,1]){
  const p={x:atticX(-15.6+side*2),z:8,level},q=movePlayer(p,side*4,0,world)
  assert.ok(side<0?q.x>atticX(-15.6-3.7):q.x<atticX(-15.6+3.7),'tent fabric')
 }
 for(const [x,z] of [[-19.9,-5],[-11.3,-1],[-15.6,-6.8]])assert.equal(walkHeight(atticX(x),z,level,world),null)
})

test('telescope is reachable through E/mobile action, but not from another floor or terrace',()=>{
 const p={x:ATTIC_TELESCOPE.x,z:3.7,level}
 assert.equal(walkHeight(p.x,p.z,level,world),level)
 assert.equal(interactionAt(p,{world})?.type,'telescope')
 for(const q of [{...p,level:7.2},{...p,z:8.5},{...p,x:p.x+5}])assert.notEqual(interactionAt(q,{world})?.type,'telescope')
})

test('clicking the real telescope opens observation only within reach',async()=>{
 const opened=[],m=await mountBookcase(AtticFurnishings,{onExperience:k=>opened.push(k)},{browser:true})
 try{
  const ray=new Raycaster(new Vector3(-1.65,1.4,3.5),new Vector3(0,0,1),0,2),hit=ray.intersectObjects(m.scene.children,true)[0]
  assert.ok(hit,'actual telescope mesh hit')
  let target=hit.object;while(target&&!target.__r3f?.handlers?.onClick)target=target.parent
  assert.ok(target)
  const event={...hit,eventObject:target,stopPropagation(){}}
  setInteractionWorld({x:-1.65,z:3.5,level:0},m.scene);target.__r3f.handlers.onClick(event)
  assert.deepEqual(opened,['telescope'])
  setInteractionWorld({x:20,z:3.5,level:0},m.scene);target.__r3f.handlers.onClick(event)
  assert.equal(opened.length,1)
 }finally{await m.dispose()}
})
