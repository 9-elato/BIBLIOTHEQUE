import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import * as THREE from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {prepareAtticModel as before} from './atticModel-before.audit.js'
import {prepareAtticModel as after,disposeAtticModel} from '../src/atticModel.js'
const b=await readFile('public/models/starlight_attic.glb'),{scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
const textures=Object.fromEntries(['wood','fabric','wallpaper','roof','chalk'].map(n=>[n,new THREE.Texture()]))
const clone=THREE.Material.prototype.clone;let clones=0
THREE.Material.prototype.clone=function(){clones++;return clone.call(this)}
const old=before(scene,textures),oldCount=clones;clones=0
const next=after(scene,textures),newCount=clones
THREE.Material.prototype.clone=clone
const meshMap=m=>{const result=new Map();m.traverse(o=>{if(o.isMesh)result.set(o.name,o)});return result}
const oldMeshes=meshMap(old),newMeshes=meshMap(next)
for(const [name,a] of oldMeshes){
 const b=newMeshes.get(name),ma=a.material.toJSON(),mb=b.material.toJSON();delete ma.uuid;delete mb.uuid
 assert.deepEqual(mb,ma,name+' material')
 assert.equal(b.visible,a.visible,name+' visibility')
 assert.deepEqual(b.matrix.toArray(),a.matrix.toArray(),name+' matrix')
 for(const key of Object.keys(a.geometry.attributes))assert.deepEqual(b.geometry.attributes[key].array,a.geometry.attributes[key].array,name+' '+key)
}
console.log(JSON.stringify({meshes:oldMeshes.size,beforeClones:oldCount,afterClones:newCount,finalMaterialsAndGeometry:'identical'}))
