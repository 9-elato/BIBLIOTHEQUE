import {CAFE_SCALE,cafeX,cafeZ,cafeLocal,cinemaInside,cinemaZ} from './cafeExpansion.js'
import {CINEMA_ROOM} from './cinemaRoomLayout.js'
import {GOODS_ISLAND,BOOK_BAYS,CURATION_CASE,MAGAZINE_RACK} from './cafeZoning.js'
export const CAFE_BOUNDS=[cafeX(-34),cafeX(-16),cafeZ(15),cafeZ(31)]
export const CAFE_LOCAL_SEATS=[[-18.5,26.2],[-18.5,28.7],[-25,26],[-21,26],[-23,29]]
export const CAFE_SEATS=CAFE_LOCAL_SEATS.map(([x,z])=>[cafeX(x),cafeZ(z)])
export const CAFE_SEAT_TURNS=[Math.PI/2,Math.PI/2,0,0,Math.PI]
export const CAFE_FLOOR_LAMPS=[[-26.5,25.1],[-22.5,25.1],[-17.5,30.1],[-20,29.2]]
// Local display coordinates shared by rendering, interaction zones and audits.
export const CAFE_SERVICE={
 invitation:[-18.2,0,21.4],
 menu:[-20.8,1.80,20.02],
 pickup:[-17.25,1.405,20.02],
 grinder:[-17.3,1.40,17.3],
 drips:[[-17.3,1.425,18.15],[-17.3,1.425,18.95]],
 kettle:[-20.5,1.6,16.4],
 orderApproach:[-20.8,20.95],pickupApproach:[-17.25,21.15],workApproach:[-19,18.2],
}
export const CAFE_NOOKS=[
 {id:'window-table-0',p:[-17.48,.35,26.2],s:[.46,.7,.55],c:'#947354'},
 {id:'window-table-1',p:[-17.48,.35,28.7],s:[.46,.7,.55],c:'#947354'},
 {id:'north-return',p:[-26.05,.46,26.25],s:[.9,.34,1.25],c:'#e4dac9'},
 {id:'south-return',p:[-22.05,.46,26.25],s:[.9,.34,1.25],c:'#e4dac9'},
 {id:'hearth',p:[-20.5,.65,29.8],s:[1.35,1.3,.7],c:'#6a6358'},
 {id:'north-side-table',p:[-23.9,.35,26.5],s:[.55,.7,.7],c:'#947354'},
 {id:'south-side-table',p:[-19.9,.35,26.5],s:[.55,.7,.7],c:'#947354'},
 {id:'floor-table',p:[-24.3,.24,29],s:[.55,.48,.7],c:'#947354'},
]
// These points drive both the visible coasters and the held-cup animation.
export const CAFE_SEAT_TABLES=['window-table-0','window-table-1','north-side-table','south-side-table','floor-table'].map((id,i)=>{
 const t=CAFE_NOOKS.find(t=>t.id===id)
 return {seatId:`cafe-seat-${i}`,local:[t.p[0],t.p[1]+t.s[1]/2+.014,t.p[2]+(i===2||i===3?.17:0)],tableId:id}
})
export const CAFE_DISPLAY_Z=BOOK_BAYS.map(b=>b.z)
export const CAFE_BAR_PARTS=[
 // The spine fills only the gap between the two returns: no coplanar tops.
 {id:'cafe-counter',p:[-17.25,.65,18.05],s:[1.2,1.3,2.5],top:[1.4,.12,2.3]},
 {id:'cafe-counter-return',p:[-19.2,.65,19.85],s:[5.1,1.3,1.1],top:[5.3,.12,1.3]},
 {id:'cafe-counter-north',p:[-19.2,.65,16.4],s:[5.1,1.3,.8],top:[5.3,.12,1]}
]
export const CAFE_GOODS_RECT=GOODS_ISLAND.rect
const LOCAL_SOLIDS=[
 {id:"cafe-invitation",rect:[-18.55,-17.85,21.1,21.7]},
 ...CAFE_FLOOR_LAMPS.map(([x,z])=>({id:`cafe-lamp-${x}`,rect:[x-.25,x+.25,z-.25,z+.25]})),
 ...[17.2,28.1].map(z=>({id:`cafe-terrace-bench-${z}`,rect:[-15.31,-14.54,z-1.25,z+1.25]})),
 ...[25.1,29.2].map(z=>({id:`cafe-window-books-${z}`,rect:[-17.05,-16.35,z-.6,z+.6]})),
 {id:'cafe-magazine-rack',rect:MAGAZINE_RACK.rect},
 ...BOOK_BAYS.map(({id,x,z,width,depth})=>({id,rect:[x-width/2,x+width/2,z-depth/2,z+depth/2]})),
 {id:'cafe-mailbox',rect:[-18.225,-17.375,23.725,23.975]},

 ...CAFE_NOOKS.map(({id,p:[x,y,z],s:[w,h,d]})=>({id,rect:[x-w/2,x+w/2,z-d/2,z+d/2]})),
 ...CAFE_BAR_PARTS.map(({id,p:[x,y,z],top:[w,h,d]})=>({id,rect:[x-w/2,x+w/2,z-d/2,z+d/2]})),

 {id:'cafe-curation',rect:[CURATION_CASE.x-CURATION_CASE.width/2,CURATION_CASE.x+CURATION_CASE.width/2,CURATION_CASE.z-CURATION_CASE.depth/2,CURATION_CASE.z+CURATION_CASE.depth/2]},
 {id:'cafe-goods',rect:CAFE_GOODS_RECT},
 ...CAFE_LOCAL_SEATS.map(([x,z],i)=>({id:`cafe-seat-${i}`,rect:i<2?[x-.61,x+.61,z-.72,z+.72]:[x-.6,x+.6,z-.48,z+.48]})),

]
export const CAFE_SOLIDS=LOCAL_SOLIDS.map(s=>({...s,rect:[cafeX(s.rect[0]),cafeX(s.rect[1]),cafeZ(s.rect[2]),cafeZ(s.rect[3])]}))
export function inCafe(x,z){[x,z]=cafeLocal(x,z);return x>-34&&x<-16&&z>15&&z<31}
export function cafeWalk(x,z){
 if(cinemaInside(x,z))return true;
 [x,z]=cafeLocal(x,z)
 if(x>-34.35&&x<-15.65&&z>30.6&&z<cinemaZ(CINEMA_ROOM.front+17)+.35)return false
 if(x<=-34||x>=-12.75||z<=14.7||z>=31.3)return null
 // Keep the full avatar inside the garden path and clear of both doorway jambs.
 if(x>-16.4){if(z<15.35||z>30.65)return false;if(x< -15.5&&!(z>21+.23&&z<23.5-.23))return false;return !LOCAL_SOLIDS.some(({rect:[l,r,b,f]})=>x>l-.23&&x<r+.23&&z>b-.23&&z<f+.23)}
 if(x<-33.65||z<15.35||z>30.65)return false
 return !LOCAL_SOLIDS.some(({rect:[l,r,b,f]})=>x>l-.23&&x<r+.23&&z>b-.23&&z<f+.23)
}
