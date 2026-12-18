import {READING_SOFA_SEATS} from './readingLoungeLayout.js'
import {CAFE_SEAT_TABLES,CAFE_SEATS,CAFE_SEAT_TURNS} from './cafeLayout.js'
import {cafeX,cafeZ} from './cafeExpansion.js'
export const isBookBarSeat=id=>READING_SOFA_SEATS.some(s=>s.id===id)
export const glassSeat=id=>id==='glass-bergere'||id==='glass-settee'
export const isCafeDrinkSeat=id=>glassSeat(id)||CAFE_SEAT_TABLES.some(s=>s.seatId===id)
export const isDrinkRestSeat=id=>isBookBarSeat(id)||isCafeDrinkSeat(id)
export function seatDrinkCoaster(id){
 if(id==='glass-bergere')return {x:-14.04,y:8.01,z:-32.22}
 if(id==='glass-settee')return {x:-18.49,y:8.01,z:-35.9}
 const t=CAFE_SEAT_TABLES.find(s=>s.seatId===id);return t?{x:cafeX(t.local[0]),y:t.local[1],z:cafeZ(t.local[2])}:bookBarCoaster(id)}
export const BOOKBAR_COASTER={side:-.92,front:.10,top:.85}
export function bookBarCoaster(id){const s=READING_SOFA_SEATS.find(s=>s.id===id);return s?{x:s.x+Math.cos(s.turn)*BOOKBAR_COASTER.side+Math.sin(s.turn)*BOOKBAR_COASTER.front,y:7.2+BOOKBAR_COASTER.top,z:s.z-Math.sin(s.turn)*BOOKBAR_COASTER.side+Math.cos(s.turn)*BOOKBAR_COASTER.front}:null}
export const createBookBarRest=(cafe=false)=>({cafe,relaxed:!cafe,lean:0,stage:'held',elapsed:0,leaving:false})
export const bookBarBusy=s=>s&&(!['held','parked'].includes(s.stage)||s.leaving||Math.abs(s.lean-(s.relaxed?.12:0))>.012)
export function applyBookBarAction(seating,action,drink){
 if(!isDrinkRestSeat(seating?.seat.id)||seating.phase!=='seated'||bookBarBusy(seating.bookbar))return false
 const s=seating.bookbar||(seating.bookbar=createBookBarRest(isCafeDrinkSeat(seating.seat.id)))
 if(action==='rest'&&!s.cafe)s.relaxed=!s.relaxed
 else if(action==='sip'&&drink&&s.stage==='held'){s.stage='sipping';s.elapsed=0}
 else if(action==='glass'&&drink){s.stage=s.stage==='parked'?'lifting':'placing';s.elapsed=0}
 else return false
 return true
}
export function requestBookBarStand(seating){
 if(!isDrinkRestSeat(seating?.seat.id)||seating.phase!=='seated')return false
 const s=seating.bookbar||(seating.bookbar=createBookBarRest(isCafeDrinkSeat(seating.seat.id)));s.leaving=true;s.relaxed=false
 if(s.stage==='parked'){s.stage='lifting';s.elapsed=0}
 return true
}
export function advanceBookBarRest(state,dt,ready=true,hasDrink=true){
 const s={...(state||createBookBarRest())},step=Math.max(0,Math.min(.1,dt))
 s.hasDrink=hasDrink
 const target=ready&&s.relaxed&&!s.leaving?.12:0
 s.lean+=(target-s.lean)*(1-Math.exp(-5*step))
 if(!hasDrink){s.stage='held';s.elapsed=0}
 if(ready&&!['held','parked'].includes(s.stage)){
  s.elapsed+=step
  if(s.elapsed>=(s.stage==='sipping'?3.2:1)){
   s.stage=s.stage==='placing'?'parked':'held';s.elapsed=0
   if(s.leaving&&s.stage==='parked')s.stage='lifting'
  }
 }
 return s
}
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
export function bookBarGlassMotion(s){return {
 sip:s?.stage==='sipping'?smooth(s.elapsed/.85)*(1-smooth((s.elapsed-2.1)/1.1)):0,
 shelf:s?.stage==='parked'?1:s?.stage==='placing'?smooth(s.elapsed):s?.stage==='lifting'?1-smooth(s.elapsed):0,
 reach:s?.stage==='parked'?0:1,
}}
export const bookBarCanStand=s=>s?.leaving&&s.stage==='held'&&s.lean<.012
export function bookBarRestLabel(s){return s?.leaving?'잔을 정리하고 일어날 준비 중':s?.stage==='sipping'?(s.cafe?'음료 한 모금 마시는 중':'칵테일 한 모금 마시는 중'):s?.stage==='placing'?'받침에 잔 내려놓는 중':s?.stage==='lifting'?'잔을 다시 드는 중':bookBarBusy(s)?'편안한 자세로 조절 중':s?.stage==='parked'?(s.relaxed?'잔을 내려놓고 기대어 쉬는 중':'잔을 내려놓고 앉아 쉬는 중'):s?.cafe?'북카페에서 쉬는 중':s?.relaxed?'코타츠에 기대어 쉬는 중':'코타츠에 앉아 쉬는 중'}

export function seatDrinkHand(id){
 const i=CAFE_SEAT_TABLES.findIndex(s=>s.seatId===id)
 if(i<0)return 'right'
 const p=seatDrinkCoaster(id),[x,z]=CAFE_SEATS[i],a=CAFE_SEAT_TURNS[i]
 return (p.x-x)*Math.cos(a)-(p.z-z)*Math.sin(a)>.1?'left':'right'
}
