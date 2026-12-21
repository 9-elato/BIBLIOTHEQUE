import {CHARACTER_PROFILES} from '../src/avatarCharacters.js'
import React from 'react'
import {build} from 'esbuild'
import {readFile,mkdir,mkdtemp,writeFile,rm} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import {Texture} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mountBookcase,visibleMeshes} from './bookcase-harness.mjs'

// Mount the actual avatar JSX and advance its production useFrame callbacks.
// Only browser model loading is replaced by the same GLTFLoader reading disk.
export async function avatarHarness(){
 const output=path.resolve('outputs');await mkdir(output,{recursive:true})
 const folder=await mkdtemp(path.join(output,'avatar-motion-test-'))
 const file=path.join(folder,'runtime.mjs')
 globalThis.__avatarAuditModels=new Map()
 const loader=new GLTFLoader().register(()=>({name:'audit-image-placeholder',loadTexture:()=>Promise.resolve(new Texture())}))
 for(const {model} of CHARACTER_PROFILES){
  const filename=model.split('/').pop().replace('.glb','')
  const bytes=await readFile(`public/models/${filename}.glb`)
  globalThis.__avatarAuditModels.set(filename+'.glb',await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),''))
 }
 await build({stdin:{contents:"export {holdDrink} from './src/cafeDrink.js'; export {default as fox} from './src/FoxAvatar.jsx'; export {default as rabbit} from './src/FoxAvatar.jsx'; export {default as ghost} from './src/GhostGLB.jsx'; export {default as labrador,default as jindo} from './src/LabradorAvatar.jsx'; export {default as noa} from './src/GhostGLB.jsx'; export {default as saha,default as oat} from './src/FoxAvatar.jsx';",resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent',define:{'import.meta.env.BASE_URL':'"/"'},plugins:[{name:'local-avatar-models',setup(b){b.onLoad({filter:/[\\/]useLibraryModel\.[jt]sx?$/},()=>({contents:"export function useLibraryModel(url){return globalThis.__avatarAuditModels.get(url.split('/').pop())}",loader:'js'}))}}]})
 const components=await import(pathToFileURL(file).href+'?t='+Date.now())
 return {
  async mount(character,initialPose={},book=null,drink=null){
   components.holdDrink(drink)
   const savedStorage=globalThis.localStorage
   globalThis.localStorage={getItem:key=>key==='mll-cinema-kit'?JSON.stringify({popcorn:true,cola:true,blanket:false}):null}
   const pose={current:initialPose},moving={current:false},player={current:{x:-24,z:12,level:0}},Component=components[character]
   function Actor({volume=book}){return React.createElement('group',{name:'Audit facing',rotation:[0,Math.PI,0,'YXZ']},React.createElement(Component,{character,pose,moving,player,book:volume}))}
   const mounted=await mountBookcase(Actor,{}, {browser:true})
   let time=0
   const step=(next=pose.current,frames=180)=>{
    pose.current=next
    const facing=mounted.scene.getObjectByName('Audit facing')
    facing.rotation.x=next.recline||0
    facing.rotation.y=Math.PI+(next.yaw||0)
    for(let i=0;i<frames;i++){time+=1/60;mounted.advance(time)}
    mounted.scene.updateMatrixWorld(true)
   }
   step(initialPose)
   return {...mounted,pose,moving,step,holdDrink:components.holdDrink,async dispose(){await mounted.dispose();globalThis.localStorage=savedStorage}}
  },
  async dispose(){delete globalThis.__avatarAuditModels;await rm(folder,{recursive:true,force:true})},
 }
}

export async function exportAvatarScene(scene,file){
 scene.updateMatrixWorld(true)
 const meshes=visibleMeshes(scene).filter(n=>n.geometry?.attributes.position).map(n=>{
  const m=Array.isArray(n.material)?n.material[0]:n.material
  return {name:n.name,position:Array.from(n.geometry.attributes.position.array),normal:n.geometry.attributes.normal?Array.from(n.geometry.attributes.normal.array):null,index:n.geometry.index?Array.from(n.geometry.index.array):null,color:n.geometry.attributes.color?Array.from(n.geometry.attributes.color.array):null,matrixWorld:n.matrixWorld.toArray(),material:{color:m.color?.toArray()||[.8,.8,.8],roughness:m.roughness??1,metalness:m.metalness??0,opacity:m.opacity,specularIntensity:m.specularIntensity??1,vertexColors:m.vertexColors}}
 })
 await writeFile(file,JSON.stringify({note:'Production avatar JSX geometry and poses. Embedded texture images are omitted; base material colors retained.',meshes}))
}
