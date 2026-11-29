import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {REFERENCE_GOODS} from '../src/goodsReferences.js'
import {cafeIdentity} from '../src/cafeData.js'
import {membershipLevel} from '../src/cafeMembership.js'
test('reference collection migrates once and keeps custom goods and recipes',()=>{
 const old={conceptVersion:2,goods:'내가 만든 굿즈',menu:'내 메뉴'};const next=cafeIdentity(old)
 assert.ok(next.goods.startsWith('내가 만든 굿즈\n'));assert.equal(next.menu,old.menu);assert.equal(cafeIdentity(next),next)
 for(const [sheet,x,y,cols=2,rows=2] of Object.values(REFERENCE_GOODS)){assert.ok(existsSync(`public/goods/${sheet}.png`));assert.ok(x>=0&&x<cols&&y>=0&&y<rows)}
 assert.deepEqual([9,18,27,36].map(n=>membershipLevel(n).name),['꼬마령','책벌레령','서재령','고서령'])
})
test('Blender reference goods export all three display pieces',()=>{
 const b=readFileSync('public/models/cafe_reference_goods.glb'),json=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
 for(const name of ['ReadingGhost','ScarfSnowman','MeltedMagnet'])assert.ok(json.nodes.some(n=>n.name===name))
 assert.ok(b.length<1500000)
})
