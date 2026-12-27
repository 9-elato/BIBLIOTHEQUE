import {GENRES} from './layout.js'
import {validPlacement,placementKey} from './placements.js'
export const ARCHIVE_KEY='mll-library-archive-v1'
export const ARCHIVE_SECTIONS=[['overview','작품 개요·줄거리'],['period','시대적 배경'],['setting','공간적 배경'],['events','주요 사건'],['themes','주제·상징'],['author','작가 정보'],['cast','등장인물과 관계'],['narration','서술 방식'],['motifs','상징과 반복 소재'],['questions','철학적 질문'],['interpretation','문학적 해석']]
export const emptyArchive=()=>({books:{},collections:{},decorations:{}})
export function readArchive(storage){
 const value=JSON.parse(storage.getItem(ARCHIVE_KEY)||'null')
 if(value===null)return emptyArchive()
 const dictionary=row=>row&&typeof row==='object'&&!Array.isArray(row)
 if(!dictionary(value)||!dictionary(value.books)||(value.collections!==undefined&&!dictionary(value.collections))){
  throw Error('문학 기록을 읽지 못했습니다. 기존 원본은 유지됩니다.')
 }
 return {...emptyArchive(),...value}
}
export function sortLibrary(books,sort,placements={}){return [...books].sort((a,b)=>{if(sort==='manual'){const x=placements[a.id],y=placements[b.id];return String(x?.genre||x?.tableId||'').localeCompare(String(y?.genre||y?.tableId||''))||(x?.slot||0)-(y?.slot||0)}if(sort==='year')return Number(a.publicationYear||a.year||0)-Number(b.publicationYear||b.year||0);if(sort==='status')return String(a.status).localeCompare(String(b.status),'ko');return String(a[sort]||'').localeCompare(String(b[sort]||''),'ko')||a.title.localeCompare(b.title,'ko')})}
// Move a selection atomically. Occupied destinations shift to the next free
// slot; no book is duplicated, silently displaced or lost.
export function moveLibraryBooks(placements,ids,target){
 const unique=[...new Set(ids)].filter(id=>placements[id]);if(!unique.length)throw Error('이동할 책을 선택하세요.')
 if(!validPlacement(target))throw Error('유효한 자리를 선택하세요.')
 if(target.kind==='table'&&unique.length>1)throw Error('테이블에는 한 권씩 놓아 주세요.')
 const next=Object.fromEntries(Object.entries(placements).filter(([id])=>!unique.includes(id)).map(([id,p])=>[id,{...p}]))
 for(let i=0;i<unique.length;i++){
  const spot={...target,slot:target.slot+i};if(!validPlacement(spot))throw Error('선택한 서가에 빈 공간이 부족합니다.')
  let displaced=Object.keys(next).find(id=>placementKey(next[id])===placementKey(spot))
  if(displaced){if(target.kind!=='shelf')throw Error('이미 책이 있는 자리입니다.');let slot=spot.slot+1;while(Object.values(next).some(p=>placementKey(p)===placementKey({...spot,slot})))slot++;if(!validPlacement({...spot,slot}))throw Error('서가가 가득 찼습니다.');next[displaced]={...spot,slot}}
  next[unique[i]]=spot
 }
 return next
}
export function applyLibrarySort(books,placements,sort,genres=GENRES){const next={...placements};for(const genre of genres){const selected=books.filter(b=>placements[b.id]?.kind==='shelf'&&placements[b.id].genre===genre.id),slots=selected.map(b=>placements[b.id].slot).sort((a,b)=>a-b);sortLibrary(selected,sort).forEach((b,i)=>next[b.id]={kind:'shelf',genre:genre.id,slot:slots[i]})}return next}
export function discussionPrompt(book){return `『${book.title}』(${book.author||'저자 미입력'})에 관해 한국어로 독서 토론을 함께해 주세요. 현재 독서 상태는 ${book.status||'미입력'}입니다. 먼저 어디까지 읽었는지와 스포일러 허용 범위를 물어보고, 제 답을 기다린 다음 한 번에 질문 하나씩 대화해 주세요. 작품의 사실과 해석을 구분하고, 확인되지 않은 인용이나 줄거리는 만들어 내지 마세요.`}
export function discussionLink(book){return 'https://chatgpt.com/?q='+encodeURIComponent(discussionPrompt(book))}
export function readingStateEntry(entry={},book,previousStatus,today=new Date().toLocaleDateString('sv-SE')){
 const history=[...(entry.history||[])],changed=previousStatus!==book.status
 if(changed&&book.status!=='읽고 싶음'){
  const last=history.at(-1),open=last&&!last.end&&last.status!=='완독'&&last.status!=='읽기 포기'
  const row={...(open?last:{id:crypto.randomUUID(),start:book.status==='완독'?'':today,notes:''}),status:book.status,end:book.status==='완독'?book.completed||'':book.status==='읽기 포기'?today:''}
  if(open)history[history.length-1]=row;else history.push(row)
 }else if(!changed&&book.status==='완독'&&book.completed!=null&&history.at(-1)?.status==='완독'&&history.at(-1).end===entry.meta?.completed){
  history[history.length-1]={...history.at(-1),end:book.completed}
 }
 return {...entry,history,meta:readingMetadata(entry,book)}
}
export function readingMetadata(entry,book){
 return {...entry.meta,...Object.fromEntries(['isbn','edition','originalTitle','series','firstYear'].filter(k=>book[k]!=null).map(k=>[k,book[k]])),country:book.country||'',language:book.language||'',movement:book.movement||'',publicationYear:book.publicationYear||'',status:book.status,completed:book.completed||''}
}
