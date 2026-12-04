import {cutFloor,BASEMENT_OPENING} from './basementLayout.js'
import {ATTIC_SILL} from './spaceFinishes.js'
import renovation from './atticRenovation.json' with {type:'json'}
import {BOOKBAR_ROOM} from './readingLoungeLayout.js'
import {SCENT_ROOM} from './scentRoomLayout.js'
import {STUDY_EXIT_PAVING} from './eastMeadowLayout.js'

// One owner per horizontal patch. Keep the union, remove overlapping top faces.
export function partitionFloors(surfaces){
 const owned=[]
 return surfaces.flatMap(surface=>{
  let pieces=[surface.rect]
  for(const rect of owned)pieces=pieces.flatMap(piece=>cutFloor(piece,rect))
  owned.push(surface.rect)
  return pieces.map((rect,i)=>({...surface,region:surface.id,id:`${surface.id}-${i}`,rect}))
 })
}
export function slab(rect,top=0,thickness=.24){
 const [l,r,b,f]=rect
 return {p:[(l+r)/2,top-thickness/2,(b+f)/2],s:[r-l,thickness,f-b]}
}
export const HALL_FLOOR=[-7.5,7.5,-6.9,7.2]
export const LOUNGE_FLOOR=[-20.6,-7.5,-6.75,6.75]
export const STUDY_FLOOR_FINISHES=cutFloor([-7.05,7.05,-29.5,-19.1],STUDY_EXIT_PAVING)
export const VERANDA_FLOORS=cutFloor([-20.6,-8.8,-14.15,-6.65],LOUNGE_FLOOR)
const [sx,,sz]=ATTIC_SILL.position,[sw,,sd]=ATTIC_SILL.size
export const ATTIC_SILL_RECT=[sx-sw/2,sx+sw/2,sz-sd/2,sz+sd/2]
export const ATTIC_DECK_FLOORS=cutFloor([-7.9,7.9,6.6,renovation.deckFront],ATTIC_SILL_RECT)
export const ATTIC_DECK_PLANKS=Array.from({length:46},(_,i)=>{
 const x=-7.65+i*.34
 return cutFloor([x-.16,x+.16,6.6,renovation.deckFront],ATTIC_SILL_RECT).map(rect=>({rect,color:i%3?'#967154':'#866047'}))
}).flat()
export const GREENHOUSE_FLOORS=partitionFloors([
 {id:'main',rect:[-5.4,5.4,-30.4,-6.7]},
 ...[-1,1].map(side=>({id:`alcove-${side}`,rect:[side*6.9-1.65,side*6.9+1.65,-17.3,-10.8]})),
])
export const GALLERY_FLOORS=partitionFloors([
 {id:'bookbar-sill',rect:[7.48,7.66,-4.91,4.91]},
 {id:'reading',rect:BOOKBAR_ROOM},
 {id:'east',rect:[5.375,7.625,-6.7,6.7]},
 {id:'west-north',rect:[-7.6,-5.3,-6.7,-4.85]},
 {id:'west-south',rect:[-7.6,-5.3,5.25,6.7]},
 {id:'north',rect:[-5.3,6.5,-6.705,-4.455]},
 {id:'south',rect:[-5.3,6.5,4.595,6.845]},
]).flatMap(surface=>{
 let pieces=[surface.rect]
 for(const greenhouse of GREENHOUSE_FLOORS)pieces=pieces.flatMap(rect=>cutFloor(rect,greenhouse.rect))
 return pieces.map((rect,i)=>({...surface,id:`${surface.id}-join-${i}`,rect}))
})
export function groundRoomFloors(end){
 const surfaces=[
  {id:'hall',rect:HALL_FLOOR},
  {id:'wing',rect:[end-1,end+12,-16,16]},
  {id:'stacks',rect:[7.15,end,-5.825,5.825]},
  {id:'corridor',rect:[-2.275,2.275,-13.15,-6.79]},
  {id:'cross-corridor',rect:[-4.75,4.75,-14.965,-13.095]},
  {id:'study',rect:[-7.25,7.25,-29.625,-18.975]},
  {id:'scent-room',rect:SCENT_ROOM.rect},
  {id:'study-passage',rect:[-1.475,1.475,-19.04,-14.96]},
 ]
 return partitionFloors(surfaces).flatMap(surface=>cutFloor(surface.rect,BASEMENT_OPENING)
  .flatMap(rect=>surface.region==='study'?cutFloor(rect,STUDY_EXIT_PAVING):[rect])
  .map((rect,i)=>({...surface,id:`${surface.id}-${i}`,rect})))
}
// Door sill owns its patch, not a second slab laid over the vestibule paving.
export const VESTIBULE_FLOORS=partitionFloors([
 {id:'sill',rect:[-1.375,1.375,10.735,11.585]},
 {id:'interior',rect:[-2.8,2.8,7.2,11.7]},
 {id:'hall-join',rect:[-2.8,2.8,7.12,7.66]},
 {id:'garden-join',rect:[-1.9,1.9,11.5,12]},
]).flatMap(surface=>cutFloor(surface.rect,HALL_FLOOR).map(rect=>({...surface,rect})))
