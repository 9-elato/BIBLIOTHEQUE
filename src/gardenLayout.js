import {onStationGround} from './transportLayout.js'
// Shared by the garden meshes and walking collision bounds.
// Keep a continuous turning apron from every parking bay to the central path.
export const STATION_EXIT_CLEARANCE=[-10.2,.4,26.2,30.3]
const inExit=(x,z)=>x>=STATION_EXIT_CLEARANCE[0]&&x<=STATION_EXIT_CLEARANCE[1]&&z>=STATION_EXIT_CLEARANCE[2]&&z<=STATION_EXIT_CLEARANCE[3]
export const GARDEN_ROCKS=[-1,1].flatMap(side=>Array.from({length:7},(_,i)=>({x:side*(3.4+(i%3)*.55),z:17.7+i*1.55,color:['#a48862','#809469','#9da873'][i%3]}))).filter(p=>!onStationGround(p.x,p.z,.6)&&!inExit(p.x,p.z))
export const GARDEN_BENCHES=[[-5.6,19],[5.6,25]]
export const GARDEN_BEDS=[[-6,23.5],[6,19]]
// The western tree leaves clearance above the transport shelter in summer too.
export const GARDEN_TREES=[[-10,16],[10,16],[-11,26.3],[10,31.5]]
export const GARDEN_LAMPS=[[-2.65,18],[2.65,18],[-2.65,24.5],[2.65,27]]
export const GARDEN_SOLIDS=[
 {id:'vestibule-console',rect:[-2.65,-2.01,8.70,10.40]},
 {id:'vestibule-coat-stand',rect:[2.10,2.30,9.90,10.10]},
 ...GARDEN_BENCHES.map(([x,z])=>({id:'garden-bench',rect:[x-1.5,x+1.5,z-.55,z+.55]})),
 ...GARDEN_BEDS.map(([x,z])=>({id:'garden-flowerbed',rect:[x-1.6,x+1.6,z-1,z+1]})),
 ...GARDEN_TREES.map(([x,z])=>({id:'garden-tree',rect:[x-.45,x+.45,z-.45,z+.45]})),
 ...GARDEN_LAMPS.map(([x,z])=>({id:'garden-lantern',rect:[x-.22,x+.22,z-.22,z+.22]})),
 {id:'mailbox',rect:[-5.95,-4.95,13.15,13.85]},
 {id:'umbrella-stand',rect:[2.1,2.48,8.85,9.55]},
]
