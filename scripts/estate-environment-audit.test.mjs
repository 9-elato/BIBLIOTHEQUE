import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Vector3,Color} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {READING_LOUNGE_SOLIDS} from '../src/readingLoungeLayout.js'
import {resolvedSeason,seasonalTint} from '../src/seasonPalette.js'
import {natureMood,sceneLighting} from '../src/natureMood.js'
import {estateTreePositions,estateTrunkBlocks} from '../src/estateTreeLayout.js'
test('book bar Blender geometry stays inside registered furniture footprints',async()=>{
 const b=await readFile(new URL('../public/models/bookbar_furniture.glb',import.meta.url))
 const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');scene.updateMatrixWorld(true)
 const v=new Vector3();let count=0
 scene.traverse(o=>{if(!o.isMesh||/plush_rug|quilt_blanket/.test(o.name))return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
 // Ceiling pendants have their own bounded envelope, wholly above avatar reach.
 if(v.y>=4){assert.ok(v.y<=5.81&&Math.abs(v.x-12.3)<.35&&Math.abs(Math.abs(v.z)-2.1)<.35,`unregistered overhead fixture: ${v.toArray()}`);continue}
 assert.ok(READING_LOUNGE_SOLIDS.some(({rect:[l,r,b,f]})=>v.x>=l-.03&&v.x<=r+.03&&v.z>=b-.03&&v.z<=f+.03),`${o.name}: ${v.toArray()}`);count++}})
 assert.ok(count>1000)
})
test('season resolution includes events and every month without losing weather snow override',()=>{
 assert.equal(resolvedSeason('christmas'),'winter');assert.equal(resolvedSeason('halloween'),'autumn')
 for(let m=0;m<12;m++)assert.ok(seasonalTint(resolvedSeason('auto',new Date(2026,m,15))))
 assert.equal(resolvedSeason('none'),'none')
})
test('all time-weather lighting settings are finite and evening overcast skies darken',()=>{
 for(const time of ['afternoon','evening'])for(const weather of ['sunny','rain','snow'])for(const outside of [false,true])for(const greenhouse of [false,true]){
 const light=sceneLighting({time,weather,outside,greenhouse,cozy:!outside});for(const key of ['ambient','hemisphere','direct'])assert.ok(Number.isFinite(light[key])&&light[key]>=0)
 }
 for(const weather of ['rain','snow']){const day=new Color(natureMood('afternoon',weather).sky),night=new Color(natureMood('evening',weather).sky);assert.ok(night.r+night.g+night.b<day.r+day.g+day.b)}
})
test('tree placement and trunk collision share positions and preserve garden access',()=>{
 for(const end of [45,80])for(const [x,y,z] of estateTreePositions(end)){
 assert.ok(!(Math.abs(x)<11&&z>10&&z<34));assert.ok(!(x>3.5&&x<end+12&&z>-10.5&&z<10.5))
 assert.equal(estateTrunkBlocks(x,z,y,end),true);assert.equal(estateTrunkBlocks(x,z,y+7.2,end),false)
 }
})
