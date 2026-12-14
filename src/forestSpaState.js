export const SPA_SETTINGS_KEY='mll-forest-spa-v1'
export const SPA_DEFAULTS={fire:true,music:'nature',volume:.45,steam:.55,ripples:.6,effects:1,underwater:true,lights:{lounge:.65,onsen:1,thermal:.7,pool:1,deck:.7}}
export const SPA_MUSIC=[['piano','클래식 피아노'],['jazz','재즈'],['chamber','잔잔한 실내악'],['nature','숲 자연음'],['fire','벽난로'],['rain','빗소리'],['off','음악 끄기']]
const unit=(v,fallback)=>Number.isFinite(Number(v))?Math.max(0,Math.min(1,Number(v))):fallback
export function normalizeSpa(value={}){return {...SPA_DEFAULTS,fire:typeof value.fire==='boolean'?value.fire:true,music:SPA_MUSIC.some(([id])=>id===value.music)?value.music:'nature',volume:unit(value.volume,.45),steam:unit(value.steam,.55),ripples:unit(value.ripples,.6),effects:unit(value.effects,1),underwater:typeof value.underwater==='boolean'?value.underwater:true,lights:Object.fromEntries(Object.entries(SPA_DEFAULTS.lights).map(([id,v])=>[id,unit(value.lights?.[id],v)]))}}
let settings=normalizeSpa(),visit={locker:false,robe:false,towel:false,cups:{},waterMode:'soak'}
const listeners=new Set(),visitors=new Set()
export const spaSnapshot=()=>settings,spaVisitSnapshot=()=>visit
export const subscribeSpa=fn=>{listeners.add(fn);return()=>listeners.delete(fn)}
export const subscribeSpaVisit=fn=>{visitors.add(fn);return()=>visitors.delete(fn)}
export function loadSpa(storage){let value={};try{value=JSON.parse(storage?.getItem(SPA_SETTINGS_KEY)||'{}')||{}}catch{}settings=normalizeSpa(value);listeners.forEach(fn=>fn());return settings}
export function updateSpa(patch,storage){const next=normalizeSpa({...settings,...patch,lights:{...settings.lights,...patch.lights}});storage?.setItem(SPA_SETTINGS_KEY,JSON.stringify(next));settings=next;listeners.forEach(fn=>fn());return next}
export function updateSpaVisit(patch){visit={...visit,...patch};visitors.forEach(fn=>fn());return visit}
export function spaLight(time,room,state=settings){return (.25+(time==='night'?.5:time==='evening'?.65:.9))*state.lights[room]}
export function spaAudioMix(p,weather,season){
 const below=Math.max(0,1-Math.abs(p.level+5.2)/1.2),near=(x,z,r)=>Math.max(0,1-Math.hypot(p.x-x,p.z-z)/r)*below
 return {lounge:near(12,1,12),water:Math.max(near(22,-3,8),near(22,10,11)),steam:near(9.4,14.1,4),wood:near(9.4,10.4,4),forest:near(21,24,18),rain:weather==='rain'?near(22,20,24):0,insects:season==='summer'?near(20,25,15):0}
}
export function spaAudioCaption(p,weather){
 if(settings.volume===0)return ''
 const mix=spaAudioMix(p,weather,'none')
 return Object.entries({steam:'은은한 수증기',wood:'사우나 나무',water:'잔잔한 온천 물결',rain:'숲의 빗소리',forest:'숲바람',lounge:settings.fire?'벽난로':'조용한 라운지'}).filter(([key])=>mix[key]>.18).slice(0,2).map(([,label])=>label).join(' · ')
}
