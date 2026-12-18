import {SPRING_POOL,SPRING_WATER_HEIGHT} from './basementLayout.js'
import {SPRING_FINISH} from './spaceFinishes.js'

export const SPRING_ENTRY_DURATION=3.6
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
// The same path is reversed on exit: lift onto the coping, lift feet, then stand.
// Keep the pelvis on the rim while the feet enter; never slide the torso across it.
// Seated mouth heights measured from the eight avatar rigs, minus the
// distance to the underside of each muzzle. Keep lips above small ripples.
const chin={ghost:.49,noa:.49,fox:.66,saha:.66,labrador:.71,jindo:.71,rabbit:.68,oat:.68}
export const soakHeight=character=>SPRING_WATER_HEIGHT-(chin[character]??.65)
export function springEntryPose(seat,progress,character){
 const p=Math.max(0,Math.min(1,progress)),sit=ease(p/.3),feet=ease((p-.3)/.25),across=ease((p-.55)/.4),lower=ease((p-.75)/.25)
 const rimX=seat.rim?.x??SPRING_POOL.x+SPRING_POOL.rx+.08,rimY=seat.rim?.y??SPRING_FINISH.copingTop+.04
 return {x:mix(mix(seat.entry.x,rimX,sit),seat.anchor.x,across),z:mix(mix(seat.entry.z,seat.rim?.z??seat.entry.z,sit),seat.anchor.z,across),
  y:seat.level+mix(rimY*ease(p/.22),character?soakHeight(character):seat.height,lower),amount:sit,bathFeet:feet,
  bathSupport:sit*(1-lower),bathStage:p<.3?'edge':p<.55?'feet':p<1?'lower':'soak',bathing:true}
}
