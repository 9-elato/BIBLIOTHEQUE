import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Texture,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {atticX,ATTIC_TERRACE_BOUNDS} from '../src/atticLayout.js'
import {walkHeight,movePlayer} from '../src/navigation.js'
import {findClickPath} from '../src/clickNavigation.js'
import {atticWindowGeometry,ATTIC_WINDOW} from '../src/atticWindow.js'
import {prepareLabrador,disposeLabrador} from '../src/labradorMotion.js'
import {prepareAtticModel,disposeAtticModel} from '../src/atticModel.js'
import {miniatureModel} from '../src/miniatureModel.js'
import {READING_SOFA,BOOKBAR_ROOM} from '../src/readingLoungeLayout.js'
import {TERRACE_MODEL_SOLIDS} from '../src/terraceFurnitureBounds.js'
import {ATTIC_DECK_FLOORS,ATTIC_DECK_PLANKS,ATTIC_SILL_RECT} from '../src/floorSurfaces.js'
import cfg from '../src/atticRenovation.json' with {type:'json'}
import bounds from '../src/generated/atticFurnishingBounds.json' with {type:'json'}
const world={end:45,entranceOpen:true,gateReady:true},level=10.6
const overlap=(a,b)=>Math.max(0,Math.min(a[1],b[1])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[2],b[2]))
const loader=new GLTFLoader().register(()=>({name:'geometry-only',loadTexture:()=>Promise.resolve(new Texture())}))
async function model(name){const b=readFileSync('public/models/'+name+'.glb');return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene}

test('new attic furniture clusters are separate, contained and blocked on their real footprints',()=>{
 const solid=bounds.filter(b=>['daybed','attic-bedside','attic-0','attic-1','attic-shelves','attic-cabinet','attic-telescope','attic-desk'].includes(b.id))
 for(let i=0;i<solid.length;i++){
  const a=solid[i];assert.ok(a.rect[0]>-4&&a.rect[1]<4&&a.rect[2]>-6.3&&a.rect[3]<5.2,a.id)
  assert.equal(walkHeight(atticX((a.rect[0]+a.rect[1])/2-15.6),(a.rect[2]+a.rect[3])/2,level,world),null,a.id)
  for(const b of solid.slice(i+1))assert.equal(overlap(a.rect,b.rect),0,a.id+' / '+b.id)
 }
 assert.ok(bounds.reduce((n,b)=>n+b.parts,0)>200,'furniture includes books, seams, handles, mugs and lights')
})
test('tent leaves a continuous two-way passage and extended terrace remains reachable',()=>{
 for(const localX of [-.7,.7]){
  let p={x:atticX(localX-15.6),z:5.6,level}
  for(const z of [6.6,8,10.5,11.5,10.5,8,5.6]){const q=movePlayer(p,0,z-p.z,world);assert.ok(Math.abs(q.z-z)<.02);p=q}
 }
 assert.ok(findClickPath({x:atticX(-15.6),z:5.6,level},{x:atticX(-17),z:13.4,level},world))
 assert.ok(ATTIC_TERRACE_BOUNDS[3]>14)
 for(const f of TERRACE_MODEL_SOLIDS)assert.ok(f.rect[3]<cfg.deckFront-.25,f.id)
 const pieces=[...ATTIC_DECK_FLOORS,ATTIC_SILL_RECT]
 for(let i=0;i<pieces.length;i++)for(const b of pieces.slice(i+1))assert.ok(overlap(pieces[i],b)<1e-8)
 for(const {rect} of ATTIC_DECK_PLANKS)assert.equal(overlap(rect,ATTIC_SILL_RECT),0)
})
test('legacy attic furniture and west opaque wall do not duplicate the rebuilt furnishings or window',async()=>{
 const source=await model('starlight_attic'),textures=Object.fromEntries(['wood','fabric','wallpaper','roof','chalk'].map(n=>[n,new Texture()])),copy=prepareAtticModel(source,textures)
 copy.traverse(o=>{if(o.isMesh&&/^(DAYBED|BEANBAG|BOOKCASE|BOOK_|ARCHIVE|LAMP|PROJECTOR|TELESCOPE)/.test(o.name))assert.equal(o.visible,false,o.name)})
 const frames=[];copy.traverse(o=>{if(o.isMesh&&/^WINDOW/.test(o.name)){frames.push(o);assert.equal(o.visible,false,'loaded frame remains: '+o.name)}})
 assert.ok(frames.length>=6,'covers loader-sanitized mullions, sill, crossbar and lintel')
 const west=copy.getObjectByName('WALL_·_plaster_long_side_-1');assert.ok(west);assert.equal(west.visible,false)
 disposeAtticModel(copy);Object.values(textures).forEach(t=>t.dispose())
})

test('rebuilt attic fabric, leather, pottery and book pages receive miniature finishes',async()=>{
 const source=await model('attic_furnishings'),copy=miniatureModel(source),kinds=new Set()
 copy.traverse(o=>{if(o.isMesh){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(m.userData.miniatureKind)kinds.add(m.userData.miniatureKind)})}})
 for(const kind of ['linen','leather','ceramic','paper','wood','plush','knit'])assert.ok(kinds.has(kind),kind)
 source.traverse(o=>{if(o.isMesh)assert.equal(o.material.userData.miniatureKind,undefined,'cached source must stay unchanged')})
})
test('roof and wall share the same window vertices and UVs at the fold',()=>{
 const g=atticWindowGeometry(),p=g.attributes.position,indices=[...g.index.array]
 assert.equal(p.count,6);assert.equal(indices.filter(i=>i===1).length,3);assert.equal(indices.filter(i=>i===4).length,3)
 assert.ok(Math.abs(p.getY(0)*1.25-1.7)<1e-6)
 assert.equal(p.getX(0),p.getX(1));assert.ok(p.getY(2)>p.getY(1));assert.ok(p.getZ(3)>p.getZ(0))
 g.dispose()
})
test('Labrador eyes and nose retain restrained gloss without mutating cached source materials',async()=>{
 const source=await model('labrador_arsenal'),nose=source.getObjectByName('Body_material_14'),before=nose.material.toJSON(),prepared=prepareLabrador(source)
 for(const name of ['LabradorEyeL','LabradorEyeR','Body_material_14']){
  const m=prepared.copy.getObjectByName(name).material
  assert.ok(m.roughness>=.24&&m.roughness<=.50);assert.ok(m.specularIntensity>0&&m.specularIntensity<1);assert.equal(m.metalness,0);assert.equal(m.clearcoat,0)
 }
 assert.ok(prepared.copy.getObjectByName('LabradorEyeL').material.roughness<prepared.copy.getObjectByName('Body_material_14').material.roughness,'nose is less glossy than the eyes')
 assert.deepEqual(nose.material.toJSON(),before);disposeLabrador(prepared)
})
test('kotatsu rug and blanket share burgundy while retaining distinct pile and knit finishes',async()=>{
 const copy=miniatureModel(await model('bookbar_furniture')),found=[]
 copy.traverse(o=>{if(o.isMesh&&/Burgundy_(plush|quilt)/.test(o.name))found.push(o.material)})
 assert.equal(found.length,2);assert.equal(found[0].color.getHex(),found[1].color.getHex())
 assert.deepEqual(new Set(found.map(m=>m.userData.miniatureKind)),new Set(['plush','knit']))
 assert.ok((BOOKBAR_ROOM[1]-BOOKBAR_ROOM[0])*(BOOKBAR_ROOM[3]-BOOKBAR_ROOM[2])>1.7*7.6*10.2)
 assert.ok(READING_SOFA.length>12)
})
