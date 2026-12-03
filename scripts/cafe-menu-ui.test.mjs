import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {build} from 'esbuild'
import {mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {GHOST_MENU} from '../src/ghostMenu.js'
import {menuItems} from '../src/cafeMenu.js'
import {drinkRecipe} from '../src/cafeDrink.js'
const dir=await mkdtemp(path.resolve('outputs/menu-ui-test-')),file=path.join(dir,'menu.mjs')
await build({entryPoints:['src/CafeDrinkOrder.jsx'],outfile:file,bundle:true,platform:'node',format:'esm',packages:'external',logLevel:'silent'})
const {default:Menu}=await import(pathToFileURL(file).href)
after(()=>rm(dir,{recursive:true,force:true}))
test('one illustrated menu includes every item once with drink actions and dessert information',()=>{
 const html=renderToStaticMarkup(React.createElement(Menu,{menu:GHOST_MENU})),items=menuItems(GHOST_MENU)
 assert.equal((html.match(/<strong>/g)||[]).length,items.length)
 assert.equal((html.match(/<svg /g)||[]).length,items.length)
 assert.equal((html.match(/<button class="cafe-order-card"/g)||[]).length,items.filter(i=>drinkRecipe(i)).length)
 assert.equal((html.match(/<article class="cafe-order-card"/g)||[]).length,3)
 assert.ok(!html.includes('바에서 음료 받기'))
 const custom=renderToStaticMarkup(React.createElement(Menu,{menu:'나만의 차 (얼그레이 티) | 7000원'}))
 assert.equal((custom.match(/<strong>/g)||[]).length,1);assert.ok(custom.includes('7000원'))
 assert.ok(!custom.includes('말차 라테'),'do not silently add products to an edited menu')
})
