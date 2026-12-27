import {isRabbitFamily} from './avatarCharacters.js'
export function avatarActionState(pose={}){
 const exclusive=Boolean(pose.winter||pose.arts||pose.transport||pose.bathing||pose.climbing||pose.cinema||pose.quiet||pose.ritual||(pose.bookbar&&(!pose.bookbar.cafe||(pose.bookbar.hasDrink&&pose.bookbar.stage!=='parked'))))
 return {carry:!exclusive,eyeRest:Math.max(pose.privateRelax||0,pose.ritual?.kind==='meditation'&&pose.ritual.breathing?1:0),bathing:Boolean(pose.bathing)}
}
// First- and third-person views must agree about which object owns the hands.
export function heldProps(pose={},book,drink){
 const seat=pose.bookbar||pose.spaDrink,parked=seat?.stage==='parked'
 const carry=avatarActionState(pose).carry
 return {
  book:Boolean(carry&&book&&(!drink||parked)),
  cup:Boolean(!pose.winter&&drink&&!parked&&(seat||carry)),
  tea:pose.ritual?.kind==='tea'&&['ready','sipping','lifting','placing'].includes(pose.ritual.stage)
 }
}
export const foxSide=name=>/_(?:L)(?:_|$)| L$/.test(name)?1:-1
export const FOX_MOVING_PARTS=['Boot_L','Boot_R','Relaxed_forepaw_L','Relaxed_forepaw_R','Plume_•_ivory_dipped_brush','Sculpted_ear_L','Sculpted_ear_R','Eye_L','Eye_R']
export const RABBIT_MOVING_PARTS=[...FOX_MOVING_PARTS.filter(name=>!name.startsWith('Plume')),'Rabbit_tail']
export function bathAccessory(node,character){
 return Boolean(node.userData.avatarRemovable)|| (isRabbitFamily(character)?Boolean(node.userData.rabbitEyewear):character==='fox'&&/^(Bridge|Spectacle_rim_|Temple_)/.test(node.name))
}
