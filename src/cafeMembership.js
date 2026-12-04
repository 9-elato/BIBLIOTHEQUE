import {CHARACTER_PROFILES} from './avatarCharacters.js'
import {recordStorage} from './recordStorage.js'
export const STAMP_CHARACTERS=CHARACTER_PROFILES.map(({id})=>id)
const validDay=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)
export function normalizeMembership(value){
 const visits=[...new Set((Array.isArray(value?.visits)?value.visits:[]).filter(validDay))].sort()
 const result={...(['keyring','bookmark'].includes(value?.giftChoice)?{giftChoice:value.giftChoice}:{}),visits}
 const stamps={}
 for(const day of visits){const s=value?.stamps?.[day];if(STAMP_CHARACTERS.includes(s?.character)&&Number.isFinite(Date.parse(s.at)))stamps[day]={character:s.character,at:new Date(s.at).toISOString()}}
 if(Object.keys(stamps).length)result.stamps=stamps
 return result
}
export function readMembership(storage=recordStorage){try{return normalizeMembership(JSON.parse(storage.getItem('cafe-membership-v1')))}catch{return {visits:[]}}}
export function stampVisit(record,now=new Date(),character='ghost'){
 const day=new Date(now.getTime()+9*3600000).toISOString().slice(0,10)
 if(record.visits.includes(day))return record
 const chosen=STAMP_CHARACTERS.includes(character)?character:'ghost'
 return {...record,visits:[...record.visits,day].sort(),stamps:{...record.stamps,[day]:{character:chosen,at:now.toISOString()}}}
}
// The first stamp on a Korean calendar day wins, including offline device merges.
export function mergeMembershipStamps(local,remote){
 const result={}
 for(const record of [normalizeMembership(local),normalizeMembership(remote)])for(const [day,stamp] of Object.entries(record.stamps||{})){
  const old=result[day]
  if(!old||stamp.at<old.at||(stamp.at===old.at&&stamp.character<old.character))result[day]=stamp
 }
 return result
}
export function membershipLevel(count){const level=Math.floor(count/9);return {level,name:['초대받은 손님','꼬마령','책벌레령','서재령','고서령'][Math.min(level,4)],stamps:count%9}}
