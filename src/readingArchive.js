import {norm,split,visible} from './literaryData.js'
import {localDateKey} from './activityRecords.js'
import {ARCHIVE_SECTIONS,readingMetadata} from './libraryArchive.js'

export const statusLabel=status=>({'읽고 싶음':'읽기 전','잠시 중단':'중단','읽기 포기':'중단'}[status]||status)
export const readingNow=status=>status==='읽는 중'||status==='재독'
export const noteFields={notes:'감상',quote:'인용문',before:'읽기 전의 생각',question:'질문',after:'책을 덮은 뒤의 생각',free:'자유 기록'}
export const drawerNames={quote:'인용문',question:'질문',thought:'생각',source:'자료'}
const dateOf=s=>typeof s!=='string'?'':s.includes('T')?localDateKey(new Date(s)):s.slice(0,10)
const byDate=(a,b)=>b.date.localeCompare(a.date)
const matches=(query,...values)=>values.filter(Boolean).join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())

// A registered edition keeps its own id. Split volumes may share a work id.
// Never copy an edition or the user's notes into a second archive.
export function bookView(row,entry={}){
 const {notes=row.notes,quote=row.quote,rating=row.rating}=entry.journal||{}
 return {...row,...entry.meta,notes,quote,rating}
}
export function currentSession(book,entry={}){
 const history=entry.history||[]
 if(entry.sessionId)return history.find(h=>h.id===entry.sessionId)
 if(entry.sessionId===null)return undefined
 const last=history.at(-1)
 return last&&!last.reading&&statusLabel(last.status)===statusLabel(book.status)?last:undefined
}
function liveReading(book,entry){
 return {...entry.journal,notes:book.notes||'',quote:book.quote||'',rating:book.rating||0}
}
export function beginAgain(from,to){
 return (to==='재독'&&from!=='재독'&&statusLabel(from)!=='중단')||
  (readingNow(to)&&from==='완독')||(to==='읽고 싶음'&&from!=='읽고 싶음')
}
export function changeReading(values,status,today=localDateKey()){
 const reset=beginAgain(values.status,status)
 return {status,completed:status==='완독'?values.completed??today:'',
  ...(reset?{notes:'',quote:'',rating:0,progress:'',before:'',question:'',after:'',free:'',entries:[]}:{}),
  started:reset||!values.started?(readingNow(status)?today:''):values.started}
}
export function readingSessionRows(book,entry={}){
 const active=currentSession(book,entry),rows=[...(entry.history||[])]
 let activeId=active?.id
 if(!active&&(book.status==='완독'||readingNow(book.status)||statusLabel(book.status)==='중단'||entry.journal?.entries?.length||Object.keys(noteFields).some(k=>book[k]||entry.journal?.[k]))){
  activeId='current-'+book.id
  rows.push({id:activeId,status:book.status,start:entry.journal?.started||'',end:book.completed||''})
 }
 return rows.map((row,i)=>{
  const current=row.id===activeId
  const reading=current?liveReading(book,entry):row.reading||{}
  const date=row.end||dateOf(reading.updatedAt)||row.start||''
  return {...row,current,book,reading,date,round:i+1,workId:entry.volume?.workId||book.id,volume:entry.volume?.no}
 })
}

// Freeze only the departing round. One active journal is edited from every view.
export function saveReadingEntry(entry={},previous,book,patch={},today=localDateKey()){
 const reset=previous&&beginAgain(previous.status,book.status)
 const rows=previous?readingSessionRows(previous,entry):[]
 const live=rows.find(r=>r.current)
 const history=[...(entry.history||[])]
 const index=live?history.findIndex(h=>h.id===live.id):-1
 if(reset&&live){
  const prior={...(history[index]||{id:crypto.randomUUID(),status:previous.status,start:live.start,end:live.end}),reading:live.reading}
  if(index>=0)history[index]=prior
  else history.push(prior)
 }
 const row=(!reset&&history[index])||{id:crypto.randomUUID(),start:readingNow(book.status)?today:'',notes:''}
 const started=patch.started??row.start??''
 const done=book.status==='완독',stopped=statusLabel(book.status)==='중단'
 const end=done?book.completed||'':stopped?(statusLabel(row.status)==='중단'&&row.end||today):''
 const next={...row,start:started,end,status:book.status,reread:row.reread||book.status==='재독'}
 if(!reset&&index>=0)history[index]=next
 else if(book.status!=='읽고 싶음'||book.notes||book.quote||patch.before||patch.question||patch.free||patch.after||patch.entries?.length)history.push(next)
 const {started:_,...journal}=patch
 const meta=readingMetadata(entry,book)
 const prior=reset?{}:entry.journal
 return {...entry,meta:{...meta,completed:done?end:''},history,sessionId:history.includes(next)?next.id:null,
  journal:{...prior,...journal,notes:book.notes||'',quote:book.quote||'',rating:book.rating||0}}
}

export function buildArchive(books,archive,query=''){
 const sessions=[],drawers={quote:[],question:[],thought:[],source:[]}
 for(const book of books){
  const entry=archive.books[book.id]||{}
  const add=(kind,text,row,key,date,noteId)=>{
   if(!text?.trim()||!matches(query,book.title,book.author,text))return
   drawers[kind].push({book,text,key,row,noteId,date:date??(dateOf(row?.reading.updatedAt)||row?.date||'')})
  }
  for(const row of readingSessionRows(book,entry)){
   const entries=row.reading.entries||[]
   if(matches(query,book.title,book.author,row.notes,...Object.keys(noteFields).map(k=>row.reading[k]),...entries.map(item=>item.text)))sessions.push(row)
   for(const item of entries)add(['quote','question'].includes(item.kind)?item.kind:'thought',item.text,row,item.kind,item.day,item.id)
   for(const k of Object.keys(noteFields))add(['quote','question'].includes(k)?k:'thought',row.reading[k],row,k)
   add('thought',row.notes,row,'history')
  }
  const scope=book.status==='완독'?'full':'reading'
  const date=dateOf(entry.revisions?.at(-1)?.at)||book.completed||''
  for(const [key,label] of ARCHIVE_SECTIONS){
   const section=entry.sections?.[key]
   if(!section)continue
   for(const field of ['personal','ai','sources']){
    if(field!=='personal'&&!visible({scope:section.scope||'full',page:section.page},scope,entry.journal?.progress))continue
    if(section[field])add('source',label+' · '+section[field],null,key,dateOf(section.editedAt||section.aiGeneratedAt)||date)
   }
  }
  if(scope==='full')for(const ref of entry.references||[])add('source',[ref.title,ref.url].filter(Boolean).join(' · '),null,'references',date)
 }
 for(const rows of Object.values(drawers))rows.sort((a,b)=>byDate(a,b)||(b.row?.reading.updatedAt||'').localeCompare(a.row?.reading.updatedAt||''))
 return {sessions:sessions.sort(byDate),drawers}
}

export function ledgerEntries(sessions){
 const years=new Map()
 for(const row of sessions){
  const entries=(row.reading.entries||[]).filter(n=>n.text.trim()&&n.day)
  const events=[row.start,row.end,dateOf(row.reading.updatedAt),...entries.map(n=>n.day)].filter(Boolean)
  const dates=new Set(events.map(d=>d.slice(0,7)))
  if(!dates.size||row.status==='완독'&&!row.end)dates.add('')
  for(const date of dates){
   const year=date.slice(0,4),month=date.slice(5)
   if(!years.has(year))years.set(year,new Map())
   const months=years.get(year)
   if(!months.has(month))months.set(month,[])
   const noteId=date.length===7?entries.find(n=>n.day.startsWith(date))?.id:undefined
   months.get(month).push({...row,month,noteId,date:events.filter(d=>d.startsWith(date)).sort().at(-1)||''})
  }
 }
 for(const months of years.values())for(const rows of months.values())rows.sort(byDate)
 return years
}
export function yearSummary(sessions,year){
 const belongs=s=>s.slice(0,4)===year
 const completed=sessions.filter(r=>r.status==='완독'&&belongs(r.end||''))
 const stopped=sessions.filter(r=>statusLabel(r.status)==='중단'&&belongs(r.end||r.date))
 const reread=sessions.filter(r=>(r.reread||r.status==='재독'||r.round>1)&&belongs(r.start||r.date))
 // Multiple completions of a single edition in one year occupy one physical spine.
 const tower=[...new Map([...completed].sort(byDate).reverse().map(r=>[r.book.id,r])).values()]
 return {completed,stopped,reread,tower}
}

// Use only explicit completion dates. Editing notes later must never move a book into another year.
export function readingAlbum(sessions,year,choice){
 const finished=sessions.filter(r=>r.status==='완독'&&r.end?.slice(0,4)===year)
 const editions=new Map()
 const countries=new Set()
 for(const row of finished){
  const id=row.book.id
  if(!editions.has(id)||editions.get(id).end<row.end)editions.set(id,row)
  for(const name of split(row.book.country))countries.add(norm(name))
 }
 const rows=[...editions.values()].sort((a,b)=>b.end.localeCompare(a.end))
 return {rows,countries:countries.size,rereads:finished.filter(r=>r.reread||r.round>1).length,
  featured:rows.find(r=>String(r.book.id)===choice)}
}
export function roundNotice(values,entry={}){
 const fields={...entry.journal,...values}
 const count=Object.keys(noteFields).filter(k=>fields[k]?.trim()).length+(fields.entries||[]).filter(n=>n.text?.trim()).length
 const active=currentSession(values,entry)
 return '이전 회차를 보관할까요?\n'+(values.started||active?.start||'시작일 미상')+' ~ '+(values.completed||active?.end||(values.status==='완독'?'완독일 미정':'진행 중'))+' · 글 '+count+'건\n내 기록에서 다시 볼 수 있습니다. 새 회차의 진도와 메모, 별점이 비워집니다.'
}
