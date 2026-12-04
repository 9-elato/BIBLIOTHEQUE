import test from 'node:test'
import assert from 'node:assert/strict'
import {findClickPath,clearClickSegment,enteringCafe} from '../src/clickNavigation.js'
import {walkHeight as heightWorld} from '../src/navigation.js'
import {cafeX,cafeZ} from '../src/cafeExpansion.js'
const walkHeight=(x,z,y,w)=>heightWorld(cafeX(x),cafeZ(z),y,w)
const world={end:45,gateReady:true,entranceOpen:true}
test('click walking reaches cafe through the real entrance and avoids furniture',()=>{
 const start={x:cafeX(-11),z:cafeZ(22.25),level:0},goal={x:cafeX(-20.8),z:cafeZ(24),level:0},path=findClickPath(start,goal,world)
 assert.ok(path);let previous=start;for(const point of path){assert.ok(clearClickSegment(previous,point,world));previous=point}assert.equal(previous,goal)
})
test('click walking rejects solid furniture and out-of-range clicks, supports connected floors',()=>{
 const start={x:cafeX(-20.8),z:cafeZ(22.25),level:0}
 assert.equal(findClickPath(start,{x:cafeX(-17.3),z:cafeZ(18),level:0},world),null)
 assert.ok(findClickPath(start,{x:cafeX(-20.8),z:cafeZ(22.25),level:7.2},world))
 assert.equal(findClickPath(start,{x:900,z:900,level:0},world),null)
})
test('terrace is usable, glass is solid and benches cannot be crossed',()=>{
 assert.equal(walkHeight(-13.5,18,0,world),0)
 assert.equal(walkHeight(-16,18,0,world),null)
 assert.equal(walkHeight(-16,27,0,world),null)
 assert.equal(walkHeight(-14.9,17.2,0,world),null)
 assert.equal(walkHeight(-16,22.25,0,world),0)
})
test('ghost bell rings only while entering the doorway at ground level',()=>{
 assert.equal(enteringCafe({x:cafeX(-15.9)},{x:cafeX(-16.1),z:cafeZ(22.25),level:0}),true)
 assert.equal(enteringCafe({x:cafeX(-16.1)},{x:cafeX(-15.9),z:cafeZ(22.25),level:0}),false)
 assert.equal(enteringCafe({x:cafeX(-15.9)},{x:cafeX(-16.1),z:cafeZ(18),level:0}),false)
})
