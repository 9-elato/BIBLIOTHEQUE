import {FILM_KEY,earliestTickets} from './filmAlley/records.js'
import {mergeCandyProgress,CANDY_PROGRESS_KEY} from './candyFactoryState.js'
import {mergePassport} from './passport.js'
import {mergeMembershipStamps} from './cafeMembership.js'
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const object=v=>v&&typeof v==='object'&&!Array.isArray(v)
function mergeFields(base,local,remote){
 if(equal(local,base))return remote
 if(equal(remote,base)||equal(local,remote))return local
 if(Array.isArray(local)&&Array.isArray(remote)&&(!base||Array.isArray(base))){
  // Reading rounds, characters and relations keep their identity across devices.
  const rows=[...(base||[]),...local,...remote]
  if(rows.length&&rows.every(row=>object(row)&&typeof row.id==='string'&&row.id)){
   const index=list=>Object.fromEntries((list||[]).map(row=>[row.id,row]))
   const result=mergeFields(index(base),index(local),index(remote))
   return [...new Set([...local,...remote].map(row=>row.id))].map(id=>result[id]).filter(Boolean)
  }
 }
 if(object(local)&&object(remote)){const result=Object.create(null);for(const k of new Set([...Object.keys(base||{}),...Object.keys(local),...Object.keys(remote)])){const value=mergeFields(base?.[k],local[k],remote[k]);if(value!==undefined)result[k]=value}return result}
 return local
}
function parse(v){if(v===undefined)return undefined;try{return JSON.parse(v)}catch{return v}}
export function mergeRecords(base,local,remote){
 const result={}
 for(const key of new Set([...Object.keys(base),...Object.keys(local),...Object.keys(remote)])){
  if(local[key]===base[key]||remote[key]===base[key]){
   const value=local[key]===base[key]?remote[key]:local[key]
   if(value!==undefined)result[key]=value
   continue
  }
  if(key==='mll-world-note'){if(local[key]!==undefined)result[key]=local[key];continue}
  const b=parse(base[key]),l=parse(local[key]),r=parse(remote[key]);let value
  if(key===FILM_KEY&&object(l)&&object(r)){
   value={...mergeFields(b,l,r),tickets:earliestTickets(l.tickets,r.tickets)}
  }
  else if(key===CANDY_PROGRESS_KEY)value=mergeCandyProgress(b,l,r)
  else if(key==='mll-alley-favourites'||key==='mll-reading-reactions-v1')value=[...new Set([...(l||[]),...(r||[])])].filter(id=>!(b||[]).includes(id)||(l||[]).includes(id)&&(r||[]).includes(id))
  else if(key==='mll-recent-book-v1')value=r?.at>l?.at?r:l
  else if(key==='mll-dreaming-attic-v1'&&object(l)&&object(r)){
   value=mergeFields(b,l,r)
   for(const field of ['found','visited'])value[field]=[...new Set([...(l[field]||[]),...(r[field]||[])])]
  }
  else if(key==='mll-place-passport-v1')value=mergePassport(l,r)
  else if(key==='mll-library-attendance-v1')value=[...new Set([...(l||[]),...(r||[])])].sort()
  else if(key==='cafe-membership-v1'){const stamps=mergeMembershipStamps(l,r);value={...mergeFields(b,l,r),visits:[...new Set([...(l?.visits||[]),...(r?.visits||[])])].sort()};if(Object.keys(stamps).length)value.stamps=stamps;else delete value.stamps}
  else if(key==='mll-future-letters-v1')value=Array.from(new Map([...(r||[]),...(l||[])].map(x=>[x.id,x])).values())
  else if(key==='mll-reading-seconds-v1'){value={};for(const id of new Set([...Object.keys(l||{}),...Object.keys(r||{})]))value[id]=b?Number(r?.[id]||0)+Math.max(0,Number(l?.[id]||0)-Number(b[id]||0)):Math.max(Number(l?.[id]||0),Number(r?.[id]||0))}
  else value=mergeFields(b,l,r)
  if(value!==undefined)result[key]=typeof value==='string'?value:JSON.stringify(value)
 }
 return result
}
