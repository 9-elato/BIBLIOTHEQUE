export const BASEMENT_HEIGHT=-5.2
export const BASEMENT_STAIR={id:'basement',from:[3.5,0,-4.8],to:[12.7,BASEMENT_HEIGHT,-4.8],width:1.6,steps:32}
export const BASEMENT_OPENING=[3.48,12.75,-5.6,-4.0]
// Upper-floor guardrails around the basement stairwell, shared by rendering and collision.
export const BASEMENT_GROUND_GUARDS=[-1,1].map(side=>({
 id:`basement-ground-guard-${side}`,
 rect:[3.495,12.745,-4.8+side*.85-.035,-4.8+side*.85+.035],
}))
export const BASEMENT_BOUNDS=[7.4,26,-6.65,6.5]
export const SPRING_WALK_REGION=[14,28,6.2,20.3]
export const SPRING_OUTDOOR_REGION=[10,28,20.3,27]
export const SPRING_CANOPY_HEIGHT=6.2
export const SPRING_POOL={x:22.1,z:8.6,rx:2.45,rz:7.2,barrier:[19.3,24.9,1.05,16.15]}
export const SPRING_WATER_HEIGHT=.13
export const SPRING_BENCH_TOP=-.28
export const SPRING_BATH={id:'spring-bath',label:'숲 온천',level:BASEMENT_HEIGHT,height:-.28,turn:-Math.PI/2,entry:{x:25.27,z:8.6},anchor:{x:23.85,z:8.6},bathing:true}
export const SPRING_DRY_BENCH={id:'spring-dry-bench',label:'온천 마른 휴식 벤치',x:27.2,z:8.6,turn:-Math.PI/2,level:BASEMENT_HEIGHT,height:.54,rect:[26.72,27.68,7.45,9.75]}
export const SPRING_LANTERNS=[[18.35,1],[25.85,1],[18.35,17.65],[25.85,17.65],[25.85,5],[25.85,13],[15.1,8],[15.1,16],[15.1,22.5],[21,25.5],[26.8,22.5]]
export const BASEMENT_CEILING=-.30
export const BASEMENT_PORTAL={x:17.92,z:-.05,width:2.1,clearHeight:4.65}
export const SPRING_COURT=[7.4,14,6.5,19.85]
export const COURT_DOOR=[8.45,9.95]
export const COURT_DECK_OPENING=[8.6,11.6]
export const COURT_BENCH={id:'spring-court-bench',label:'온천 안뜰 벤치',x:8.15,z:13.6,turn:Math.PI/2,level:BASEMENT_HEIGHT,height:.57,rect:[7.7,8.6,12.3,14.9]}
export const COURT_WALLS=[{id:'court-west-wall',rect:[7.15,7.4,6.4,20.2]},{id:'court-south-wall',rect:[7.15,13.9,19.85,20.2]}]
export const SPRING_CURBS=[
 {id:'spring-rear-curb',rect:[10,28,26.85,27.05]},
 ...[ [6.2,8.6],[11.6,20] ].map(([b,f],i)=>({id:'spring-west-curb-'+i,rect:[13.9,14.1,b,f]})),
 {id:'spring-garden-west-curb',rect:[9.9,10.1,20,27]},
 {id:'spring-east-curb',rect:[27.85,28.05,6.2,27]},
]
export const BASEMENT_WALLS=[
 {id:'basement-north-wall',rect:[7.3,26.1,-6.81,-6.63],color:'#75624c'},
 {id:'basement-west-south-wall',rect:[7.21,7.39,-3.95,6.7],color:'#86765e'},
 {id:'basement-west-north-wall',rect:[7.21,7.39,-6.725,-5.675],color:'#86765e'},
 {id:'basement-east-wall',rect:[26.01,26.19,-6.7,6.7],color:'#6e6a5c'},
]
export const BASEMENT_SOLIDS=[
 ...BASEMENT_WALLS,
 ...SPRING_CURBS,
 ...[[7.4,COURT_DOOR[0]],[COURT_DOOR[1],17.8]].map(([l,r],i)=>({id:'basement-forest-glass-'+i,rect:[l,r,6.45,6.65]})),
 ...COURT_WALLS,
 ...[[8.1,9],[12.6,18.9]].map(([x,z],i)=>({id:'court-lantern-'+i,rect:[x-.11,x+.11,z-.11,z+.11]})), {id:COURT_BENCH.id,rect:COURT_BENCH.rect},{id:'court-herb-bed',rect:[10.6,13.7,15.1,18.9]},{id:'court-cup-shelf',rect:[7.7,8.6,11.25,11.9]},
 ...[7.1,16.8].map(z=>({id:'spring-canopy-post-'+z,rect:[25.78,25.92,z-.07,z+.07]})),
 {id:'basement-stairwell-north',rect:[3.5,12.75,-5.83,-5.65]},
 {id:'basement-stairwell-south',rect:[3.5,12.75,-3.95,-3.77]},
 ...SPRING_LANTERNS.map(([x,z],i)=>({id:'spring-lantern-'+i,rect:[x-.09,x+.09,z-.09,z+.09]})),
 {id:'basement-sofa',rect:[10,16,3.55,5.25]},
 {id:'basement-table',rect:[11.35,14.65,1.9,3.1]},
 {id:'basement-fireplace',rect:[7.4,8.3,0,4.2]},
 {id:'forest-spring-pool',rect:SPRING_POOL.barrier},
 {id:SPRING_DRY_BENCH.id,rect:SPRING_DRY_BENCH.rect},
 {id:'basement-vanity',rect:[24.8,26,-4.5,-1]},
 {id:'basement-towel-bench',rect:[21.7,24.4,-1.1,-.3]},
 {id:'basement-partition-south',rect:[17.8,18.05,1,6.5]},
 {id:'basement-partition-north',rect:[17.8,18.05,-6.65,-1.1]},
]
// Rectangular slabs around the same aperture used by the stair navigation.
export function cutFloor(bounds,hole=BASEMENT_OPENING){
 const [l,r,b,f]=bounds,[hl,hr,hb,hf]=hole
 const a=Math.max(l,hl),c=Math.min(r,hr),d=Math.max(b,hb),e=Math.min(f,hf)
 if(a>=c||d>=e)return [bounds]
 return [[l,a,b,f],[c,r,b,f],[a,c,b,d],[a,c,e,f]].filter(([l,r,b,f])=>r-l>.001&&f-b>.001)
}
