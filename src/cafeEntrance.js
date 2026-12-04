import {cafeLocal,CAFE_SCALE} from './cafeExpansion.js'
import {advanceGuardedDoor} from './doorMotion.js'
export const CAFE_ENTRANCE={x:-16.2,center:22.25,leafWidth:1.25,travel:1.35,height:4.7}
export function cafeLeafZ(side,amount){return CAFE_ENTRANCE.center+side*(CAFE_ENTRANCE.leafWidth/2+CAFE_ENTRANCE.travel*amount)}
export function cafeEntranceBlocks(x,z,door){
 if(!door)return false
 const [a,b]=cafeLocal(x,z),radius=.28/CAFE_SCALE
 return Math.abs(a-CAFE_ENTRANCE.x)<.06+radius&&[-1,1].some(side=>Math.abs(b-cafeLeafZ(side,door.amount||0))<CAFE_ENTRANCE.leafWidth/2+radius)
}
export function advanceCafeEntrance(door,dt,player){
 const p=player&&cafeLocal(player.x,player.z)
 const near=p&&Math.abs(player.level)<.2&&Math.abs(p[0]-CAFE_ENTRANCE.x)<4&&Math.abs(p[1]-CAFE_ENTRANCE.center)<3
 door.hold=near?2:Math.max(0,(door.hold||0)-dt)
 door.open=door.hold>0
 return advanceGuardedDoor(door,Math.min(dt,.1),player,cafeEntranceBlocks,0,.65)
}
