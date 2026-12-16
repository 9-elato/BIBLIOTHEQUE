import {reconcileSharedRecords} from './sharedRecordConflict.js'
import {mergeRecords} from './recordMerge.js'

export const recordNames={
 'mll-personal-books-v1':'개인 서가','mll-private-book-notes-v1':'감상과 인용문',
 'mll-library-archive-v1':'문학 분석과 독서 이력','mll-movie-journal-v1':'영화 기록',
 'mll-between-worlds-v1':'저택 수첩',
 'mll-world-note':'개인 메모','mll-scent-notes-v1':'차와 향수','mll-writing-drafts-v1':'필사와 편지'
}
const decode=(key,value)=>key==='mll-world-note'||value===undefined?value:JSON.parse(value)
const encode=(key,value)=>key==='mll-world-note'?value:JSON.stringify(value)
const listeners=new Set()
let pending=null,sequence=0
export const currentReview=()=>pending
export const subscribeReview=fn=>{listeners.add(fn);return()=>listeners.delete(fn)}
function publish(value){
 pending=value
 for(const fn of listeners)fn()
}

// Choices are scoped to a single session and to the exact conflicting values.
// An edit on a third device between review and retry needs a fresh decision.
export function recordReviewer(){
 const scope=Symbol()
 let signature='',answers={}
 const clear=()=>{signature='';answers={};if(pending?.scope===scope)publish(null)}
 function merge(base,mine,server){
  const result=mergeRecords(base,mine,server),conflicts=[]
  for(const key of Object.keys(recordNames)){
   if(mine[key]===base[key]||server[key]===base[key]||mine[key]===server[key])continue
   // Only the hand-written notes need conflict resolution. Keep incidental
   // exploration progress and room settings on their normal merge path.
   const journal=key==='mll-between-worlds-v1'
   const wrap=row=>{
    const value=decode(key,row[key])
    return {[key]:journal?value?.notes||[]:value}
   }
   const review=reconcileSharedRecords(wrap(base),wrap(mine),wrap(server),answers)
   for(const c of review.conflicts){
    if(c.path.at(-1)==='updatedAt')continue
    conflicts.push(c)
   }
   const value=review.value[key]
   if(journal)result[key]=encode(key,{...decode(key,result[key]),notes:value})
   else if(value===undefined)delete result[key]
   else result[key]=encode(key,value)
  }
  if(conflicts.length){
   const next=JSON.stringify(conflicts)
   if(next!==signature||!conflicts.every(c=>['mine','server'].includes(answers[c.key]))){
    if(next!==signature){
     signature=next;answers={}
     publish({id:++sequence,scope,conflicts,resolve:choices=>{if(signature===next)answers={...choices}}})
    }
    throw Error('다른 기기와 같은 항목을 수정했습니다. 설정 → 계정·공유에서 두 기록을 비교하세요.')
   }
  }
  return result
 }
 return {merge,clear}
}
