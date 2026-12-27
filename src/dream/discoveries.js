import {entryFor,storyEntries} from './routes.js'
import {recordStorage} from '../recordStorage.js'
import {TIME_CHOICES} from '../natureMood.js'
import {WEATHER_CHOICES} from '../seasonPalette.js'
import {REALMS,ISLANDS,PLANETS,SKY_LEVEL,stopById} from './atlas.js'

export const passage={opening:null}
export const DREAM_KEY='mll-dreaming-attic-v1'
export const TREASURES={
 harmony:['로키의 인사','낮게, 높게, 다시 낮게. 에리드에서 서로의 울림을 기억하기로 했다.'],
 impression:['광장의 인쇄물','낡은 활자 자국 사이로 아직 마르지 않은 잉크 냄새가 난다.'],
 cork:['그물의 부표','쿠바 어촌에서 어부와 함께 고쳐 맨 작은 코르크 부표.'],
 track:['눈 위의 발자국','두 줄의 토끼 발자국이 풍등 아래 동그랗게 만났다.'],
 star:['이름 없는 별','두 번 짧게, 한 번 길게. 서쪽 지붕에 같은 빛이 답했다.'],
 castle:['공중성 관측 기록','성벽의 금빛 별과 담쟁이 너머의 고리이 겹쳐졌다.'],
 chart:['용자리 관측도','북쪽 하늘을 감싸는 용의 꼬리 끝에 푸른 잉크가 번졌다.'],
 journal:['이솔의 일지','관측실 북쪽 문에 손을 대었다. 발을 내밀자 구름이 돌이 되었다.'],
 elixir:['새벽 한 방울','보랏빛 안개 속에 아침이 잠들어 있다.'],
 key:['공중성의 열쇠','둥근 손잡이에 용의 비늘이 새겨져 있다.'],
 herb:['마법의 식물 도감','꽃은 햇빛을 모으고 잎은 별빛을 받아 적는다.'],
 lily:['유리 수련','폭포가 거꾸로 흐르는 날 연못에서 건진 꽃.'],
 scale:['비늘 장식','옛 둥지에서 찾은 장식. 손에 쥐면 미지근해진다.'],
 crystal:['자수정 조각','바위섬의 새벽을 간직하고 있다.'],
 feather:['수호자의 이름','라이트퓨리. 섬들이 뿌리를 내리기 전부터 계곡을 지켜 온 이름.'],
 compass:['길을 기억하는 나침반','바늘은 북쪽 대신 내가 돌아갈 다락방을 가리킨다.'],
 petal:['구름 꽃잎','닿는 순간 사라지는 구름을 꽃잎 한 장에 눌러 담았다.'],
 planetMap:['미지의 행성 지도','은빛 바닥 아래 흐르는 세 갈래 궤도.'],
 moon:['붉은 암석','화성 기지 옆에서 발견한 산화철 빛 돌.'],ice:['월면 유리','아르테미스의 돔을 비추는 달의 유리 조각.'],opal:['공명 결정','에리드의 잔향을 품은 작은 결정.'],
}
const flags=['orb','shelf','bridge','roofLight','openDome','fountain','spin']
const defaults=()=>({found:[],visited:[],display:[],note:'',climate:{},roofLight:true,fountain:true,openDome:true})
const unique=(a,valid)=>Array.isArray(a)?[...new Set(a.filter(k=>typeof k==='string'&&valid(k)))]:[]
export function normalizeDream(raw){
 const s=defaults()
 if(raw?.guardian==='night')s.guardian='night'
 if(['천창','수정구슬','별자리판','망원경'].includes(raw?.firstPath))s.firstPath=raw.firstPath
 if(raw?.starReminder)s.starReminder=true
 if(raw?.observations)s.observations=Object.fromEntries(PLANETS.filter(id=>typeof raw.observations[id]==='string').map(id=>[id,raw.observations[id]]))
 s.found=unique(raw?.found,k=>Object.hasOwn(TREASURES,k))
 s.display=unique(raw?.display,k=>s.found.includes(k)).slice(0,6)
 s.visited=unique(raw?.visited,k=>Object.hasOwn(REALMS,k))
 for(const k of flags)if(typeof raw?.[k]==='boolean')s[k]=raw[k]
 if(typeof raw?.note==='string')s.note=raw.note.slice(0,1600)
 for(const k of ['fantasy','cosmic','paris','cuba']){
  const v=raw?.climate?.[k]??(k==='paris'?{time:'evening',weather:'cloudy'}:null)
  s.climate[k]={time:TIME_CHOICES.some(([id])=>id===v?.time)?v.time:'inherit',weather:WEATHER_CHOICES.some(([id])=>id===v?.weather)?v.weather:'inherit'}
 }
 return s
}
let state=normalizeDream(),listeners=new Set()
export const dreamSnapshot=()=>state
export const subscribeDream=fn=>{listeners.add(fn);return()=>listeners.delete(fn)}
function publish(next){state=next;listeners.forEach(fn=>fn())}
export function loadDream(storage=recordStorage){
 let raw
 try{raw=JSON.parse(storage.getItem(DREAM_KEY))}catch{}
 publish(normalizeDream(raw))
}
export function saveDream(patch,storage=recordStorage){
 const next=normalizeDream({...state,...patch})
 if(!next.firstPath&&patch.orb)next.firstPath='수정구슬'
 try{storage.setItem(DREAM_KEY,JSON.stringify(next))}catch{publish({...next,unsaved:true});return false}
 publish(next);return true
}
export function collect(id,via){
 if(!Object.hasOwn(TREASURES,id)||state.found.includes(id))return
 saveDream({firstPath:state.firstPath||(id==='star'?'천창':id==='castle'?via||'망원경':null),found:[...state.found,id],display:[...state.display,id]})
}
export function dreamClimate(id,time,weather,s=state){
 if(!id||id==='dome')return {time,weather}
 if(id==='snowwood')return {time,weather:weather==='sunny'?'sunny':'snow'}
 const v=s.climate[id==='paris'||id==='cuba'?id:REALMS[id].cosmic?'cosmic':'fantasy']
 return {time:v.time==='inherit'?time:v.time,weather:v.weather==='inherit'?weather:v.weather}
}
export const brightNight=(time,weather)=>time==='night'&&weather==='sunny'
export const knowsCastle=s=>s.orb||s.found.includes('castle')
export function lockHint(id,s=state){
 if(id==='ivyDoor'&&!knowsCastle(s))return '담쟁이 사이 검은 고리가 멈춰 있다. 맑은 밤 천창의 빛을 황동 망원경으로 따라가 보자. 곁에 있는 별자리판과 다락의 수정구슬도 단서가 될 것 같다.'
 if(id==='skyDoor'&&!s.found.includes('journal'))return '문에 잉크 자국이 남아 있다. 탑 아래층 서재의 둥근 탁자에 펼쳐진 일지와 같은 색이다.'
 if(id==='starDoor'&&!s.bridge)return '문 너머로 테라스가 보인다. 구름 위를 걸어 본 사람에게는 꽃길도 열린다고 한다.'
 return ''
}
// Only the local object can offer a crossing. Reverse travel returns the visitor
// beside the very same threshold, even for the two books leading into space.
export function destinations(realm,id,origin,s=state){
 const obj=stopById(realm,id)
 if(!obj||lockHint(id,s)||(id==='folio'&&!s.shelf))return []
 if(id==='waystone')return ISLANDS.filter(k=>k!==realm&&s.visited.includes(k))
 if(realm==='cosmos'&&id==='return')return [origin==='lens'?'lens':'tower']
 if(realm==='cosmos'&&['window','planetMap'].includes(id))return PLANETS
 return obj.to?[obj.to]:[]
}
export const FLIGHT_REALMS=['valley','rock','lens','garden','castle','clouds']
export function flightLanding(from,to,origin,s=state){
 if(!s.found.includes('feather')||!FLIGHT_REALMS.includes(from)||!FLIGHT_REALMS.includes(to)||to===from)return null
 const [x,z,yaw]=REALMS[to].spawn
 return {realm:to,origin:origin==='lens'?'lens':'tower',spot:[x,z,SKY_LEVEL,yaw]}
}
export function chartReturn(id,origin,s=state){
 if(!s.visited.includes(id)||!Object.hasOwn(REALMS,id))return null
 const [x,z,yaw]=REALMS[id].spawn
 const book=origin==='lens'&&s.visited.includes('lens')?'lens':'tower'
 return {realm:id,origin:book,spot:[x,z,SKY_LEVEL,yaw]}
}
export function crossing(realm,id,to,origin,s=state){
 if(!realm&&Object.hasOwn(entryFor,to)&&entryFor[to]===id){
  const [x,z,yaw]=REALMS[to].spawn
  return {realm:to,spot:[x,z,SKY_LEVEL,yaw]}
 }
 if(!destinations(realm,id,origin,s).includes(to))return null
 if(Object.hasOwn(storyEntries,to)&&entryFor[realm]===to)return {room:to,spot:storyEntries[to]}
 const from=stopById(realm,id)
 if(!REALMS[to]){
  const door=stopById(null,to)
  return {room:to==='ivyDoor'?'roofrest':to==='starDoor'?'terrace':'attic',spot:[door.at.x,door.at.z,door.level,Math.atan2(door.at.x-door.x,door.z-door.at.z)]}
 }
 const bookOrigin=to==='cosmos'&&['tower','lens'].includes(realm)?realm:origin
 const dest=REALMS[to],back=dest.family!=='planet'&&dest.stops.find(p=>p.to===(realm||from.id))
 // Clear the door and its camera boom on arrival. Books and stairs stay
 // beside their matching object to preserve the return route.
 let [x,z,yaw]=back?[back.at.x,back.at.z,Math.atan2(back.at.x-back.x,back.z-back.at.z)]:dest.spawn
 if(back&&['door','portal'].includes(back.kind)&&back.x===0){
  const inward=Math.sign(back.z)
  z-=inward*(to==='dome'?1.33:to==='clouds'?1.8:to==='bridge'?3.5:to==='tower'?2.52:2.8)
 }
 if(to==='cosmos')z=4.2
 if(realm==='hab'||realm==='city'){
  const airlock=stopById(to,'airlock')
  x=airlock.at.x;z=airlock.at.z+.5;yaw=Math.PI
 }
 if(to==='hab'||to==='city')[x,z,yaw]=dest.spawn
 return {realm:to,origin:bookOrigin,spot:[x,z,SKY_LEVEL,yaw]}
}
