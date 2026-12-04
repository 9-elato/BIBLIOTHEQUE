export const ATTIC_DOOR_Z=3.7
export const ATTIC_ACCESS_STAIRS=[
 {id:'attic-approach',from:[-6.4,7.2,ATTIC_DOOR_Z],to:[-8.45,8.9,ATTIC_DOOR_Z],width:1.7,steps:12},
 {id:'attic',from:[-9.55,8.9,ATTIC_DOOR_Z],to:[-11.45,10.6,ATTIC_DOOR_Z],width:1.7,steps:12},
 {id:'attic-roof',from:[-9,7.8,.6],to:[-9,8.9,2.85],width:1.1,steps:10},
]
export const ATTIC_MID_LANDING={rect:[-9.55,-8.45,2.85,4.55],level:8.9}
export const ATTIC_GALLERY_LINK={rect:[-7.25,-5.55,2.85,5.25],level:7.2}
export const ROOF_REST={rect:[-11,-8.1,-2.7,.6],level:7.8}
export const ROOF_RAILS=[
 {rect:[-11,-10.92,-2.7,.6],floor:7.8}, {rect:[-8.18,-8.1,-2.7,.6],floor:7.8},
 {rect:[-11,-8.1,-2.7,-2.62],floor:7.8},
 {rect:[-11,-9.55,.52,.6],floor:7.8},{rect:[-8.45,-8.1,.52,.6],floor:7.8},
 {rect:[-9.55,-8.45,4.5,4.58],floor:8.9},
 {rect:[-7.29,-7.21,4.6,5.2],floor:7.2},
 {rect:[-5.59,-5.51,2.85,5.2],floor:7.2},
 {rect:[-6.4,-5.55,2.81,2.89],floor:7.2},
].map((r,i)=>({...r,id:'attic-roof-rail-'+i}))
