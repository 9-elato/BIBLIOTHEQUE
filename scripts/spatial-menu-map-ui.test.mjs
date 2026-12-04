import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {build} from 'esbuild'
import {mkdtemp,rm,readFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {BOOK_COCKTAILS} from '../src/bookBarMenu.js'
const dir=await mkdtemp(path.resolve('outputs/spatial-ui-')),file=path.join(dir,'ui.mjs')
await build({stdin:{contents:"export {BookBarMenu} from './src/BookBar.jsx';export {default as WorldMap} from './src/WorldMap.jsx'",resolveDir:process.cwd()},outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent'})
const {BookBarMenu,WorldMap}=await import(pathToFileURL(file).href)
after(()=>rm(dir,{recursive:true,force:true}))
test('each literary cocktail has its own uncropped menu image and both ordering choices',async()=>{
 const html=renderToStaticMarkup(React.createElement(BookBarMenu))
 assert.equal((html.match(/<img /g)||[]).length,6);assert.equal((html.match(/>무알코올로<\/button>/g)||[]).length,6)
 for(const item of BOOK_COCKTAILS){const png=await readFile('public/menu/cocktails/'+item.image);assert.equal(png.toString('ascii',1,4),'PNG');assert.equal(png.readUInt32BE(16),512);assert.equal(png.readUInt32BE(20),512);assert.ok(html.includes(item.name+' 칵테일 그림'));assert.ok(html.includes(item.design))}
})
test('both garden and greenhouse maps expose the covered corridor as a named destination',()=>{
 for(const floor of [0,1]){const html=renderToStaticMarkup(React.createElement(WorldMap,{floor,zone:'지붕 있는 회랑',stackLayout:{end:45}}));assert.ok(html.includes('aria-label="지붕 있는 회랑 이동"'));assert.ok(html.includes('covered is-current'))}
})
test('attic idle Earth picture is a deployable local image',async()=>{
 const image=await readFile('public/screens/attic-earth.webp');assert.equal(image.toString('ascii',8,12),'WEBP');assert.ok(image.length>10000&&image.length<500000)
})
