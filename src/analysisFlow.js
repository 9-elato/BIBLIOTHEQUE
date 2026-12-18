import {ARCHIVE_SECTIONS} from './libraryArchive.js'
import {applyAnalysisDraft} from './bookAnalysis.js'

export function hasAnalysis(entry={}){
 return Boolean(entry.generations?.length||Object.values(entry.sections||{}).some(section=>section.ai?.trim()))
}
export function analysisPayload(book,entry,regenerate=false){
 if(book.status!=='완독'||!book.title?.trim()||!book.author?.trim()||(!regenerate&&hasAnalysis(entry)))return null
 return {title:book.title,author:book.author,status:'완독',spoilers:'full',
  feature:regenerate?'regenerate':'analysis',sections:ARCHIVE_SECTIONS.map(([k])=>k)}
}
export function automaticPayload(previous,book,entry){
 if(previous?.status==='완독'||entry?.attemptedAnalysis)return null
 return analysisPayload(book,entry)
}
export function generatedEntry(entry,result,regenerate=false){
 const rows=result.sections
 const sections={...entry.sections}
 // Keep edits and verified notes intact. All generations remain available separately.
 if(regenerate)for(const row of rows){
  const old=sections[row.key]
  if(old?.aiOriginal===old?.ai&&old?.ai&&!old.editedAt&&!old.aiReviewed)sections[row.key]={...old,ai:''}
 }
 const generated={...result,scope:'full'}
 const next=applyAnalysisDraft({...entry,sections},generated,rows.map(row=>row.key))
 const version={id:crypto.randomUUID(),at:result.generatedAt,sections:rows}
 return {...next,generations:[...(entry.generations||[]),version]}
}
export function analysisEdits(previous,next){
 return ARCHIVE_SECTIONS.flatMap(([key,label])=>{
  const before=previous?.[key]?.ai||'',after=next?.[key]?.ai||''
  return before===after?[]:[{key,label,before,after}]
 })
}
