import {orderSnapshot} from './cafeDrink.js'
import {cafeLocal,PRIVATE_ROOMS} from './cafeExpansion.js'

// Visitor-side approach zones, not the positions of objects behind the counter.
export function cafeBrowseAction(player){
 const [x,z]=cafeLocal(player.x,player.z)
 if(Math.abs(player.level-7.2)<.1){
  const room=PRIVATE_ROOMS.find(r=>Math.abs(x-r.x)<.7&&z>22.15&&z<23.2)
  return room?{type:'cafePrivate',roomId:room.id,label:room.name+' · 예약 수첩 확인'}:null
 }
 if(Math.abs(player.level)>.1)return null
 if(x>-20.2&&x<-18.55&&z>20.65&&z<21.35)return {type:'cafeMenu',label:'메뉴 보기 · 음료 주문'}
 if(x>-18.3&&x<-16.5&&z>20.65&&z<21.35)return {type:'cafePickup',label:orderSnapshot()?'준비된 음료 받기':'음료 수령 안내'}
 if(x>-25.25&&x<-20.25&&z>16.7&&z<18)return {type:'cafeGoods',label:'유령단 굿즈 살펴보기'}
 if((x>-31&&x<-27.8&&z>16.6&&z<24)||(x>-29.7&&x<-25.5&&z>16.3&&z<17.2))return {type:'cafeBooks',label:'진열된 책 소개 보기'}
 if(x>-19.6&&x<-16.35&&z>21&&z<23.5)return {type:'cafe',label:'책방지기의 초대장 펼치기'}
 return null
}
