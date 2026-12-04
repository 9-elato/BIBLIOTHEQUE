import {CAFE_OFFSET} from './villageLayout.js'
// All cafe floors meet edge-to-edge at y=0; no coplanar slabs at the doorway.
export const CAFE_FLOOR_TILES=[
 {id:'cinema-passage',rect:[-31,-29,31,32],color:'#9a7955'},
 {id:'interior',rect:[-34,-16.2,15,31],color:'#9a7955'},
 {id:'interior-north-edge',rect:[-16.2,-16,15,21],color:'#9a7955'},
 {id:'interior-south-edge',rect:[-16.2,-16,23.5,31],color:'#9a7955'},
 {id:'door-sill',rect:[-16.2,-15.8,21,23.5],color:'#ac9474'},
 {id:'terrace',rect:[-15.8,-12.8,15,31],color:'#a28a6b'},
 {id:'terrace-north-edge',rect:[-16,-15.8,15,21],color:'#a28a6b'},
 {id:'terrace-south-edge',rect:[-16,-15.8,23.5,31],color:'#a28a6b'},
 {id:'threshold',rect:[-12.8,-12,21,23.5],color:'#a28a6b'},
]
export const CAFE_GARDEN_BOUNDS=[-38+CAFE_OFFSET[0],-35.1+CAFE_OFFSET[0],13.5+CAFE_OFFSET[1],32+CAFE_OFFSET[1]]
export function cafeGardenHeight(x,z){
 x-=CAFE_OFFSET[0];z-=CAFE_OFFSET[1]
 // Flush at the coast and at the meadow, gently raised within the planting strip.
 const u=Math.max(0,Math.min(1,(x+38)/2.9)),v=Math.max(0,Math.min(1,(z-13.5)/18.5))
 return -.035+.13*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)
}
export const CAFE_GARDEN_TREES=Array.from({length:7},(_,i)=>{
 const x=-36.8+Math.sin(i*2.1)*.45+CAFE_OFFSET[0],z=14.6+i*2.55+CAFE_OFFSET[1]
 return [x,cafeGardenHeight(x,z),z,.48]
})
