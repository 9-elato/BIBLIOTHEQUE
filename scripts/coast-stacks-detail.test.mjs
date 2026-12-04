import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Vector3,Texture,Raycaster} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {coastRibbonGeometry,SHORE_RIM} from '../src/coastRibbon.js'
import {WING_FURNITURE} from '../src/stacksLayout.js'
import {movePlayer,walkHeight} from '../src/navigation.js'
import {BASEMENT_HEIGHT} from '../src/basementLayout.js'
import {VERANDA_DOOR_Z} from '../src/doorMotion.js'
import {REST_SHELL_SOLIDS} from '../src/loungeRestLayout.js'
const world={end:45,gateReady:true,entranceOpen:true}

test('coastal ribbon closes every inlet side with one continuous, submerged mesh',()=>{
 const g=coastRibbonGeometry('#819269'),p=g.attributes.position,edges=new Map(),idx=g.index.array
 for(let i=0;i<idx.length;i+=3)for(const [a,b] of [[idx[i],idx[i+1]],[idx[i+1],idx[i+2]],[idx[i+2],idx[i]]]){const key=[Math.min(a,b),Math.max(a,b)].join(',');edges.set(key,(edges.get(key)||0)+1)}
 assert.equal([...edges.values()].filter(n=>n===1).length,2*(p.count/21-1)+40,'no holes inside the cliff strip')
 for(const [x,z] of SHORE_RIM){let found=false;for(let i=0;i<p.count;i+=21)if(Math.abs(p.getX(i)-x)<1e-5&&Math.abs(p.getZ(i)-z)<1e-5)found=true;assert.ok(found,'ground corner joined')}
 for(let i=0;i<p.count;i+=21){assert.ok(Math.abs(p.getY(i)+.07)<1e-5);assert.ok(p.getY(i+20)<-7.193)}
 assert.ok([...g.attributes.normal.array].every(Number.isFinite))
 for(let i=0;i<p.count;i++)if(p.getX(i)>-20&&p.getX(i)<-10)assert.ok(p.getZ(i)>-17,'central open sea remains free of cliffs')
 g.dispose()
})

test('Blender wing seats fit their collision footprints and support the sitting height',async()=>{
 const data=readFileSync('public/models/stacks_seating.glb'),loader=new GLTFLoader().register(()=>({name:'texture',loadTexture:()=>Promise.resolve(new Texture())}))
 const {scene}=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');scene.updateMatrixWorld(true)
 for(const f of WING_FURNITURE){
  const root=scene.getObjectByName(f.id);assert.ok(root)
  const box=new Box3().setFromObject(root,true)
  assert.ok(box.min.y>=-.001,'grounded feet')
  assert.ok(box.min.x>=-f.w/2-.015&&box.max.x<=f.w/2+.015,'width fits '+f.id)
  assert.ok(box.min.z>=-f.d/2-.015&&box.max.z<=f.d/2+.015,'depth fits '+f.id)
  const hits=new Raycaster(new Vector3(0,2,.1),new Vector3(0,-1,0),0,3).intersectObject(root,true)
  assert.ok(hits.length&&Math.abs(hits[0].point.y-f.height)<.045,'seat anchor contact '+f.id)
  assert.equal(walkHeight(world.end+f.x,f.z,0,world),null,'furniture remains solid')
 }
 assert.ok(scene.getObjectByName('desk-chair'))
})

test('basement exterior wall blocks the overlapping spring walk region without closing the garden route',()=>{
 const p=movePlayer({x:25.6,z:6.4,level:BASEMENT_HEIGHT},1.4,0,world)
 assert.ok(p.x<25.8,'cannot pass through east lounge wall')
 const q=movePlayer({x:25.6,z:10.3,level:BASEMENT_HEIGHT},1.4,0,world)
 assert.ok(q.x>26.8,'open path beyond wall remains usable')
 for(const [x,z] of [[26.1,6.4],[7.3,1], [18,-6.7]])assert.equal(walkHeight(x,z,BASEMENT_HEIGHT,world),null)
})

test('sliding veranda door clears wall panelling throughout its travel',()=>{
 const wall=REST_SHELL_SOLIDS.find(s=>s.id==='lounge-north-trim-west')
 assert.ok(VERANDA_DOOR_Z-.06>wall.rect[3]+.03)
})
