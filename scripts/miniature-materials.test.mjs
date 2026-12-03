import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import {miniatureMaterial} from '../src/miniatureMaterials.js'
import {upholstery} from '../src/cafeUpholstery.js'
import {miniatureModel} from '../src/miniatureModel.js'
import {cushionDimple} from '../src/seatDetails.js'

test('cushion tailoring depresses the centre without moving the perimeter or underside',()=>{
 const g=new THREE.BufferGeometry()
 g.setAttribute('position',new THREE.Float32BufferAttribute([0,.2,0,.6,.2,0,0,-.2,0],3))
 cushionDimple(g,[1.2,.4,.96],.018)
 const p=g.attributes.position
 assert.ok(p.getY(0)<.19&&p.getY(0)>.18)
 assert.ok(Math.abs(p.getY(1)-.2)<1e-7)
 assert.ok(Math.abs(p.getY(2)+.2)<1e-7)
 for(const v of g.attributes.normal.array)assert.ok(Number.isFinite(v))
})

test('surface finishes share small filtered maps and reusable materials',()=>{
 const wood=miniatureMaterial('#69503a'),ceramic=miniatureMaterial('#eee3cf','ceramic')
 assert.equal(wood,miniatureMaterial('#69503a'))
 assert.equal(wood.bumpMap,miniatureMaterial('#bb9988').bumpMap)
 assert.notEqual(wood.bumpMap,ceramic.bumpMap)
 assert.ok(ceramic.roughness<wood.roughness)
 assert.ok(ceramic.clearcoat>wood.clearcoat)
 for(const m of [wood,ceramic,upholstery('#eee3cf'),upholstery('#642b3b','velvet'),upholstery('#eee3cf','plush')]){
  assert.ok(m.bumpMap.image.width<=128)
  assert.equal(m.bumpMap.generateMipmaps,true)
  assert.equal(m.bumpMap.minFilter,THREE.LinearMipmapLinearFilter)
  assert.ok(m.bumpScale<=.004)
 }
 assert.equal(upholstery('#eee3cf','plush'),upholstery('#eee3cf','plush'))
 assert.notEqual(upholstery('#eee3cf').bumpMap,upholstery('#eee3cf','plush').bumpMap)
})

test('Blender finish adapter preserves original assets, geometry and placement',()=>{
 const scene=new THREE.Group(),original=new THREE.MeshStandardMaterial({color:'#654321'})
 original.name='Oiled walnut'
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(2,1,3),original)
 mesh.position.set(3,2,1);scene.add(mesh)
 const adapted=miniatureModel(scene),result=adapted.children[0]
 assert.equal(mesh.material,original)
 assert.equal(original.name,'Oiled walnut')
 assert.equal(result.geometry,mesh.geometry)
 assert.deepEqual(result.position.toArray(),mesh.position.toArray())
 assert.equal(result.material.userData.miniatureKind,'wood')
 assert.equal(result.material.color.getHexString(),original.color.getHexString())
 assert.equal(result.material,miniatureModel(scene).children[0].material)
 assert.equal(result.castShadow,true)
})

test('adapter preserves image labels, transparency and unclassified materials',()=>{
 const group=new THREE.Group()
 const label=new THREE.MeshStandardMaterial({map:new THREE.Texture()});label.name='Warm linen'
 const glass=new THREE.MeshStandardMaterial({transparent:true});glass.name='Warm cream fabric'
 const brass=new THREE.MeshStandardMaterial({metalness:.7});brass.name='Aged brass'
 group.add(new THREE.Mesh(new THREE.BoxGeometry(),[label,glass,brass]))
 assert.deepEqual(miniatureModel(group).children[0].material,[label,glass,brass])
})

test('goods distinguish plush toys, knit scarves, ceramic statues and resin magnets',()=>{
 for(const [name,kind] of [['ScarfSnowman','plush'],['ReadingGhost','ceramic'],['MeltedMagnet','resin']]){
  const group=new THREE.Group();group.name=name
  const fabric=new THREE.MeshStandardMaterial();fabric.name='Warm cream fabric'
  const knit=new THREE.MeshStandardMaterial();knit.name='Olive knit'
  group.add(new THREE.Mesh(new THREE.BoxGeometry(),[fabric,knit]))
  const [body,scarf]=miniatureModel(group,{goods:true}).children[0].material
  assert.equal(body.userData.miniatureKind,kind)
  assert.equal(scarf.userData.miniatureKind,'knit')
  assert.equal(fabric.name,'Warm cream fabric')
 }
})
