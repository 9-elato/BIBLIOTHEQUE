import {BOOKBAR_ROOM} from './readingLoungeLayout.js'
import stackSeats from './stackSeats.json' with {type:'json'}
// Keep the lower stacks out of the upstairs bookbar slab (underside 6.94 m).
export const belowBookbar=(left,right)=>left<BOOKBAR_ROOM[1]&&right>BOOKBAR_ROOM[0]
export const stackBayTop=x=>belowBookbar(x-1.65,x+1.65)?6.7:8.75
export function stackLadderProfile(min,max){return belowBookbar(min-.5,max+.5)
 ?{height:6.5,railHeight:6.25,maxHeight:4.85}
 :{height:7.5,railHeight:7.25,maxHeight:6.3}}
// The long gallery is the stem; the last bay opens into a transverse reading hall.
export const stacksWing=end=>({left:end-1,right:end+12,back:-16,front:16,doorZ:0,doorHalf:2.3})
// Plaster projects .13 m and the lower skirting projects .185 m inward.
// Include the .23 m body radius rather than stopping at the wall centre.
const WALL_CLEARANCE=.42
export function wingWalk(x,z,end){
 const w=stacksWing(end)
 if(x<w.left-.3)return null
 if(x>w.right+.35)return null
 if(wingFurnitureBlocks(x,z,end))return false
 if(x>w.right-WALL_CLEARANCE)return Math.abs(z)<w.doorHalf-WALL_CLEARANCE
 if(x<w.left+WALL_CLEARANCE&&Math.abs(z)>5.5)return false
 if(x>w.right-1.1&&Math.abs(z)>4)return false
 return z>w.back+WALL_CLEARANCE&&z<w.front-WALL_CLEARANCE
}

// Furniture dimensions are shared by rendering, seat anchors and collision.
export const WING_FURNITURE=stackSeats
export function wingFurnitureBlocks(x,z,end){return WING_FURNITURE.some(s=>Math.abs(x-end-s.x)<s.w/2+.23&&Math.abs(z-s.z)<s.d/2+.23)}
