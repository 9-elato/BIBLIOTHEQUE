import {SPRING_POOL as P,cutFloor} from './basementLayout.js'

// The wood walkway owns this whole strip, including the joints between boards.
// Stone tiles are cut at its boundary instead of sharing coplanar top faces.
export const SPRING_WOOD_STRIP=[24.9,25.8,1.415,16.995]
export const SPRING_WOOD_BOARDS=Array.from({length:40},(_,i)=>[24.9,25.8,1.415+i*.39,1.785+i*.39])
export const SPRING_POOL_FINISH=[P.x-P.rx-.22,P.x+P.rx+.22,P.z-P.rz-.20,P.z+P.rz+.20]
export const SPRING_STONE_TILES=Array.from({length:16*40},(_,i)=>{
 const x=18.25+(i%16)*.48,z=-6.35+Math.floor(i/16)*.62
 return cutFloor([x-.23,x+.23,z-.30,z+.30],SPRING_POOL_FINISH)
  .flatMap(rect=>cutFloor(rect,SPRING_WOOD_STRIP)).map(rect=>({rect,color:i%4}))
}).flat()
// Decorative timber joints stop at the dry-room partition, before the wet tiles.
export const BASEMENT_TIMBER_JOINTS=Array.from({length:24},(_,i)=>[7.45,17.8,-6.4+i*.54-.009,-6.4+i*.54+.009])

export function basementLightProfile(time){
 const dark=['night','evening'].includes(time)
 return {step:dark?1.2:.55,fire:dark?5:2,fill:dark?1.8:1.2}
}
