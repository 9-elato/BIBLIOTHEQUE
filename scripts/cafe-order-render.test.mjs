import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {unlink} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
test('menu rendering shows the held cup and leaves order subscribers valid',async()=>{
 const outfile=path.resolve(`outputs/cafe-order-render-${process.pid}.mjs`)
 try{
  await build({stdin:{contents:`import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import Menu from './src/CafeDrinkOrder.jsx';import {holdDrink,orderDrink,orderSnapshot} from './src/cafeDrink.js';export function check(){holdDrink({name:'Test mug'});const html=renderToStaticMarkup(React.createElement(Menu,{menu:''}));orderDrink({name:'New order'});return {html,order:orderSnapshot()}}`,resolveDir:process.cwd(),loader:'jsx'},outfile,bundle:true,platform:'node',format:'esm',external:['react','react-dom/server'],loader:{'.css':'empty'},define:{'import.meta.env.BASE_URL':'"/"'}})
  const {check}=await import(pathToFileURL(outfile));const result=check();assert.ok(result.html.includes('Test mug'));assert.equal(result.order.name,'New order')
 }finally{await unlink(outfile).catch(()=>{})}
})
