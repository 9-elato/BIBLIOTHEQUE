import {byFilm} from './places.js'
import {recordStorage} from '../recordStorage.js'

export const FILM_KEY='mll-film-alley-v1'
const dictionary=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
export const actions={
 sample:['산딸기 봉봉','헤이즐넛 프랄린','박하 초콜릿'],
 herbs:['유자','편백','쑥'],tea:['따뜻한 호지차','차가운 보리차'],
 pastry:['산딸기 루리죄즈','피스타치오 슈','바닐라 생토노레'],ribbon:['청람색','연분홍','자두색']
}
export const marks=['wick0','wick1','wick2','chime','vane0','vane1','vane2','bather']
const requireField=valid=>{if(!valid)throw Error('영화 골목 기록을 읽지 못했습니다. 기존 기록은 유지됩니다.')}
export function validateFilm(value){
 requireField(dictionary(value)&&dictionary(value.tickets)&&dictionary(value.memories)&&dictionary(value.sound))
 for(const [id,date] of Object.entries(value.tickets)){
  requireField(Object.hasOwn(byFilm,id)&&typeof date==='string'&&Number.isFinite(Date.parse(date)))
 }
 for(const [id,mix] of Object.entries(value.sound)){
  requireField((id==='street'||Object.hasOwn(byFilm,id))&&dictionary(mix))
  for(const key of ['music','effects'])requireField(Number.isFinite(mix[key])&&mix[key]>=0&&mix[key]<=1)
 }
 for(const [key,val] of Object.entries(value.memories)){
  requireField(marks.includes(key)?val===true:Object.hasOwn(actions,key)&&actions[key].includes(val))
 }
 return value
}
export const emptyFilm=()=>({tickets:{},memories:{},sound:{}})
export function readFilm(storage=recordStorage){
 const raw=storage.getItem(FILM_KEY)
 return raw===null?emptyFilm():validateFilm(JSON.parse(raw))
}
function commit(value,storage){
 storage.setItem(FILM_KEY,JSON.stringify(validateFilm(value)))
 if(typeof window!=='undefined')window.dispatchEvent(new Event('film-alley-update'))
 return value
}
export function collectTicket(id,when=new Date(),storage=recordStorage){
 const data=readFilm(storage)
 if(data.tickets[id])return false
 data.tickets[id]=when.toISOString()
 commit(data,storage)
 return true
}
export function saveMemory(key,value,storage=recordStorage){
 const data=readFilm(storage)
 const m=data.memories
 if(key==='ribbon'&&!m.pastry)throw Error('먼저 디저트를 골라 주세요.')
 if(key==='pastry'&&m.pastry!==value)delete m.ribbon
 if(key==='chime'&&![0,1,2].every(i=>m['wick'+i]))throw Error('세 비석의 불씨를 먼저 밝혀 주세요.')
 m[key]=value
 return commit(data,storage)
}
export function setMix(id,mix,storage=recordStorage){
 const data=readFilm(storage)
 data.sound[id]=mix
 return commit(data,storage)
}
export const soundAt=(data,id)=>data?.sound[id]||{music:.72,effects:.85}
export function earliestTickets(a,b){
 const tickets={...a}
 for(const [id,date] of Object.entries(b||{})){
  if(!tickets[id]||Date.parse(date)<Date.parse(tickets[id]))tickets[id]=date
 }
 return tickets
}
