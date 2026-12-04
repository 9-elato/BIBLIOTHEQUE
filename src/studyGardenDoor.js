import {STUDY_EXIT} from './eastMeadowLayout.js'
import {advanceGuardedDoor} from './doorMotion.js'
export const STUDY_GARDEN_DOOR={x:7.43,width:2.04,height:2.92,travel:2.18}
export function studyGardenLeafZ(amount){return STUDY_EXIT.z+STUDY_GARDEN_DOOR.travel*amount}
export function studyGardenDoorBlocks(x,z,door){
 if(!door)return false
 return Math.abs(x-STUDY_GARDEN_DOOR.x)<.32&&Math.abs(z-studyGardenLeafZ(door.amount||0))<STUDY_GARDEN_DOOR.width/2+.25
}
export function advanceStudyGardenDoor(door,dt,player,unlocked){
 const near=unlocked&&player&&Math.abs(player.level)<.2&&Math.abs(player.x-STUDY_GARDEN_DOOR.x)<3&&Math.abs(player.z-STUDY_EXIT.z)<2
 door.hold=near?1.8:Math.max(0,(door.hold||0)-dt)
 door.open=door.hold>0
 return advanceGuardedDoor(door,Math.min(dt,.1),player,studyGardenDoorBlocks,0,.75)
}
