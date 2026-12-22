import {localDateKey} from './activityRecords.js'
import {perfumes,teas} from './scentCollection.js'
import {SCENT_DEFAULTS} from './scentProfiles.js'
import {posterSource} from './cafePoster.js'
import {normalizeCoverUrl} from './coverUrl.js'
import {recordStorage} from './recordStorage.js'
export const SCENT_RECORD_KEY='mll-scent-notes-v1'
export const SCENT_TEXT_FIELDS=['description','features','background','top','middle','base','blend','brewing','duration','notes','source','imageCaption']
const known=new Map([...perfumes,...teas].map(item=>[item.id,item]))
const object=v=>v&&typeof v==='object'&&!Array.isArray(v)
export function scentProfile(id,records={}){
 const item=known.get(id);if(!item)throw Error('등록되지 않은 차·향수입니다.')
 return {...Object.fromEntries(SCENT_TEXT_FIELDS.map(k=>[k,''])),image:'',tags:[],description:item.description||'',...SCENT_DEFAULTS[id],...records[id]}
}
export function parseScentRecords(raw){
 if(raw===null||raw===undefined)return {}
 let data;try{data=JSON.parse(raw)}catch{throw Error('저장된 향·차 기록을 읽지 못했습니다. 원본을 보존했습니다. 전체 기록 백업을 확인해주세요.')}
 if(!object(data)||Object.values(data).some(v=>!object(v)))throw Error('향·차 기록 형식이 올바르지 않습니다. 원본을 보존했습니다.')
 return Object.fromEntries(Object.entries(data).filter(([id])=>known.has(id)).map(([id,row])=>{
  if([...SCENT_TEXT_FIELDS,'image'].some(k=>k in row&&typeof row[k]!=='string')||('tags' in row&&(!Array.isArray(row.tags)||row.tags.some(t=>typeof t!=='string'))))throw Error('향·차 기록 형식이 올바르지 않습니다. 원본을 보존했습니다.')
  const clean=cleanScentProfile(row)
  const fields=Object.fromEntries(Object.keys(clean).filter(k=>k in row).map(k=>[k,clean[k]]))
  if(object(row.days))fields.days=row.days
  return [id,fields]
 }))
}
export const readScentRecords=()=>parseScentRecords(recordStorage.getItem(SCENT_RECORD_KEY))
export function cleanScentProfile(draft){
 const result={}
 for(const k of SCENT_TEXT_FIELDS){result[k]=String(draft[k]??'').trim();if(result[k].length>6000)throw Error('각 설명은 6,000자 이내로 입력해주세요.')}
 result.image=String(draft.image||'').trim()
 if(result.image&&!posterSource(result.image))throw Error('이미지 파일이나 http/https 이미지 주소를 사용해주세요.')
 if(result.image.length>260000)throw Error('이미지 용량이 큽니다. 더 작은 사진이나 이미지 링크를 사용해주세요.')
 if(result.source&&!normalizeCoverUrl(result.source))throw Error('출처는 http/https 주소를 입력해주세요.')
 result.tags=[...new Set((Array.isArray(draft.tags)?draft.tags:String(draft.tags||'').split(/[,，\n]/)).map(t=>String(t).trim().replace(/^#+/,'')).filter(Boolean))]
 if(result.tags.length>20||result.tags.some(t=>t.length>40))throw Error('태그는 40자 이하로 최대 20개까지 입력해주세요.')
 return result
}
export function saveScentProfile(id,draft,base){
 const records=readScentRecords(),latest=cleanScentProfile(scentProfile(id,records)),next=cleanScentProfile(draft),before=base?cleanScentProfile(base):latest,patch={}
 for(const key of Object.keys(next)){
  if(JSON.stringify(next[key])===JSON.stringify(before[key]))continue
  if(JSON.stringify(latest[key])!==JSON.stringify(before[key])&&JSON.stringify(latest[key])!==JSON.stringify(next[key]))throw Error('다른 기기에서 같은 항목이 바뀌었습니다. 입력 내용을 복사한 뒤 취소하고 다시 열어주세요.')
  patch[key]=next[key]
 }
 const saved={...latest,...patch}
 saved.days={...records[id]?.days,[localDateKey()]:{notes:saved.notes}}
 const payload=JSON.stringify({...records,[id]:saved})
 if(payload.length>2000000)throw Error('향·차 기록의 이미지 용량이 큽니다. 일부 사진을 이미지 링크로 바꿔주세요.')
 try{recordStorage.setItem(SCENT_RECORD_KEY,payload)}catch{throw Error('저장 공간이 부족하거나 사용할 수 없습니다. 입력 내용을 유지했습니다. 이미지 크기를 줄인 뒤 다시 저장해주세요.')}
 return saved
}
