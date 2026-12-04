import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {unlink} from 'node:fs/promises'
import {build} from 'esbuild'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {Texture,Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {CHARACTER_PROFILES,characterProfile,savedCharacter,isGhostFamily,isRabbitFamily,isDogFamily,isFoxFamily} from '../src/avatarCharacters.js'
import {stampVisit,normalizeMembership} from '../src/cafeMembership.js'
import {DAYBED_SUPPORT,daybedHeight,DAYBED_QUILT_TOP} from '../src/daybedContact.js'

const loader=new GLTFLoader().register(()=>({name:'cast-test-texture',loadTexture:()=>Promise.resolve(new Texture())}))
async function load(id){const b=readFileSync('public/'+characterProfile(id).model);const {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');scene.updateMatrixWorld(true);return scene}

test('all eight identities retain selections, correct rigs and dated membership stamps',()=>{
 assert.deepEqual(CHARACTER_PROFILES.map(p=>p.name),['여백','누아','우여','사하','라도','진도','오레','오트'])
 let record={visits:[]}
 CHARACTER_PROFILES.forEach((profile,i)=>{
  assert.equal(savedCharacter(profile.id),profile.id)
  assert.equal(Number(isGhostFamily(profile.id))+Number(isDogFamily(profile.id))+Number(isFoxFamily(profile.id)),1)
  record=stampVisit(record,new Date(`2026-12-${String(i+1).padStart(2,'0')}T01:00:00Z`),profile.id)
  const png=readFileSync(`public/characters/${profile.id}.png`)
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
 })
 const restored=normalizeMembership(JSON.parse(JSON.stringify(record)))
 assert.deepEqual(Object.values(restored.stamps).map(s=>s.character),CHARACTER_PROFILES.map(p=>p.id))
 assert.equal(isRabbitFamily('oat'),true)
 assert.equal(savedCharacter('removed-avatar'),'ghost')
})

test('new characters carry their approved silhouettes, colors and attached props',async()=>{
 const [noa,saha,jindo,oat,ore]=await Promise.all(['noa','saha','jindo','oat','rabbit'].map(load))
 const sheet=noa.getObjectByName('GHOST_OnePiece_Sheet'),eye=noa.getObjectByName('GHOST_Eye_L')
 assert.ok(Math.max(...sheet.material.color.toArray())<.04,'Noa has charcoal fabric')
 assert.ok(Math.min(...eye.material.color.toArray())>.65,'Noa has ivory eyes')
 assert.ok(saha.getObjectByName('Saha_neck_camera'))
 assert.equal(saha.getObjectByName('Bridge'),undefined,'Saha has no inherited glasses')
 const ear=new Box3().setFromObject(saha.getObjectByName('Sculpted_ear_L')).getSize(new Vector3())
 assert.ok(ear.y>1.6&&ear.x>1.2,'large fennec ears')
 for(const name of ['Jindo_UFC_red_patch','Jindo_UFC_lettering','Jindo_curled_tail','Jindo_upright_ear_L','Jindo_upright_ear_R'])assert.ok(jindo.getObjectByName(name),name)
 assert.equal(jindo.getObjectByName('Jindo_red_wristband').parent.name,'LabradorArmL','wristband follows the anatomical right arm')
 for(const id of ['LabradorFootball','Body_material_0','Body_material_1','Body_material_9'])assert.equal(jindo.getObjectByName(id),undefined)
 assert.equal(oat.getObjectByName('Oat_cream_tummy'),undefined,'belly color is part of the torso, not an offset plate')
 assert.ok(oat.getObjectByName('Pear_body').material.map,'cream belly is painted on the same beige torso')
 const bent=new Box3().setFromObject(oat.getObjectByName('Sculpted_ear_R')),upright=new Box3().setFromObject(oat.getObjectByName('Sculpted_ear_L'))
 assert.ok(bent.max.y<upright.max.y-.25,'one ear is folded')
 assert.equal(oat.getObjectByName('CHARACTER_ROOT').userData.expression,'mild pout')
 assert.equal(ore.getObjectByName('CHARACTER_ROOT').userData.expression,'quiet, stoic; small level mouth')
 for(const scene of [oat,ore]){
  scene.traverse(n=>{if(n.userData.rabbitCoat&&n.isMesh){assert.ok(n.material.roughness>=.96);assert.equal(n.material.metalness,0);assert.ok(!n.userData.rabbitFur)}})
  for(const side of ['L','R']){const lens=scene.getObjectByName('Rabbit_sunglasses_lens_'+side);assert.equal(lens.material.transparent,false);assert.ok(Math.max(...lens.material.color.toArray())<.005)}
 }
})

test('every character has measured seated support through the entire daybed recline',()=>{
 for(const {id} of CHARACTER_PROFILES){
  assert.ok(DAYBED_SUPPORT[id]?.length>4,id)
  for(let i=0;i<=90;i++){
   const angle=i*Math.PI/180,h=daybedHeight(angle,id)
   const bottom=Math.min(...DAYBED_SUPPORT[id].map(([y,z])=>h+y*Math.cos(angle)+z*Math.sin(angle)))
   assert.ok(Math.abs(bottom-DAYBED_QUILT_TOP-.015)<1e-8,id)
  }
 }
})

test('character picker renders eight accessible choices and the selected personality and tastes',async()=>{
 const outfile=path.resolve(`outputs/character-picker-test-${process.pid}.mjs`)
 try{
  await build({stdin:{contents:"import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import Picker from './src/CharacterPicker.jsx';export const render=id=>renderToStaticMarkup(React.createElement(Picker,{character:id,onChange:()=>{}}));",resolveDir:process.cwd()},outfile,bundle:true,platform:'node',format:'esm',external:['react','react-dom/server'],loader:{'.css':'empty'},define:{'import.meta.env.BASE_URL':'"/BIBLIOTHEQUE/"'},logLevel:'silent'})
  const {render}=await import(pathToFileURL(outfile))
  for(const profile of CHARACTER_PROFILES){
   const html=render(profile.id)
   assert.equal((html.match(/<button /g)||[]).length,8)
   assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1)
   assert.ok(html.includes(profile.personality))
   for(const taste of profile.tastes)assert.ok(html.includes(taste))
   assert.ok(html.includes('/BIBLIOTHEQUE/characters/'+profile.id+'.png'))
  }
 }finally{await unlink(outfile).catch(()=>{})}
})
