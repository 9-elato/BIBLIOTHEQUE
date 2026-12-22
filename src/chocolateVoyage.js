import {chocolateCenter} from './alleyInteriorLayout.js'
import {CHOCOLATE_DOCK} from './candyFactoryLayout.js'

// Distances are in factory metres. The vessel follows the bends of the river,
// rounding just before the plunge pool and before the east waterwheel.
const west=-17.21,east=20.05,radius=1.56
const straight=east-west,turn=Math.PI*radius
export const VOYAGE_LENGTH=2*(straight+turn)
// Slow down before the hairpins so looking over the bow stays comfortable.
export function cruiseSpeed(distance){
 const u=(distance+east-CHOCOLATE_DOCK.x)%(straight+turn)
 const k=Math.max(0,Math.min(1,u/3.6,(straight-u)/3.6))
 return 1.38+1.78*k*k*(3-2*k)
}
export function cruisePoint(distance){
 let u=((distance+east-CHOCOLATE_DOCK.x)%VOYAGE_LENGTH+VOYAGE_LENGTH)%VOYAGE_LENGTH
 const side=u<straight+turn?1:-1
 if(side<0)u-=straight+turn
 const a=Math.max(0,u-straight)/radius
 const x=(side===1?east:west)-side*(Math.min(u,straight)+radius*Math.sin(a))
 return {x,z:chocolateCenter(x)+side*radius*Math.cos(a)}
}
export function cruisePose(distance){
 const p=cruisePoint(distance),a=cruisePoint(distance-.05),b=cruisePoint(distance+.05)
 return {...p,heading:Math.atan2(a.x-b.x,a.z-b.z)}
}
