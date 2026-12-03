import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,statSync} from 'node:fs'
import {DEFAULT_CAFE,cafeIdentity} from '../src/cafeData.js'
import {REFERENCE_GOODS} from '../src/goodsReferences.js'
import {GOODS_COLLECTION_IMAGES,collectionImage,NEW_THEMED_GOODS} from '../src/goodsCollectionImages.js'
import {goodsCategory} from '../src/cafeGoods.js'
test('every default cafe product has its own photo or shaped bookmark design',()=>{
 const names=cafeIdentity({...DEFAULT_CAFE}).goods.split('\n')
 assert.equal(names.length,44)
 for(const name of names)assert.ok(REFERENCE_GOODS[name]||GOODS_COLLECTION_IMAGES[name],name)
 assert.equal(Object.keys(GOODS_COLLECTION_IMAGES).length,12)
})
test('new product images are distinct deployable WebP files within the download budget',()=>{
 assert.equal(new Set(Object.values(GOODS_COLLECTION_IMAGES)).size,12)
 let bytes=0
 for(const [name,file] of Object.entries(GOODS_COLLECTION_IMAGES)){
  const path=new URL('../public/goods/collection/'+file,import.meta.url);assert.ok(existsSync(path));const data=readFileSync(path)
  assert.equal(data.toString('ascii',8,12),'WEBP');bytes+=statSync(path).size
  assert.ok(collectionImage(name).endsWith(file))
 }
 assert.ok(bytes<2000000,`${bytes} bytes`)
 assert.equal(collectionImage('unknown'),'')
})
test('new themed goods migrate once, retain edited goods and use the correct categories',()=>{
 const old={conceptVersion:2,goodsReferenceVersion:2,goods:'나만의 굿즈'}
 const next=cafeIdentity(old)
 assert.ok(next.goods.startsWith('나만의 굿즈\n'));for(const name of NEW_THEMED_GOODS)assert.equal(next.goods.split('\n').filter(n=>n===name).length,1)
 assert.equal(cafeIdentity(next),next)
 assert.equal(goodsCategory('눈사람 스노볼'),'인형·생활');assert.equal(goodsCategory('유령 머그'),'인형·생활');assert.equal(goodsCategory('젤라또 캔들'),'인형·생활');assert.equal(goodsCategory('얼음 큐브 키링'),'키링·마그넷')
})
