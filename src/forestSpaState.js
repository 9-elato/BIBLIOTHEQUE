import {SPA_ROOMS} from './forestSpaLayout.js'
import {nearGrove} from './whisperGarden.js'

export const SPA_SETTINGS_KEY='mll-forest-spa-v1'
export const SPA_SOUNDS={lounge:'라운지',water:'숲 온천',pool:'수영장',wood:'편백 사우나',steam:'습식 사우나',clay:'황토 찜질방',forest:'숲 데크',falls:'노천탕'}
const levels=Object.fromEntries(Object.keys(SPA_SOUNDS).map(key=>[key,1]))
export const SPA_DEFAULTS={fire:null,lightEffects:false,quietRest:true,sounds:levels,music:'nature',volume:.45,steam:.55,ripples:.6,effects:1,underwater:true,lights:{lounge:.65,onsen:1,thermal:.7,pool:1,deck:.7}}
export const SPA_MUSIC=[['piano','클래식 피아노'],['jazz','재즈'],['chamber','잔잔한 실내악'],['nature','숲 자연음'],['fire','벽난로'],['rain','빗소리'],['off','음악 끄기']]
const unit=(v,fallback)=>Number.isFinite(Number(v))?Math.max(0,Math.min(1,Number(v))):fallback
export function normalizeSpa(value={}){return {...SPA_DEFAULTS,lightEffects:value.lightEffects===true,quietRest:value.quietRest!==false,fire:typeof value.fire==='boolean'?value.fire:null,
 sounds:Object.fromEntries(Object.keys(levels).map(key=>[key,unit(value.sounds?.[key],1)])),music:SPA_MUSIC.some(([id])=>id===value.music)?value.music:'nature',volume:unit(value.volume,.45),steam:unit(value.steam,.55),ripples:unit(value.ripples,.6),effects:unit(value.effects,1),underwater:typeof value.underwater==='boolean'?value.underwater:true,lights:Object.fromEntries(Object.entries(SPA_DEFAULTS.lights).map(([id,v])=>[id,unit(value.lights?.[id],v)]))}}
export const spaFire=(season,state=settings)=>state.fire??(season!=='summer')
const freshVisit=()=>({locker:false,mirror:false,fridge:false,wardrobes:{},cups:{},rest:null,pack:false,hourglass:0,glassWiped:0})
let settings=normalizeSpa(),visit=freshVisit()
const listeners=new Set(),visitors=new Set()
export const spaSnapshot=()=>settings,spaVisitSnapshot=()=>visit
export const subscribeSpa=fn=>{listeners.add(fn);return()=>listeners.delete(fn)}
export const subscribeSpaVisit=fn=>{visitors.add(fn);return()=>visitors.delete(fn)}
export function loadSpa(storage){let value={};try{value=JSON.parse(storage?.getItem(SPA_SETTINGS_KEY)||'{}')||{}}catch{}settings=normalizeSpa(value);listeners.forEach(fn=>fn());return settings}
export function updateSpa(patch,storage){const next=normalizeSpa({...settings,...patch,sounds:{...settings.sounds,...patch.sounds},lights:{...settings.lights,...patch.lights}});storage?.setItem(SPA_SETTINGS_KEY,JSON.stringify(next));settings=next;listeners.forEach(fn=>fn());return next}
export function updateSpaVisit(patch){visit={...visit,...patch};visitors.forEach(fn=>fn());return visit}
export function endSpaRest(){
 const kit=visit.wardrobes[visit.character]
 const wardrobes=kit?.towel==='shelf'?{...visit.wardrobes,[visit.character]:{...kit,towel:'shoulder'}}:visit.wardrobes
 updateSpaVisit({wardrobes,rest:null,pack:false,posture:null})
}
export function leaveSpa(){visit=freshVisit();visitors.forEach(fn=>fn())}
export const spaOutfit=(character,state=visit)=>state.wardrobes[character]||{robe:null,towel:null,linen:'cream',stored:[]}
export function changeSpaOutfit(character,patch){
 const next={...spaOutfit(character),...patch}
 updateSpaVisit({wardrobes:{...visit.wardrobes,[character]:next}})
 return next
}
export function spaLight(time,room,state=settings){return (.25+(time==='night'?.5:time==='evening'?.65:.9))*state.lights[room]}
export function spaAudioMix(p,weather,season){
 const below=Math.max(0,1-Math.abs(p.level+5.2)/1.2),near=(x,z,r)=>Math.max(0,1-Math.hypot(p.x-x,p.z-z)/r)*below
 const {sounds}=settings,forest=near(21,24,15)*sounds.forest,falls=near(16,36,17)*sounds.falls
 const pool=near(22,10,11)*sounds.pool
 const bamboo=nearGrove(p.x,p.z,p.level)?unit((p.z-50)/7,0)*sounds.forest:0
 // Let sound carry along each widened room and through its entrance,
 // falling off more quickly through the shared walls to the north and south.
 const roomSound=({bounds:[left,right,north,south],door})=>{
  const across=(p.x-(left+right)/2)/((right-left)/2+2.25)
  const along=(p.z-door)/((south-north)/2+1)
  return below*Math.max(0,1-Math.hypot(across,along))
 }
 const [dry,steam,clay]=SPA_ROOMS
 return {lounge:near(12,1,12)*sounds.lounge,water:Math.max(near(22,-3,8)*sounds.water,pool),pool,
  steam:roomSound(steam)*sounds.steam,wood:roomSound(dry)*sounds.wood,clay:roomSound(clay)*sounds.clay,
  forest:Math.max(forest,bamboo*.82),bamboo,falls,rain:weather==='rain'?Math.max(forest,falls):0,insects:season==='summer'?Math.max(forest,falls):0}
}
export function spaAudioCaption(p,weather,season){
 if(settings.volume===0)return ''
 const mix=spaAudioMix(p,weather,season)
 if(mix.bamboo>.18)return '바람에 스치는 대나무 잎'
 return Object.entries({steam:'은은한 수증기',wood:'사우나 나무',water:mix.pool>.18?'수영장 물소리':'잔잔한 온천 물결',rain:'숲의 빗소리',forest:'숲바람',clay:'잔잔한 황토방',falls:'폭포 물소리',lounge:spaFire(season)?'벽난로':'조용한 라운지'}).filter(([key])=>mix[key]>.18).slice(0,2).map(([,label])=>label).join(' · ')
}
