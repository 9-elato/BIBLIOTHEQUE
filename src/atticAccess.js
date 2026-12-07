export const ATTIC_DOOR_Z=3.7
export const ATTIC_ACCESS_STAIRS=[
 {id:'attic-approach',from:[-6.4,7.2,ATTIC_DOOR_Z],to:[-8.45,8.9,ATTIC_DOOR_Z],width:1.7,steps:12},
 {id:'attic',from:[-9.55,8.9,ATTIC_DOOR_Z],to:[-11.45,10.6,ATTIC_DOOR_Z],width:1.7,steps:12},
 {id:'attic-roof',from:[-9,7.8,.6],to:[-9,8.9,2.85],width:1.1,steps:10},
]
export const ATTIC_MID_LANDING={rect:[-9.55,-8.45,2.85,4.55],level:8.9}
export const ATTIC_GALLERY_LINK={rect:[-7.25,-5.55,2.85,5.25],level:7.2}
export const ROOF_REST={rect:[-11.3,-8.1,-9.8,.6],level:7.8}
export const ROOF_REGIONS=[ROOF_REST.rect,[-17.5,-11.3,-9.8,-6.8]]
export const ROOF_SEATS=[-15.8,-13.4].map((x,i)=>({id:'roof-reading-'+i,label:'지붕 정원 독서 벤치',x,z:-7.4,turn:Math.PI,level:7.8,height:.58}))
export const ROOF_FIXTURES=[{id:'roof-reading-bench',floor:7.8,rect:[-17,-12.2,-7.85,-6.95]},{id:'roof-cup-table',floor:7.8,rect:[-12.1,-11.5,-9.4,-8.8]}]
export const ROOF_RAILS=[
 {rect:[-11.3,-11.22,-6.8,.6],floor:7.8},{rect:[-8.18,-8.1,-9.8,.6],floor:7.8},
 {rect:[-17.5,-8.1,-9.8,-9.72],floor:7.8},{rect:[-17.5,-17.42,-9.8,-6.8],floor:7.8},
 {rect:[-17.5,-11.3,-6.88,-6.8],floor:7.8},
 {rect:[-11.3,-9.55,.52,.6],floor:7.8},{rect:[-8.45,-8.1,.52,.6],floor:7.8},
 {rect:[-9.55,-8.45,4.5,4.58],floor:8.9},
 {rect:[-7.29,-7.21,4.6,5.2],floor:7.2},{rect:[-5.59,-5.51,2.85,5.2],floor:7.2},
 {rect:[-6.4,-5.55,2.81,2.89],floor:7.2},
].map((r,i)=>({...r,id:'attic-roof-rail-'+i}))
// A real opening through the western hall wall, with headroom over both stair flights.
export const ATTIC_HALL_PANELS=[
 {p:[-7.75,6.25,.1],s:[.25,1.9,14.6]},
 {p:[-7.75,14,.1],s:[.25,4.4,14.6]},
 {p:[-7.75,9.5,(-7.2+2.65)/2],s:[.25,4.6,9.85]},
 {p:[-7.75,9.5,(4.75+7.4)/2],s:[.25,4.6,2.65]},
]
