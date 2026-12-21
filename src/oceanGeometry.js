import {sandRadius,SEA_LEVEL,sandHeight} from './seaWalk.js'
// Match density to world-space area; tiny bays do not need an ocean-size grid.
export function oceanSegments([w,d],mobile=false){
 const caps=mobile?[64,40]:[96,60],spacing=mobile?1:.5
 return [w,d].map((n,i)=>Math.max(16,Math.min(caps[i],Math.ceil(n/spacing))))
}
// Metres below mean water. The inner part of the sandy shelf follows the
// walkable beach mesh. Its slope continues under the boat out to the drop-off.
export function seaDepth(x,z){
 const radius=sandRadius(x,z)
 const shelf=SEA_LEVEL-sandHeight(radius)
 const offshore=Math.max(0,radius-1.2)
 const bed=.36*Math.sin(x*.18+z*.24)+.27*Math.sin(x*.33-z*.17)+.52*Math.sin(z*.31)
 return Math.max(0,shelf+offshore*(.31+bed*.39)+.23*offshore*offshore)
}
export function seaSwell(x,z,t){
 return Math.sin(.22*x+.38*z-.65*t)*.12+Math.sin(-.51*x+.19*z-.91*t)*.055+Math.sin(1.35*x+.72*z-1.4*t)*.018
}
