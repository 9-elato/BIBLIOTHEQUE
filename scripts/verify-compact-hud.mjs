import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import {build} from 'esbuild'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const file=path.resolve('outputs/compact-hud-controls.mjs')
await build({stdin:{contents:`import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import {TransportControls} from './src/LibraryTransport.jsx';import {publishTransport} from './src/transportState.js';export function render(state){publishTransport({available:true,riding:false,kind:'bicycle',speed:0,phase:'walking',message:'',blocked:false,...state});return renderToStaticMarkup(React.createElement(TransportControls))}`,resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',define:{'import.meta.env.BASE_URL':'"/"'},logLevel:'silent'})
const {render}=await import(pathToFileURL(file).href)
const css=(await Promise.all(['style.css','transport.css','miniatureUi.css','responsiveInterface.css','cameraControls.css','viewportSafety.css'].map(f=>readFile('src/'+f,'utf8')))).join('\n')
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 const page=await browser.newPage()
 for(const viewport of [{width:320,height:740},{width:390,height:844},{width:844,height:390},{width:1366,height:900}]){
  await page.setViewportSize(viewport)
  for(const state of [{kind:'bicycle'},{kind:'motorcycle',riding:true,phase:'riding',speed:8},{kind:'hover',riding:true,phase:'hovering'}]){
   await page.setContent(`<div class="app"><div class="context-actions">${render(state)}<div class="interaction-hint"><button><kbd>E</kbd>가까운 책 살펴보기</button></div></div></div>`)
   await page.addStyleTag({content:css})
   const box=await page.locator('.transport-controls').boundingBox()
   assert.ok(box.x>=0&&box.x+box.width<=viewport.width)
   assert.ok(box.y<100&&box.height<100,JSON.stringify(box))
   if(state.kind==='hover'){
    const hint=await page.locator('.interaction-hint').boundingBox()
    assert.ok(hint.y>=box.y+box.height,'flight and E action must not overlap')
   }else assert.equal(await page.locator('.interaction-hint').isVisible(),false)
   if(state.riding){await page.locator('summary').click();const open=await page.locator('.transport-controls').boundingBox();assert.ok(open.y+open.height<viewport.height);assert.ok(await page.getByRole('button',{name:'제동',exact:true}).isVisible())}
  }
  console.log('PASS compact HUD',viewport)
 }
}finally{await browser.close()}
