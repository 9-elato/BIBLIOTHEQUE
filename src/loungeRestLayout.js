import {maruZ} from './seaWalk.js'
export const LOUNGE_TRAY={front:1.65,width:.58,depth:.36,top:.57}
// Solid lower walls from LoungeRoom and SeaVeranda. Navigation expands these
// actual footprints by the avatar radius, while leaving the sliding door open.
export const REST_SHELL_SOLIDS=[
 {id:'lounge-folded-throws',floor:0,rect:[-19.74,-18.73,-3.55,-2.85]},
 {id:'lounge-west-wall',floor:0,rect:[-20.715,-20.465,-6.75,6.75]},
 {id:'lounge-west-panelling',floor:0,rect:[-20.475,-20.3,-6.65,6.65]},
 {id:'lounge-north-west',floor:0,rect:[-20.6,-11.1,-6.825,-6.575]},
 {id:'lounge-north-east',floor:0,rect:[-9.3,-7.5,-6.825,-6.575]},
 {id:'lounge-window-base',floor:0,rect:[-20.6,-7.5,6.575,6.825]},
 {id:'lounge-north-trim-west',floor:0,rect:[-18.7,-11.3,-6.585,-6.435]},
 {id:'lounge-north-trim-east',floor:0,rect:[-9.15,-7.65,-6.585,-6.435]},
 {id:'lounge-window-sills',floor:0,rect:[-18.42,-7.86,6.29,6.67]},
 ...[-18.22,-7.98].map(x=>({id:`lounge-curtain-${x}`,floor:0,rect:[x-.35,x+.35,6.15,6.45]})),
 {id:'veranda-west-wall',floor:0,rect:[-20.6,-20.4,maruZ(-14.15),maruZ(-6.75)]},
 {id:'veranda-east-wall',floor:0,rect:[-9,-8.8,maruZ(-14.15),maruZ(-6.75)]},
 {id:'veranda-ocean-sill',floor:0,rect:[-20.5,-8.9,maruZ(-13.96),maruZ(-13.74)]},
]
export function loungeTraySolids(sofas){return sofas.flatMap((s,index)=>Array.from({length:s.seats},(_,i)=>{
 const side=(i-(s.seats-1)/2)*.72,x=s.x+Math.cos(s.turn)*side+Math.sin(s.turn)*LOUNGE_TRAY.front,z=s.z-Math.sin(s.turn)*side+Math.cos(s.turn)*LOUNGE_TRAY.front
 const along=Math.abs(Math.sin(s.turn))>.9,w=along?LOUNGE_TRAY.depth:LOUNGE_TRAY.width,d=along?LOUNGE_TRAY.width:LOUNGE_TRAY.depth
 return {id:`lounge-tray-${index}-${i}`,floor:0,rect:[x-w/2,x+w/2,z-d/2,z+d/2]}
}))}
