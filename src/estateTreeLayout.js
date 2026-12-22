import {CINEMA_ROOM} from './cinemaRoomLayout.js'
import {meadowHeight} from './meadowLayout.js'
import {cafeX,cafeZ,cinemaZ} from './cafeExpansion.js'
import {filmGround} from './filmAlley/places.js'
import {ALLEY_BOUNDS,ALLEY_APPROACH} from './villageLayout.js'
let cachedEnd=null,cached=[],cells=new Map()
export function estateTreePositions(end=45){
 if(end===cachedEnd)return cached
 const buildings=[[-21,15,-30,12.5],[7.5,end+8,-6.5,6.5],[cafeX(-34),cafeX(-12),cafeZ(15),cafeZ(cinemaZ(CINEMA_ROOM.front+17))],ALLEY_BOUNDS,ALLEY_APPROACH,filmGround]
 cached=Array.from({length:90},(_,i)=>{const east=i<42,bank=i>=64
  const x=bank?8+(i*5.17)%33:east?30+(i*7.31)%34:-35+(i*5.17)%67,z=bank?19+(i*9.21)%26:east?-3+(i*11.67)%47:120+(i*7.13)%18
  return [x,z>=34?meadowHeight(x,z):x<28.2&&z>6.7&&z<27.1?-5.5:0,z]
 }).concat(Array.from({length:8},(_,i)=>{const x=-26.5+(i%3)*2.1,z=51+Math.floor(i/3)*3.1;return [x,meadowHeight(x,z),z]})).filter(([x,,z])=>!(Math.abs(x)<11&&z>10&&z<34)&&!buildings.some(([l,r,b,f])=>x>l-4&&x<r+4&&z>b-4&&z<f+4))
 cachedEnd=end;cells=new Map()
 for(const p of cached){const key=`${Math.floor(p[0]/4)},${Math.floor(p[2]/4)}`;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(p)}
 return cached
}
export function estateTrunkBlocks(x,z,y,end=45){
 if((x>-25&&x<end+12&&z>-34&&z<10.5)||(Math.abs(x)<11&&z>10&&z<34))return false
 estateTreePositions(end)
 const cx=Math.floor(x/4),cz=Math.floor(z/4)
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(const p of cells.get(`${cx+dx},${cz+dz}`)||[]){if(Math.abs(y-p[1])<.6&&(x-p[0])**2+(z-p[2])**2<.62**2)return true}
 return false
}
