import {filmZone,roomZ} from './places.js'
import {hotelFloors} from './hotelLayout.js'
import {galleryY} from './terrain.js'
import {TAVERN_INNER,TAVERN_NAME} from '../tavernLayout.js'
import {cafeLocal,CAFE_UPPER_LEVEL,cinemaZ} from '../cafeExpansion.js'
import {CINEMA_ROOM} from '../cinemaRoomLayout.js'
import {UPPER_BOUNDS} from '../cafeUpperLayout.js'
import {localShopPoint} from '../alleyInteriorLayout.js'
import {factoryRoom} from '../villageLayout.js'

const cafe={id:'cafe',name:'BOOk 북카페'}
const tavern={id:'pub',name:TAVERN_NAME}
export function shopAt(zone){
 if(zone===TAVERN_NAME)return tavern
 if(zone==='북카페'||zone?.startsWith('BOOk '))return cafe
 const film=filmZone(zone)
 if(film&&!film.secret)return film
}
export function planLevels(id){
 if(id==='mendls')return hotelFloors
 if(id==='akari')return [0,galleryY]
 if(id==='cafe')return [0,CAFE_UPPER_LEVEL]
 return [0]
}
export function planBounds(shop,floor){
 if(shop.id==='cafe')return floor?UPPER_BOUNDS:[-34,-16,15,cinemaZ(CINEMA_ROOM.front+17)]
 const {w,d}=shop.id==='pub'?TAVERN_INNER:shop.id==='bonbon'?factoryRoom:shop
 return [-w/2,w/2,-d/2,d/2]
}
export function planLocation(shop,player){
 if(!player)return null
 const {x,z,level,yaw=0}=player
 const floors=planLevels(shop.id)
 const floor=floors.reduce((n,h,i)=>Math.abs(h-level)<Math.abs(floors[n]-level)?i:n,0)
 const room=shop.id==='pub'?TAVERN_INNER:shop.id==='bonbon'?factoryRoom:null
 const [a,b]=room?localShopPoint(room,x,z):shop.id==='cafe'?cafeLocal(x,z):[x-shop.cx,z-roomZ]
 const [left,right,back,front]=planBounds(shop,floor)
 // Street façades share shop labels with the interiors. Only show the plan indoors.
 if(a<left-.5||a>right+.5||b<back-.5||b>front+.5)return null
 return {x:a,z:b,floor,angle:(yaw+(room?.turn||0))*180/Math.PI}
}
