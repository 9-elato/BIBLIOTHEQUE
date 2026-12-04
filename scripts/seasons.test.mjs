import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {build} from 'esbuild'
import {mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {SEASON_CHOICES,WEATHER_CHOICES,seasonEvent,readEnvironment,hasSnowCover,groundColor} from '../src/seasonPalette.js'
import {natureMood} from '../src/natureMood.js'
import {seasonalParticle,seasonalGroundScatter} from '../src/seasonalDetailsLayout.js'
import {mountBookcase} from './bookcase-harness.mjs'

const dir=await mkdtemp(path.resolve('outputs/season-test-')),file=path.join(dir,'season.mjs')
await build({stdin:{contents:"import React from 'react';import {SeasonContext} from './src/SeasonContext.js';import {SeasonalOutdoors,SeasonalInteriors} from './src/SeasonalDetails.jsx';export {default as Settings} from './src/SeasonSettings.jsx';export const Outdoors=({season,...props})=>React.createElement(SeasonContext.Provider,{value:season},React.createElement(SeasonalOutdoors,props));export const Indoors=({season,...props})=>React.createElement(SeasonContext.Provider,{value:season},React.createElement(SeasonalInteriors,props));",resolveDir:process.cwd(),loader:'jsx'},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent'})
const {Settings,Outdoors,Indoors}=await import(pathToFileURL(file).href)
after(()=>rm(dir,{recursive:true,force:true}))

test('all twelve season-weather combinations preserve independent choices and recover saved settings',()=>{
 for(const [season] of SEASON_CHOICES)for(const [weather] of WEATHER_CHOICES){
  const saved={season,weather,time:'morning'},storage={getItem:()=>JSON.stringify(saved)}
  assert.deepEqual(readEnvironment(storage),saved)
  const mood=natureMood('noon',weather,season)
  assert.equal(mood.season,season);assert.equal(mood.wet,weather==='rain');assert.equal(mood.snow,weather==='snow')
  assert.equal(mood.snowCover,season==='winter'||weather==='snow')
  const html=renderToStaticMarkup(React.createElement(Settings,{season,weather}))
  assert.equal((html.match(/aria-pressed="true"/g)||[]).length,2)
 }
 assert.equal(readEnvironment({getItem:()=>'{broken'},new Date(2026,3,1)).season,'spring')
 assert.equal(readEnvironment({getItem:()=>'{"season":"christmas","weather":"rain"}'}).season,'winter')
 assert.deepEqual(SEASON_CHOICES.map(([s])=>seasonEvent(s)),['none','summer','halloween','christmas'])
})
test('clear winter keeps snow cover without snowfall; autumn sunlight is lower and warm',()=>{
 assert.ok(hasSnowCover('winter','sunny'));assert.notEqual(groundColor('winter','sunny'),groundColor('summer','sunny'))
 const winter=natureMood('noon','sunny','winter'),summer=natureMood('noon','sunny','summer'),autumn=natureMood('noon','sunny','autumn')
 assert.equal(winter.snow,false);assert.equal(winter.frost,true)
 assert.ok(autumn.sunDirection[1]<summer.sunDirection[1]);assert.notEqual(autumn.sun,summer.sun)
})
test('petals and rotating leaves remain finite, with settled scatter beside paths and benches',()=>{
 for(const season of ['spring','autumn'])for(const time of [0,10,1e5])for(let i=0;i<72;i++){
  const p=seasonalParticle(i,time,season);assert.ok([p.x,p.y,p.z,...p.rotation].every(Number.isFinite));assert.ok(p.y>=.1&&p.y<=5.3)
 }
 for(let i=0;i<140;i++)assert.ok(Math.abs(seasonalGroundScatter(i)[0])>=1.9,'main walkway remains clear')
})
test('outdoor seasonal changes remove old effects and keep rain and snowpack separate',async()=>{
 const mounted=await mountBookcase(Outdoors,{season:'spring',weather:'sunny',time:'noon'})
 try{
  assert.ok(mounted.scene.getObjectByName('seasonal-petals-and-leaves'))
  await mounted.render({season:'summer',weather:'rain',time:'noon'})
  assert.equal(mounted.scene.getObjectByName('seasonal-petals-and-leaves'),undefined)
  assert.ok(mounted.scene.getObjectByName('garden-puddle'));assert.ok(mounted.scene.getObjectByName('porch-rain-drops'))
  await mounted.render({season:'winter',weather:'sunny',time:'noon'})
  assert.ok(mounted.scene.getObjectByName('garden-rail-snow'));assert.equal(mounted.scene.getObjectByName('porch-rain-drops'),undefined)
 }finally{await mounted.dispose()}
})
test('indoor winter comfort swaps cleanly to summer vacation details',async()=>{
 const mounted=await mountBookcase(Indoors,{season:'winter',weather:'sunny',time:'noon',zone:'중앙 홀'})
 try{
  assert.ok(mounted.scene.getObjectByName('warm-cup-steam'));assert.ok(mounted.scene.getObjectByName('seasonal-thick-throws'))
  await mounted.render({season:'summer',weather:'rain',time:'noon',zone:'북카페'})
  assert.equal(mounted.scene.getObjectByName('warm-cup-steam'),undefined)
  assert.equal(mounted.scene.getObjectByName('seasonal-thick-throws'),undefined)
  assert.ok(mounted.scene.getObjectByName('summer-vacation-reading'));assert.ok(mounted.scene.getObjectByName('summer-lemon-water'))
 }finally{await mounted.dispose()}
})
