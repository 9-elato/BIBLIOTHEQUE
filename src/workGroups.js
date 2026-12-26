import {norm,split} from './literaryData.js'

export const types={split:'분권 출판',series:'연속 시리즈'}
export const numberOf=title=>Number(title?.match(/(?:^|\s|제)(\d+)\s*권?$/)?.[1])||''
export const baseTitle=title=>title?.replace(/(?:\s+|제)\d+\s*권?$/,'').trim()||''
export function compareBooks(book,other){
 const matches=[],different=[]
 for(const [key,label] of Object.entries({title:'기본 제목',author:'저자',originalTitle:'원제',isbn:'ISBN',publisher:'출판사',edition:'판본',publicationYear:'출판 연도',series:'시리즈'})){
  const value=b=>key==='title'?norm(baseTitle(b.title)):key==='isbn'?norm(b.isbn).replace(/[-\s]/g,''):norm(b[key])
  if(value(book)&&value(other))(value(book)===value(other)?matches:different).push(label)
 }
 const n=book.link?.no||numberOf(book.title),m=other.link?.no||numberOf(other.title)
 if(n&&m)(+n===+m?matches:different).push('권차')
 return {matches,different,likely:matches.some(x=>['기본 제목','원제','ISBN','시리즈'].includes(x))||matches.includes('저자')&&matches.includes('출판사')&&!!n}
}
export function validateLink(link,id,archive){
 if(!link)return ''
 if(!types[link.type]||!link.name?.trim()||!link.id||!Number.isSafeInteger(+link.no)||+link.no<1)return '작품군 이름과 1 이상의 정수 권차를 입력하세요.'
 const group=archive.groups?.[link.id]
 if(group&&(group.type!==link.type||group.name!==link.name.trim()))return '작품군을 다시 선택해 주세요.'
 if(group?.members.some(m=>m.id!==id&&m.no===+link.no))return '이미 등록된 권차입니다. 다른 권차나 작품군을 선택하세요.'
 return ''
}
const names=c=>[c.name,...split(c.alias)].map(norm).filter(Boolean)
function canonical(entry,others){
 const existing=others.flatMap(e=>e.characters||[]),used=new Set(),ids=new Map()
 const characters=(entry.characters||[]).map(c=>{
  const options=new Set(existing.filter(p=>names(p).some(n=>names(c).includes(n))).map(p=>p.id))
  const match=!c.distinctVolume&&options.size===1?[...options][0]:null
  const id=match&&!used.has(match)?match:c.id
  ids.set(c.id,id);used.add(id)
  return {...c,id}
 })
 const remap=rows=>(rows||[]).map(r=>({...r,from:ids.get(r.from)||r.from,to:ids.get(r.to)||r.to}))
 return {...entry,characters,relations:remap(entry.relations),pending:remap(entry.pending)}
}
export function hasAnalysis(e){
 return !!(e.characters?.length||e.relations?.length||e.meta?.motifs||Object.values(e.sections||{}).some(s=>s.ai||s.personal))
}
// A group stores its own index. Private notes remain on their original volume.
export function compile(members,books){
 const people=new Map(),edges=new Map(),sections={},symbols=[]
 function add(list,text,no,origin){
  if(!text?.trim())return
  const prev=list.find(s=>norm(s.text)===norm(text)&&s.origin===origin)
  if(!prev)list.push({text,origin,volumes:[no]})
  else if(!prev.volumes.includes(no))prev.volumes.push(no)
 }
 for(const {id,no} of members){
  const e=books[id]
  for(const [key,s] of Object.entries(e.sections||{})){
   const list=sections[key]??=[]
   for(const [text,origin] of [[s.ai,'분석'],[s.personal,'내 기록']]){
    if(key==='events')text?.split(/\n+/).forEach(event=>add(list,event.trim(),no,origin))
    else add(list,text,no,origin)
   }
  }
  for(const s of split(e.meta?.motifs))add(symbols,s,no,'상징')
  for(const c of e.characters||[]){
   const prev=people.get(c.id)
   people.set(c.id,{...c,...(prev?.portrait&&c.portrait===undefined?{portrait:prev.portrait}:{}),...(prev?.group&&c.group===undefined?{group:prev.group}:{}),position:null,volumes:[...prev?.volumes||[],no],intro:[prev?.intro,c.intro&&no+'권 · '+c.intro].filter(Boolean).join('\n')})
  }
  for(const r of e.relations||[]){
   const key=JSON.stringify([r.from,r.to,r.kind,norm(r.label),norm(r.event)])
   const prev=edges.get(key)
   edges.set(key,{...r,volumes:[...prev?.volumes||[],no]})
  }
 }
 return {sections,symbols,characters:[...people.values()],relations:[...edges.values()]}
}
export function saveVolume(archive,id,entry,link){
 const error=validateLink(link,id,archive)
 if(error)throw Error(error)
 const groups={...archive.groups},books={...archive.books}
 const synthesis=entry?.newSynthesis
 if(synthesis){entry={...entry};delete entry.newSynthesis}
 const previous=books[id]?.volume?.id
 if(link){
  const no=+link.no
  const others=Object.entries(books).filter(([k,e])=>k!==id&&e.volume?.id===link.id).map(([,e])=>e)
  entry=canonical({...entry,volume:{...link,no,name:link.name.trim(),workId:link.type==='split'?link.id:id}},others)
 }else if(entry){entry={...entry};delete entry.volume}
 if(entry)books[id]=entry
 else delete books[id]
 for(const key of new Set([previous,link?.id].filter(Boolean))){
  const members=Object.entries(books).filter(([,e])=>e.volume?.id===key).map(([id,e])=>({id,no:e.volume.no,workId:e.volume.workId})).sort((a,b)=>a.no-b.no)
  if(!members.length){delete groups[key];continue}
  const {type,name}=books[members[0].id].volume
  const done=members.filter(m=>books[m.id].meta?.status==='완독')
  const summaries={...groups[key]?.summaries}
  for(const [source,row] of Object.entries(summaries)){
   if(row.sources.some(s=>!members.some(m=>m.id===s.id&&m.no===s.no)))delete summaries[source]
  }
  if(synthesis&&key===link?.id&&synthesis.sources.every(s=>members.some(m=>m.id===s.id&&m.no===s.no))){
   summaries[id]=synthesis
  }
  groups[key]={id:key,name,type,members,summaries,analysis:compile(done,books)}
 }
 return {...archive,books,groups}
}
export function groupView(archive,library,id,through=Infinity,includeCurrent=false){
 const group=archive.groups?.[archive.books?.[id]?.volume?.id]
 if(!group)return null
 const byId=new Map(library.map(b=>[b.id,b]))
 const members=group.members.filter(m=>byId.has(m.id)).map(m=>({...m,title:byId.get(m.id).title,status:byId.get(m.id).status}))
 const done=members.filter(m=>(m.status==='완독'||includeCurrent&&m.id===id)&&m.no<=through&&hasAnalysis(archive.books[m.id]))
 const summaries=Object.values(group.summaries||{}).filter(row=>row.sources.every(s=>done.some(m=>m.id===s.id&&m.no===s.no)))
 const analysis=compile(done,archive.books)
 return {...group,members,done,summaries,analysis}
}
export function checkNames(entry,otherEntries,ask){
 const existing=otherEntries.flatMap(row=>row.characters||[])
 const characters=(entry.characters||[]).map(person=>{
  if(person.distinctVolume||existing.some(c=>c.id===person.id))return person
  const matches=existing.filter(c=>names(c).some(n=>names(person).includes(n)))
  if(new Set(matches.map(c=>c.id)).size!==1)return person
  const peer=matches[0]
  return ask('다른 권의 ‘'+peer.name+'’와 ‘'+person.name+'’는 같은 인물인가요?\n'+(peer.intro||'')+'\n확인하면 연결하고 취소하면 별개 인물로 기억합니다.')?person:{...person,distinctVolume:true}
 })
 return {...entry,characters}
}
