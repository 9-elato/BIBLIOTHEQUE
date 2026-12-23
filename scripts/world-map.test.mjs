import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {build} from 'esbuild'
import {mkdtemp,rm,writeFile,mkdir,readFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
await mkdir('outputs',{recursive:true})
const dir=await mkdtemp(path.resolve('outputs/map-test-')),file=path.join(dir,'map.mjs')
await build({entryPoints:['src/WorldMap.jsx'],outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent'})
const {default:WorldMap,floorForZone}=await import(pathToFileURL(file).href)
after(()=>rm(dir,{recursive:true,force:true}))
test('storybook directory preserves accessible destinations on all floors',async()=>{
 for(let floor=0;floor<6;floor++){
  const html=renderToStaticMarkup(React.createElement(WorldMap,{floor,zone:'저택 정원',stackLayout:{end:45},onFloor(){},onTravel(){},onClose(){}}))
  assert.ok(html.includes('role="tabpanel"'))
  assert.ok(html.includes('지도 기호'));assert.ok(!html.includes('공간 바로 이동'));assert.ok(!html.includes('공간 목록'))
  assert.ok(html.includes('class="map-art"')||html.includes('class="map-art" transform'))
  assert.ok(!html.includes('NaN'))
  assert.equal((html.match(/data-map-game=/g)||[]).length,[2,2,0,0,0,2][floor])
  if(floor===5){assert.match(html,/데뷔탕트 살롱/);assert.match(html,/발레 연습실/);assert.match(html,/초현실주의 아틀리에 단서/);assert.doesNotMatch(html,/초현실주의 아틀리에 이동/)}
  assert.ok(html.includes('미니게임'))
  if(floor===0){
   for(const name of ['작은 골목으로','서가','동쪽 잔디 들판','바다 마루','해안 산책로','조개 해변','바다 선착장','정원 산책로','비밀 통로 단서','잊어버린 방 단서'])assert.ok(html.includes(name))
   assert.ok(html.includes('outdoor is-current'))
   const svg=html.match(/<svg\b[^>]*class="floor-drawing[^>]*>[\s\S]*?<\/svg>/)?.[0]
   assert.ok(svg?.includes('data-map-fixture='),'map export selects the floor drawing, not a toolbar icon')
   const css=await readFile('src/style.css','utf8')
   await writeFile('outputs/story-map-preview.html',`<!doctype html><meta charset="utf-8"><style>${css}</style><main style="width:600px;background:#fff7e8;padding:20px">${html}</main>`)
   await writeFile('outputs/story-map-preview.svg',svg.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"').replace(/(<svg[^>]*>)/,`$1<style>${css.replaceAll('&','&amp;')}</style>`))
  }
  if(floor===2){
   assert.match(html,/별빛 테라스 이동/);assert.doesNotMatch(html,/유리 돔 관측실 단서/)
   assert.doesNotMatch(html,/용의 계곡 이동/)
  }
  if(floor===4){
   assert.match(html,/과자 공장 비밀 창고 단서/)
   assert.doesNotMatch(html,/La Jolie Boutique|Maison de Terre|동네 빵집|gift-shop|pottery|bakery/)
   for(const name of ['북카페','찰리와 초콜릿 공장','THE LEAKY CAULDRON'])assert.ok(html.includes(name),name)
   assert.doesNotMatch(html,/<g data-map-fixture="[^"]+"[^>]*><\/g>/,'every shop fixture has a visible map symbol')
  }
 }
 assert.equal(floorForZone('별빛 테라스'),2)
 assert.equal(floorForZone('숲 온천'),3)
 assert.equal(floorForZone('찰리와 초콜릿 공장'),4)
 assert.equal(floorForZone('BOOk 2층 프라이빗 라운지'),4)
})
test('the separate attic chart has accessible illustrated routes and preserves discovery gates',()=>{
 const zone='마션 · 화성',floor=floorForZone(zone)
 assert.equal(floor,6)
 const html=renderToStaticMarkup(React.createElement(WorldMap,{floor,zone,stackLayout:{end:45}}))
 assert.match(html,/다락방 이동/)
 assert.match(html,/유리 돔 관측실 단서/);assert.match(html,/용의 계곡 단서/)
 for(const label of [zone,'아르테미스 · 달','프로젝트 헤일메리 · 에리드'])assert.ok(html.includes(label+' 단서'))
 assert.equal((html.match(/data-sky-icon=/g)||[]).length,16)
 assert.ok(!html.includes('undefined'))
})
