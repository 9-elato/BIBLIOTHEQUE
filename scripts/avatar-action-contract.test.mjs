import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Texture} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {avatarActionState,foxSide,FOX_MOVING_PARTS,RABBIT_MOVING_PARTS,bathAccessory} from '../src/avatarActionState.js'
import {isFoxFamily} from '../src/avatarCharacters.js'
const loader=new GLTFLoader().register(()=>({name:'geometry-only',loadTexture:()=>Promise.resolve(new Texture())}))
test('activity priorities release carried props and restore open eyes after meditation',()=>{
 for(const pose of [{bathing:true},{climbing:true},{cinema:true},{quiet:{stage:'writing'}},{ritual:{kind:'tea'}},{ritual:{kind:'meditation',breathing:true}}])assert.equal(avatarActionState(pose).carry,false)
 assert.equal(avatarActionState({ritual:{kind:'meditation',breathing:true}}).eyeRest,1)
 assert.equal(avatarActionState({}).eyeRest,0);assert.equal(avatarActionState({}).carry,true)
})
for(const [character,file] of [['ghost','ghost_avatar'],['fox','fox_librarian'],['rabbit','rabbit_librarian'],['labrador','labrador_arsenal']])test(`${character}: real model has valid eyes, limbs and removable bath accessories`,async()=>{
 const b=readFileSync(`public/models/${file}.glb`),{scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
 const names=character==='rabbit'?RABBIT_MOVING_PARTS:character==='fox'?FOX_MOVING_PARTS:character==='labrador'?['LabradorArmL','LabradorArmR','LabradorLegL','LabradorLegR','LabradorEyeL','LabradorEyeR']:['GHOST_OnePiece_Sheet','GHOST_Eye_L','GHOST_Eye_R']
 for(const n of names)assert.ok(scene.getObjectByName(n),n)
 if(isFoxFamily(character))for(const prefix of ['Boot','Relaxed_forepaw','Sculpted_ear']){assert.equal(foxSide(prefix+'_L'),1);assert.equal(foxSide(prefix+'_R'),-1)}
 const removable=[];scene.traverse(n=>{if(bathAccessory(n,character))removable.push(n)})
 assert.equal(removable.length>0,['fox','rabbit','labrador'].includes(character))
 assert.ok(removable.every(n=>!/Eye|Fur/.test(n.material?.name||n.name)))
})
