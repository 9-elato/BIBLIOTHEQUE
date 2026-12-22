import {UPPER_OUTER_WALLS,EXHIBITION_WALLS} from './cafeUpperLayout.js'
import {cafeX,cafeZ,PRIVATE_WALL_RECTS} from './cafeExpansion.js'

// Wall volumes also apply between floors on the staircase. Furniture stays
// floor-specific. Shoulder clearance is larger than the foot/path radius.
export const CAFE_WALL_CLEARANCE=.38
const wall=(rect,bottom,top)=>({rect:[cafeX(rect[0]),cafeX(rect[1]),cafeZ(rect[2]),cafeZ(rect[3])],bottom,top})
export const CAFE_WALL_VOLUMES=[
 wall([-34.14,-33.86,15,31],0,7),
 wall([-34,-16,14.875,15.125],0,7),
 wall([-34,-31,30.875,31.125],0,7),wall([-29,-16,30.875,31.125],0,7),
 wall([-16.125,-15.635,15,20.94],0,7),wall([-16.125,-15.635,23.56,31],0,7),
 ...UPPER_OUTER_WALLS.map(rect=>wall(rect,7.2,13.6)),
 ...EXHIBITION_WALLS.map(rect=>wall(rect,7.2,13.6)),
 ...PRIVATE_WALL_RECTS.map(rect=>wall(rect,7.2,13.6)),
]
let installed=[]
export function installGalleryWalls(rects){
 const volumes=rects.map(rect=>wall(rect,7.2,13.6))
 installed=volumes
 return ()=>{if(installed===volumes)installed=[]}
}
export function cafeWallBlocks(x,z,level){
 const blocks=({rect:r,bottom,top})=>level>=bottom-.12&&level<top&&x>r[0]-CAFE_WALL_CLEARANCE&&x<r[1]+CAFE_WALL_CLEARANCE&&z>r[2]-CAFE_WALL_CLEARANCE&&z<r[3]+CAFE_WALL_CLEARANCE
 return CAFE_WALL_VOLUMES.some(blocks)||installed.some(blocks)
}
