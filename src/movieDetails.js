import {posterSource} from './cafePoster.js'
export const MOVIE_FORMATS=[['free','자유 감상'],['short','한 줄 감상'],['scene','장면과 대사'],['questions','영화가 남긴 질문']]
export const MOVIE_DETAIL_FIELDS=['summary','scene','quote','question','revisit','mood','tags','releaseYear','venue','seat','companion','creditsNow','creditsLater']
export function movieRatingLabel(value){
 const n=Number(value)
 if(!Number.isFinite(n)||n<=0||n>5)return '미평가'
 return `${'★'.repeat(Math.floor(n))}${n%1?'☆':''} (${n}점)`
}
export function movieDetails(input={}){
 return {sceneNotes:cleanRows(input.sceneNotes,['time','text']),screenings:cleanRows(input.screenings,['date','venue','seat','companion']),format:MOVIE_FORMATS.some(([v])=>v===input.format)?input.format:'free',poster:posterSource(input.poster||''),...Object.fromEntries(MOVIE_DETAIL_FIELDS.map(k=>[k,typeof input[k]==='string'?input[k]:'']))}
}

function cleanRows(list,keys){
 return Array.isArray(list)?list.filter(row=>row&&typeof row==='object').map(row=>
  Object.fromEntries(keys.map(k=>[k,typeof row[k]==='string'?row[k].trim():'']))
 ).filter(row=>Object.values(row).some(Boolean)):[]
}

// Accept movie timecodes, including durations longer than an hour.
export function sceneSeconds(time){
 const t=String(time||'').trim()
 if(!/^(?:\d{1,3}:[0-5]\d:|\d{1,3}:)[0-5]\d$/.test(t))return null
 return t.split(':').reduce((v,n)=>v*60+Number(n),0)
}
export function filmDetailError(input){
 if(input.sceneNotes?.some(r=>r.time?.trim()&&sceneSeconds(r.time)==null))return '장면 시간을 12:34 또는 01:23:45처럼 입력해 주세요.'
 if(input.releaseYear&&!/^[1-9]\d{3}$/.test(input.releaseYear))return '개봉 연도는 네 자리로 입력해 주세요.'
 return ''
}
export const orderedScenes=r=>[...(r.sceneNotes||[])].sort((a,b)=>
 (sceneSeconds(a.time)??Infinity)-(sceneSeconds(b.time)??Infinity))
export function movieTickets(records){
 return records.filter(r=>r.status==='관람').flatMap(book=>
  [book,...book.screenings||[]].map((ticket,i)=>({book,ticket,no:i+1}))
 ).sort((a,b)=>(b.ticket.date||'').localeCompare(a.ticket.date||''))
}
export function filmographies(records){
 const groups=new Map()
 for(const r of records){
  const names=(r.director||'').split(/[,，、/;&]/u).map(v=>v.trim().replace(/\s+/g,' ')).filter(Boolean)
  for(const name of names.length?names:['감독 미입력']){
   const key=name.normalize('NFKC').toLowerCase()
   if(!groups.has(key))groups.set(key,{key,name,films:[]})
   const list=groups.get(key).films
   if(!list.includes(r))list.push(r)
  }
 }
 for(const group of groups.values())group.films.sort((a,b)=>(Number(a.releaseYear)||Infinity)-(Number(b.releaseYear)||Infinity)||a.title.localeCompare(b.title,'ko'))
 return [...groups.values()].sort((a,b)=>a.name.localeCompare(b.name,'ko'))
}
export function matchesFilm(r,term){
 if(!term)return true
 const fields=['title','director','date','notes',...MOVIE_DETAIL_FIELDS].map(k=>r[k])
 for(const item of [...r.sceneNotes||[],...r.screenings||[]])fields.push(...Object.values(item))
 return fields.join(' ').toLocaleLowerCase().includes(term.trim().toLocaleLowerCase())
}
