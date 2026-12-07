import test from 'node:test'
import assert from 'node:assert/strict'
import {bookSpinePixels,bookDimensions} from '../src/bookAppearance.js'
test('digital and physical spines grow with page count and share a stable missing-page fallback',()=>{
 const pages=[50,150,300,500,800]
 for(let i=1;i<pages.length;i++){
  assert.ok(bookSpinePixels(pages[i])>bookSpinePixels(pages[i-1]))
  assert.ok(bookDimensions(pages[i]).thickness>bookDimensions(pages[i-1]).thickness)
 }
 for(const p of [undefined,'',null,-10,NaN,Infinity])assert.equal(bookSpinePixels(p),bookSpinePixels(300))
 assert.equal(bookSpinePixels(100000),62)
 assert.equal(bookSpinePixels('300'),bookSpinePixels(300))
})
