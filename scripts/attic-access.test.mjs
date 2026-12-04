import test from 'node:test'
import assert from 'node:assert/strict'
import {movePlayer,walkHeight} from '../src/navigation.js'
import {ATTIC_DOOR_Z,ROOF_RAILS} from '../src/atticAccess.js'
import {findClickPath} from '../src/clickNavigation.js'
const world={end:45,gateReady:true,entranceOpen:true}
function travel(p,route){for(const [x,z,y] of route){p=movePlayer(p,x-p.x,z-p.z,world);assert.ok(Math.hypot(p.x-x,p.z-z)<.08,`blocked at ${x},${z}: ${JSON.stringify(p)}`);assert.ok(Math.abs(p.level-y)<.05)}return p}
test('gallery, split landing, attic doorway and roof form a continuous round trip',()=>{
 let p={x:-6.05,z:5.7,level:7.2}
 const route=[[-6.05,ATTIC_DOOR_Z,7.2],[-8.45,ATTIC_DOOR_Z,8.9],[-9,ATTIC_DOOR_Z,8.9],[-9.55,ATTIC_DOOR_Z,8.9],[-11.6,ATTIC_DOOR_Z,10.6]]
 p=travel(p,route);p=travel(p,[...route.slice(0,-1)].reverse());p=travel(p,route.slice(1,3));
 p=travel(p,[[-9,2.85,8.9],[-9,.6,7.8],[-9,-1,7.8],[-9,.6,7.8],[-9,2.85,8.9],[-9,ATTIC_DOOR_Z,8.9],[-6.05,ATTIC_DOOR_Z,7.2],[-6.05,5.7,7.2]])
})
test('roof and connector guards block bodies; shifted exit clears tent footprint',()=>{
 for(const {rect:[l,r,b,f],floor} of ROOF_RAILS)assert.equal(walkHeight((l+r)/2,(b+f)/2,floor,world),null)
 assert.ok(5.737-(ATTIC_DOOR_Z+.84)>1)
})
test('floor-click paths reach both split-stair destinations',()=>{
 const start={x:-9,z:ATTIC_DOOR_Z,level:8.9}
 for(const goal of [{x:-9,z:-1,level:7.8},{x:-11.6,z:ATTIC_DOOR_Z,level:10.6}])assert.ok(findClickPath(start,goal,world),JSON.stringify(goal))
})
