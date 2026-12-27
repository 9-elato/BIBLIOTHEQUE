import {isGhostFamily} from './avatarCharacters.js'
export const cinemaSeatMotion=new Map()
export const CINEMA_SNACK_DURATION={popcorn:6.6,cola:3.8}
// Relative to the seated avatar. The wells and hand poses share these anchors.
export const POPCORN_PARK=[.765,.31,.345]
export const POPCORN_TILT=[-.30,0,.22]
export const POPCORN_PICK=[-.15,.18,-.08]
export const COLA_PARK=[-.73,.40,.48]
export const CINEMA_STRAW_TIP=[0,.53,-.22]
const GHOST_STRAW_TIP=[0,.53,-.43]
// The ghost's flared sheet extends in front of its low face when reclining.
// A longer bent straw lets its cup stay upright outside that silhouette.
export const cinemaStrawTip=character=>isGhostFamily(character)?GHOST_STRAW_TIP:CINEMA_STRAW_TIP
export function positionCinemaCup(out,mouth,lift){return out.set(-.73*(1-lift)+mouth.x*lift,.40*(1-lift)+(mouth.y-CINEMA_STRAW_TIP[1])*lift,.48*(1-lift)+(mouth.z-CINEMA_STRAW_TIP[2])*lift+.32*Math.sin(Math.PI*lift))}
const smooth=t=>{const v=Math.max(0,Math.min(1,t));return v*v*(3-2*v)}
// One clock drives the paw, food and cup. Popcorn has three complete trips.
export function cinemaSnackMotion(snack){
 if(!snack)return {lift:0,reach:0,upright:0,bite:0,kernel:false}
 if(snack.returning)return {...snack.returnFrom,lift:snack.returnFrom.lift*(1-smooth(snack.returnElapsed/.30)),reach:snack.returnFrom.reach*(1-smooth((snack.returnElapsed-.30)/.15)),upright:(snack.returnFrom.upright||0)*(1-smooth((snack.returnElapsed-.30)/.15)),kernel:false}
 const t=snack.elapsed,cola=snack.kind==='cola',cycle=Math.max(0,t-.5)%1.8
 const lift=cola?smooth((t-.45)/.85)*(1-smooth((t-2.65)/.75)):t<.5||t>=5.9?0:smooth((cycle-.22)/.42)*(1-smooth((cycle-1.05)/.55))
 const upright=cola?0:smooth(t/.45)*(1-smooth((t-6.1)/.5))
 return {lift,upright,reach:cola?smooth(t/.25)*(1-smooth((t-3.5)/.3)):smooth((t-.35)/.25)*(1-smooth((t-5.9)/.25)),bite:cola?0:Math.min(3,Math.floor(Math.max(0,t-.5)/1.8)+1),kernel:!cola&&t>=.5&&t<5.9&&cycle>.22&&cycle<1.05}
}
export function cinemaBodyRecline(recline,snack){const m=cinemaSnackMotion(snack);return recline*(1-m.upright)-.24*m.upright*(1-m.lift)}
export function returnCinemaSnack(snack){return snack?.returning?snack:snack?{...snack,returning:true,returnElapsed:0,returnFrom:cinemaSnackMotion(snack)}:null}
export function applyCinemaAction(seating,action,kit){
 if(!seating?.seat.recliner||seating.phase!=='seated')return false
 if(seating.snack||seating.pendingStand)return false
 const target=seating.posture==='reclined'?.42:0
 if(Math.abs((seating.recline||0)-target)>.015)return false
 if(action==='recline'){seating.posture=seating.posture==='reclined'?'sitting':'reclined';return true}
 if((action==='popcorn'||action==='cola')&&kit[action]&&!seating.snack){seating.snack={kind:action,elapsed:0};return true}
 return false
}
export function advanceCinemaSnack(snack,dt){
 if(!snack)return null
 if(snack.returning){const returnElapsed=snack.returnElapsed+Math.max(0,Math.min(dt,.1));return returnElapsed>=.45?null:{...snack,returnElapsed}}
 const elapsed=snack.elapsed+Math.max(0,Math.min(dt,.1))
 return elapsed>=CINEMA_SNACK_DURATION[snack.kind]?null:{...snack,elapsed}
}
