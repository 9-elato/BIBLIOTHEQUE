import {BASEMENT_HEIGHT as H} from './basementLayout.js'
import {advanceBookBarRest,createBookBarRest} from './bookBarRest.js'
import {bathAccessory} from './avatarActionState.js'
import {spaOutfit,changeSpaOutfit} from './forestSpaState.js'

export const ROBES={cream:['크림','#f0e6d0'],mint:['민트','#b8d8ca'],sage:['세이지','#a7b599'],sand:['베이지','#d5bd9e']}
export const LINENS={cream:ROBES.cream,white:['백색','#faf9ef'],sage:ROBES.sage,sand:ROBES.sand}
export const WRAPS={horns:'양머리',neck:'목',shoulder:'어깨',hand:'손',lap:'무릎',shelf:'내려놓기'}
const items={fox:['안경'],saha:['카메라'],rabbit:['선글라스'],oat:['선글라스'],labrador:['선글라스','목도리','유니폼','축구공'],jindo:['손목 밴드','후드']}
export const spaItems=character=>items[character]||[]
export function wardrobeItem(node,character){
 const n=node.name
 if(bathAccessory(node,character))return spaItems(character)[0]
 if(/scarf/i.test(n))return '목도리'
 if(/football/i.test(n))return '축구공'
 if(/wristband/i.test(n))return '손목 밴드'
 if(node.userData.dogGarmentRole||/^(Arsenal|Hood|Dog_garment|Jindo_(?:sweatshirt|ribbed|hood|lowered|kangaroo|neckline|pocket|UFC))/.test(n))return character==='jindo'?'후드':'유니폼'
 return null
}
export function changeRobe(character,robe){
 const current=spaOutfit(character)
 return changeSpaOutfit(character,robe?
  {robe,stored:spaItems(character),before:current.robe?current.before:current.stored}:
  {robe:null,stored:current.before||[],before:[]})
}
const cold=(name,color,vessel='bottle')=>({name,color,vessel,temperature:'iced',straw:false})
const hot=(name,color)=>({name,color,vessel:'mug',temperature:'hot',steam:true})
export const SPA_MENU={
 fridge:[cold('바나나 우유','#f2d589'),cold('초콜릿 우유','#875039'),cold('요구르트','#f0d9ba'),cold('과일 음료','#e5a75b'),cold('차가운 물','#c8dee3','glass')],
 tea:[hot('핫초코','#6a3d27'),hot('홍차','#ae7139'),hot('레몬밤 허브차','#b6af6b'),hot('커피','#684530')],
 refreshment:[cold('식혜','#cfa462','glass'),{name:'맥반석 계란',vessel:'egg',color:'#ba784c'},cold('차가운 물','#bedadf','glass')],
}
export const isThermalSeat=id=>/^spa-(dry|steam|clay)|^spring-court/.test(id)
export const isSpaSeat=seat=>seat?.level===H
// Actual table tops use absolute model coordinates. For other seats a small
// removable tray is set beside the cushion, outside the entry and exit line.
const tops={
 'spa-powder-stool':[16.88,.96,-2.46],
 'basement-sofa-west':[11.77,.64,2.76],'basement-sofa-east':[14.2,.64,2.76],
 'spa-rest-bench':[11.64,.609,7.39],'spa-deck-chair':[19.78,.70,23.62],'spa-pool-lounger':[16.36,.65,16.24],
 'spa-dry-bench':[9.03,1.1,11.86],'spa-dry-upper':[10.29,1.1,11.91],
}
export function spaCoaster(seat){
 const top=tops[seat.id]
 if(top)return {x:top[0],y:H+top[1],z:top[2],fixed:true}
 const {x,z}=seat.anchor,a=seat.turn,dist=seat.bathing||seat.id.endsWith('-edge')?1.05:.9
 const sign=['spa-garden-bench','spa-rest-bench'].includes(seat.id)?-1:1
 if(seat.bathing||seat.id.endsWith('-edge'))return {x:seat.entry.x+Math.cos(a)*dist,y:H+.48,z:seat.entry.z-Math.sin(a)*dist}
 if(seat.canLie)return {x:x+.84,y:H+.46,z:z+.86}
 return {x:x+Math.cos(a)*dist*sign,y:H+.51,z:z-Math.sin(a)*dist*sign}
}
export function startSpaRest(sitting,drink){
 if(!isSpaSeat(sitting?.seat))return null
 const {seat}=sitting,coaster=spaCoaster(seat)
 if(drink)sitting.spaDrink={...createBookBarRest(true),stage:'placing',coaster}
 return {id:seat.id,coaster,parked:!drink}
}
export function sipAtSpa(sitting,drink){
 const state=sitting?.spaDrink
 if(!drink||drink.vessel==='egg'||!state||state.stage!=='parked'||sitting.phase!=='seated'||sitting.seat.bathing||sitting.posture==='lying')return false
 state.stage='lifting';state.elapsed=0
 return true
}
export function advanceSpaSip(state,dt){
 if(!state||state.stage==='parked')return state
 const next=advanceBookBarRest(state,dt,true,true)
 if(next.stage==='held')next.stage=state.stage==='lifting'?'sipping':'placing'
 return next
}
export function spaPosture(sitting,posture){
 const {seat}=sitting
 if(!isSpaSeat(seat)||seat.bathing||sitting.phase!=='seated'||(sitting.spaDrink&&sitting.spaDrink.stage!=='parked'))return false
 if(!['sitting','lying','reclined'].includes(posture)||posture==='lying'&&!seat.canLie)return false
 sitting.posture=posture
 return true
}
