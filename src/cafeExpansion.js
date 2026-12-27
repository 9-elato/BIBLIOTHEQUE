import {UPPER_BOUNDS,UPPER_STAIR_VOID,PRIVATE_ROOM_LAYOUT,PRIVATE_PARTITIONS,EXHIBITION_WALLS,UPPER_GUARDS,EXHIBITION_GOODS_RECT} from './cafeUpperLayout.js'
import {CINEMA_ROOM,CINEMA_SEATS,cinemaHeight} from './cinemaRoomLayout.js'
import {LOBBY_FIXTURES,lobbyFixtureRect} from './cinemaLobbyLayout.js'
import {CINEMA_CURTAIN_LAYOUT} from './cinemaCurtainLayout.js'
import {CAFE_OFFSET} from './villageLayout.js'
export const CAFE_SCALE=2.2/1.5/Math.sqrt(2)
export const cafeX=x=>CAFE_OFFSET[0]-16+(x+16)*CAFE_SCALE
export const cafeZ=z=>CAFE_OFFSET[1]+22.25+(z-22.25)*CAFE_SCALE
export const cafeLocal=(x,z)=>[(x-CAFE_OFFSET[0]+16)/CAFE_SCALE-16,(z-CAFE_OFFSET[1]-22.25)/CAFE_SCALE+22.25]
export const CAFE_UPPER_LEVEL=7.2
export const cinemaCurtain={open:false,clear:false}
export function cinemaCurtainBlocks(x,z){
 const [a,b]=cafeLocal(x,z),r=.28/CAFE_SCALE,c=CINEMA_CURTAIN_LAYOUT
 return !cinemaCurtain.clear&&a>c.closed[0]-c.halfWidth-r&&a<c.closed[1]+c.halfWidth+r&&Math.abs(b-cinemaZ(c.z+17))<c.depth*.65+r
}
export const CAFE_STAIR={id:'cafe',from:[cafeX(-33.2),0,cafeZ(29.4)],to:[cafeX(-33.2),7.2,cafeZ(17)],width:2,steps:40}
// Annex depth is compressed independently; all physics and props use this mapping.
export const cinemaZ=z=>32+(z-32)*.65
export const CINEMA_LOCAL_CHAIRS=CINEMA_SEATS.map(([,x,z])=>[x,z,cinemaHeight(z)])
export const CINEMA_CHAIRS=CINEMA_LOCAL_CHAIRS.map(([x,z,level],i)=>({code:CINEMA_SEATS[i][0],x:cafeX(x),z:cafeZ(cinemaZ(z+17)),level}))
export function cinemaGround(x,z){const [a,b]=cafeLocal(x,z),v=(b-32)/.65+15;return a>-33.65&&a<-16.35?cinemaHeight(v):0}
export const privateInside=(x,z)=>{const [a,b]=cafeLocal(x,z);return a>UPPER_BOUNDS[0]+.35&&a<UPPER_BOUNDS[1]-.35&&b>UPPER_BOUNDS[2]+.35&&b<UPPER_BOUNDS[3]-.35}
export function cinemaFloor(x,z){const [a,b]=cafeLocal(x,z);const [l,r,n,s]=UPPER_STAIR_VOID;return privateInside(x,z)&&!(a>l&&a<r&&b>n&&b<s)}

export const cinemaInside=(x,z)=>{const [a,b]=cafeLocal(x,z);return a>-33.65&&a<-16.35&&b>30.6&&b<cinemaZ(CINEMA_ROOM.front+17-.35)&&(b>32.35||(a>-30.77&&a<-29.23))}
export const PRIVATE_ROOMS=PRIVATE_ROOM_LAYOUT
export const PRIVATE_PANTRY={x:-35,z:39.3,approach:{x:cafeX(-35),z:cafeZ(37.7)}}
export const privateDoorApproach=r=>({x:cafeX(r.doorX+1),z:cafeZ(r.doorZ)})
export function privatePoint(r,x,z){return {x:cafeX(r.x)+Math.cos(r.turn)*x+Math.sin(r.turn)*z,z:cafeZ(r.z)-Math.sin(r.turn)*x+Math.cos(r.turn)*z}}
export function privateCorners(r,x,z,w,d){return [[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>privatePoint(r,x+a*w/2,z+b*d/2))}
export function privateRect(r,x,z,w,d){const corners=privateCorners(r,x,z,w,d);return [Math.min(...corners.map(p=>p.x)),Math.max(...corners.map(p=>p.x)),Math.min(...corners.map(p=>p.z)),Math.max(...corners.map(p=>p.z))]}
export const PRIVATE_WALL_RECTS=PRIVATE_PARTITIONS
const worldRect=r=>[cafeX(r[0]),cafeX(r[1]),cafeZ(r[2]),cafeZ(r[3])]
export const privateSolids=[
 ...PRIVATE_WALL_RECTS.map((rect,i)=>({id:'private-wall-'+i,floor:7.2,rect:worldRect(rect)})),
 {id:'private-pantry',floor:7.2,rect:worldRect([-37.5,-32.5,38.7,39.9])},
 // Keep conservative AABBs for walking and exact oriented corners for layout review.
 ...PRIVATE_ROOMS.flatMap(r=>[['',0,0,1.36,1.3],['-table',-1.5,0,.8,.8],['-foot',-.55,1.35,1,.6]]
  .map(([suffix,...dims])=>({id:r.id+suffix,floor:7.2,rect:privateRect(r,...dims),footprint:privateCorners(r,...dims)}))),
 ...UPPER_GUARDS.map((rect,i)=>({id:'private-stair-guard-'+i,floor:7.2,rect:worldRect(rect)})),
 ...EXHIBITION_WALLS.map((rect,i)=>({id:'exhibition-wall-'+i,floor:7.2,rect:worldRect(rect)})),
 {id:'exhibition-goods',floor:7.2,rect:worldRect(EXHIBITION_GOODS_RECT)},
]
export const cinemaSolids=[
 {id:'cinema-screen-wall',floor:0,rect:worldRect([-34,-16,cinemaZ(CINEMA_ROOM.screen+17),cinemaZ(CINEMA_ROOM.front+17+.1)])},
 ...LOBBY_FIXTURES.map(f=>{const r=lobbyFixtureRect(f);return {id:'cinema-lobby-'+f.id,floor:0,rect:worldRect([r[0],r[1],cinemaZ(r[2]+17),cinemaZ(r[3]+17)])}}),
 ...[-31.06,-28.94].map((x,i)=>({id:'cinema-passage-wall-'+i,floor:0,rect:worldRect([x-.06,x+.06,31.12,32])})),
 ...[-31.02,-28.98].map((x,i)=>({id:'cinema-jamb-'+i,floor:0,rect:worldRect([x-.06,x+.06,30.87,31.17])})),
 ...CINEMA_CHAIRS.map((s,i)=>({id:`cinema-recliner-${i}`,floor:s.level,rect:[s.x-.97,s.x+.99,s.z-1.13,s.z+1.32]})),
 ...[[-34,-25,38.7,39],[-21,-16,38.7,39]].map((r,i)=>({id:'cinema-lobby-'+i,floor:0,rect:worldRect([r[0],r[1],cinemaZ(r[2]),cinemaZ(r[3])])})),
 ...[31,32].flatMap(z=>[[-34,-31,z-.12,z+.12],[-29,-16,z-.12,z+.12]].map((r,i)=>({id:'cinema-entry-'+z+'-'+i,floor:0,rect:worldRect(r)}))),...privateSolids]
