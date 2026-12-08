import {orderSnapshot} from './cafeDrink.js'
import {cafeLocal,PRIVATE_ROOMS,PRIVATE_PANTRY} from './cafeExpansion.js'

import {CAFE_SERVICE} from './cafeLayout.js'
import {GOODS_ISLAND,BOOK_BAYS,CURATION_CASE,MAGAZINE_RACK} from './cafeZoning.js'
// Visitor-side approach zones, not the positions of objects behind the counter.
export function cafeBrowseAction(player){
 const [x,z]=cafeLocal(player.x,player.z)
 if(Math.abs(player.level-7.2)<.1){
  if(Math.hypot(player.x-PRIVATE_PANTRY.approach.x,player.z-PRIVATE_PANTRY.approach.z)<1.1)return {type:'cafePantry',label:'커피 내리기 · 다과 챙기기'}
  const room=PRIVATE_ROOMS.find(r=>Math.abs(z-r.doorZ)<.8&&x>r.doorX+.15&&x<r.doorX+1.8)
  if((x>-31.2&&x<-28.6&&z>16&&z<18.6)||(x>-29.5&&x<-25.5&&z>37.4&&z<39))return {type:'cafeExhibition',goodsZone:z>37,label:z>37?'전시 굿즈 살펴보기':'기획 전시 안내 · 작품 보기'}
  return room?{type:'cafePrivate',roomId:room.id,label:room.name+' · 자유 이용 안내'}:null
 }
 if(Math.abs(player.level)>.1)return null
 if(Math.hypot(x-MAGAZINE_RACK.approach[0],z-MAGAZINE_RACK.approach[1])<1)return {type:'cafeMagazine',label:'BOOk 소식 파일철 펼치기'}
 if(Math.abs(x-CAFE_SERVICE.orderApproach[0])<.8&&z>20.65&&z<21.5)return {type:'cafeMenu',label:'메뉴 보기 · 음료 주문'}
 if(x>-18.3&&x<-16.5&&z>20.65&&z<21.35)return {type:'cafePickup',label:orderSnapshot()?'준비된 음료 받기':'음료 수령 안내'}
 if(x>GOODS_ISLAND.rect[0]&&x<GOODS_ISLAND.rect[1]&&z>20.5&&z<21.6)return {type:'cafeGoods',label:'유령단 굿즈 살펴보기'}
 if((BOOK_BAYS.some(b=>Math.abs(x-b.x)<b.width/2)&&z>16.55&&z<17.8)||(Math.abs(x-CURATION_CASE.x)<1.9&&z>28.6&&z<29.65))return {type:'cafeBooks',label:'진열된 책 소개 보기'}
 if(x>-19.6&&x<-16.35&&z>21&&z<23.5)return {type:'cafe',label:'책방지기의 초대장 펼치기'}
 return null
}
