import {SheetHandle} from '../mobile/SheetHandle.jsx'
import NotebookSpread from '../NotebookSpread.jsx'
import useEditorDraft from '../useEditorDraft.js'
import {draftStorage,recordAccount} from '../recordStorage.js'
import {draftKey} from '../editorDrafts.js'
import React,{useEffect,useState,useSyncExternalStore} from 'react'
import {BookOpen,Feather,X,ArrowUpRight,Flower2,NotebookPen} from 'lucide-react'
import {PLANTS,artsSnapshot,subscribeArts} from '../arts/collection.js'

import {perfumes} from '../scentCollection.js'
import {SEA_ZONES,SHORE_STOPS} from '../seaWalk.js'
import {BOTANY,byId,WORLDS,TRAINS,twinSea,present,originOf,STAND_X,STAND_Z} from './plan.js'
import {tokens,categories,dated,previousDay,finds,teas,china,observe,cross,journal,subscribeJournal,writeJournal,shelfEcho} from './journal.js'
import './between.css'

const useJournal=()=>useSyncExternalStore(subscribeJournal,journal,journal)
const flowers=Object.values(BOTANY)
const zones=[...SEA_ZONES,'현관','중앙 홀','벽난로 라운지','서가','북쪽 복도','향과 차의 방','개인 작업실','저택 정원','동쪽 잔디 들판','지붕 있는 회랑','잔디 동산','정거장 대합실','정거장 정원','담쟁이 골목']
export function JournalTrigger({zone,onClick}){
 if(!zones.includes(zone)&&!originOf(zone))return null
 return <button className="factory-guide-trigger manor-trigger" onClick={onClick}><Feather size={15}/> 저택 수첩</button>
}
const byBook=(books,id)=>books.find(b=>String(b.id)===String(id))
const jumpFor={scallop:'beach',bottle:'seaLetter',skim:'jetty',sea:'veranda',shelter:'shelter',lane:'lane',court:'court',arrow:'path',tiny:'hearth',north:'corridor',handle:'portrait',crack:'echo',brick:'lane',roseDoor:'court',summit:'hilltop',oakDoor:'oak',rainDoor:'raincorridor'}
function Choices({title,value,set,list}){
 return <label>{title}<select value={value} onChange={e=>set(Number(e.target.value))}>{list.map((label,i)=><option key={i} value={i}>{label}</option>)}</select></label>
}
function Entry({note,links,books,onDone,draftId}){
 const editor=useEditorDraft(draftId,note)
 const {value:draft,set}=editor
 const put=change=>set({...draft,...change})
 const save=e=>{
  e.preventDefault()
  if(!draft.text.trim())return
  const next={...draft,text:draft.text.trim()}
  if(writeJournal({notes:[next,...journal().notes.filter(v=>v.id!==draft.id)]})){editor.clear();onDone(true)}
 }
 return <form onSubmit={save}>
  <NotebookSpread labels={['오늘의 기록','책과 발견']}>
  <div>
  <div className="bw-row"><Choices title="서랍" list={categories} value={draft.kind} set={kind=>put({kind})}/><label>기록한 날<input type="date" value={draft.date} onChange={e=>put({date:e.target.value})} required/></label></div>
  <textarea aria-label="기록 내용" maxLength={12000} autoFocus rows={7} placeholder={draft.kind===5?'나에게 보내는 편지':'오늘 남기고 싶은 이야기'} value={draft.text} onChange={e=>put({text:e.target.value})}/>
  </div>
  <div className="bw-row"><label>서가의 책<select value={draft.book} onChange={e=>put({book:e.target.value})}><option value="">연결하지 않음</option>{books.map(b=><option key={b.id} value={b.id}>{b.title}</option>)}</select></label>
  <label>꽃과 발견<select value={draft.link} onChange={e=>put({link:e.target.value})}><option value="">연결하지 않음</option>{Object.entries(links).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label></div>
  </NotebookSpread>
  <div className="bw-actions"><button type="submit" className="bw-primary" disabled={!draft.text.trim()}>서랍에 보관</button><button type="button" onClick={()=>{editor.flush();onDone(false)}}>{editor.pending?'나중에 이어 쓰기':'취소'}</button>
   {editor.pending&&<button type="button" onClick={()=>{if(confirm('저장 전 초안을 지울까요?')){editor.clear();onDone(false)}}}>초안 지우기</button>}</div>
  <small role="status">{editor.status}</small>
 </form>
}
export function JournalPages({books,read,jump,initial='finds',letter=false,source}){
 const d=useJournal(),arts=useSyncExternalStore(subscribeArts,artsSnapshot,artsSnapshot)
 const [page,change]=useState(initial),[filter,choose]=useState(-1)
 const blank=()=>({...dated(),text:'',book:'',link:'',kind:letter?5:Math.max(0,filter)})
 const [draft,edit]=useState(()=>{
  if(!source)return letter?blank():null
  const note=blank()
  if(source==='yesterday')note.date=previousDay()
  const kind=source==='bottle'?5:source==='afternoon'?4:source==='forgotten'?2:0
  return {...note,kind,link:source}
 })
 const links=Object.fromEntries([...Object.keys(d.found).map(k=>[k,finds[k][0]]),...Object.keys(arts.plants).map(k=>['plant-'+k,'온실 · '+PLANTS[k].name])])
 const entries=Object.keys(d.found).reverse().filter(k=>page!=='flowers'||BOTANY[k])
 const [search,setSearch]=useState('')
 const notes=d.notes.filter(n=>(filter===-1||n.kind===filter)&&[n.text,n.date,byBook(books,n.book)?.title,links[n.link]].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
 const newId='manor-new:'+(source||(letter?'letter':'journal'))
 const draftId=draft&&d.notes.some(n=>n.id===draft.id)?'manor-note:'+draft.id:newId
 const stored=id=>draftKey(recordAccount(),id)
 const pending=id=>{try{return Boolean(draftStorage().getItem(stored(id)))}catch{return false}}
 return <div className="bw-pages">
  {d.error&&<p role="alert">{d.error}</p>}
  {!draft&&<nav>{[['finds','탐험'],['notes','기록 서랍'],['flowers','식물 도감'],['teas','찻자리']].map(([k,label])=><button key={k} aria-pressed={page===k} onClick={()=>change(k)}>{label}</button>)}</nav>}
  {draft?<Entry key={draftId} draftId={draftId} note={draft} books={books} links={links} onDone={saved=>{edit(null);if(saved){choose(-1);setSearch('')}change('notes')}}/>:page==='notes'?<>
   <div className="bw-actions"><select aria-label="기록 종류" value={filter} onChange={e=>choose(+e.target.value)}><option value="-1">전체 서랍</option>{categories.map((k,i)=><option key={k} value={i}>{k}</option>)}</select>
   <button className="bw-primary" onClick={()=>edit(blank())}><NotebookPen size={16}/> {pending(newId)?'이어서 쓰기':'새 기록'}</button></div>
   <input type="search" aria-label="수첩 기록 찾기" placeholder="기록 내용, 날짜, 연결한 책" value={search} onChange={e=>setSearch(e.target.value)}/>
   {!notes.length&&<p>아직 이 서랍에 넣은 기록이 없어요.</p>}
   {notes.map(n=>{
    const b=byBook(books,n.book)
    return <article key={n.id}><small>{n.date}　{categories[n.kind]}</small><p>{n.text}</p>
     {n.link&&<small>{links[n.link]||'연결한 기록 없음'}</small>}
     <div className="bw-actions">{b&&<button onClick={()=>read(b.id)}><BookOpen size={15}/>{b.title}</button>}
      <button onClick={()=>edit(n)}>{pending('manor-note:'+n.id)?'이어서 쓰기':'수정'}</button><button onClick={()=>{if(window.confirm('이 기록과 초안을 삭제할까요?')&&writeJournal({notes:d.notes.filter(v=>v.id!==n.id)}))draftStorage().removeItem(stored('manor-note:'+n.id))}}>삭제</button></div>
    </article>
   })}
  </>:page==='teas'?<>
   {!d.cups.length&&<p>향과 차의 방에서 고른 꽃과 차를 여기에 모읍니다.</p>}
   {d.cups.map(c=><article key={c.id}><small>{c.date}</small><h4>{teas[c.tea][0]} · {flowers[c.flower][0]}</h4><button onClick={()=>window.dispatchEvent(new CustomEvent('library-open-day',{detail:c.date}))}>이날의 독서 기록</button><p>{c.scent}　/　{china[c.pot][0]} 포트와 {china[c.cup][0]} 잔</p></article>)}
  </>:<>
   {!entries.length&&<p>{page==='flowers'?'산책 중에 만난 꽃을 관찰해 보세요.':'저택에서 눈여겨본 풍경이 날짜와 함께 이곳에 남아요.'}</p>}
   {entries.map(k=>{
    const to=WORLDS[k]?k:jumpFor[k]
    return <article key={k}>
     <small>{d.found[k]}</small><h4>{BOTANY[k]&&<Flower2 size={18} color={BOTANY[k][3]}/>}{finds[k][0]}</h4>
     <p>{finds[k][1]}</p>
     {d.returns[k]&&<p>다시 만난 날 {d.returns[k].date} · {tokens[k]} {byBook(books,d.returns[k].book)?.title}</p>}
     {BOTANY[k]&&arts.plants[BOTANY[k][2]]&&<small>온실에서 만난 꽃 · {PLANTS[BOTANY[k][2]].name}</small>}
     <div className="bw-actions">{to&&jump&&<button onClick={()=>jump(to)}>다시 가기 <ArrowUpRight size={15}/></button>}
     <button onClick={()=>edit({...blank(),link:k})}>기록 남기기</button></div>
    </article>
   })}
   {page==='flowers'&&Object.entries(arts.plants).map(([k,date])=><article key={k}><small>{date} · 온실</small><h4>{PLANTS[k].name}</h4><p>{PLANTS[k].text}</p></article>)}
  </>}
 </div>
}
function TeaTable({open}){
 const d=useJournal(),[scent,pick]=useState(0),[saved,setSaved]=useState(false)
 const choice=(key,list,title)=><Choices title={title} list={list.map(v=>v[0])} value={d[key]} set={v=>{setSaved(false);writeJournal({[key]:v})}}/>
 return <>
  <div className="bw-row">{choice('tea',teas,'찻잎')}{choice('flower',d.found.hourflower?flowers:flowers.slice(0,3),'한 송이')}</div>
  <blockquote style={{borderColor:flowers[d.flower][3]}}>{teas[d.tea][1]} {flowers[d.flower][1]}</blockquote>
  <div className="bw-row">{choice('pot',china,'티포트')}{choice('cup',china,'찻잔')}</div>
  <Choices title="곁들일 향" list={perfumes.map(p=>p.name)} value={scent} set={v=>{pick(v);setSaved(false)}}/>
  <p>{perfumes[scent].description||perfumes[scent].brand}</p>
  <div className="bw-actions"><button className="bw-primary" disabled={saved} onClick={()=>setSaved(writeJournal({cups:[{...dated(),tea:d.tea,flower:d.flower,cup:d.cup,pot:d.pot,scent:perfumes[scent].name},...d.cups]}))}>{saved?'찻자리를 기록했어요':'이 조합 기록하기'}</button>
   <button onClick={()=>open('scent-perfume:'+perfumes[scent].id)}>향수 카드</button><button onClick={()=>open('scent-tea')}>찻잎 진열장</button></div>
 </>
}
function Keepsake({room,books,read,leave,jump}){
 const d=useJournal(),[writing,write]=useState(false)
 const yesterday=previousDay()
 const memory=room==='yesterday'?d.notes.find(n=>n.date===yesterday):room==='forgotten'?d.notes.at(-1):d.notes.find(n=>n.link===room)
 const b=byBook(books,memory?.book)
 const action={yesterday:'어제 일기 쓰기',forgotten:'떠오른 기억 적기',afternoon:'항해 일지 쓰기'}
 return <>
  <blockquote>{WORLDS[room].article}</blockquote>
  {writing?<JournalPages books={books} read={read} jump={jump} source={room}/>:<>
   {memory&&<article><small>{memory.date}　{categories[memory.kind]}</small><p>{memory.text}</p>{b&&<button onClick={()=>read(b.id)}>{b.title} 열기</button>}</article>}
   <div className="bw-actions"><button className="bw-primary" onClick={()=>write(true)}>{action[room]}</button>{leave}</div>
  </>}
 </>
}
export default function BetweenPanel({playerNear,id,zone,time,weather,books,jump,read,open,close,records}){
 const d=useJournal(),room=originOf(zone),p=byId[id],world={time,weather},echo=shelfEcho(books)
 const linked=['folio','spine','see-unread'].includes(id)
 const tide=id==='sea'&&twinSea(world),guide=id==='guide',study=id==='notes'||id==='drawer'||guide&&zone==='개인 작업실'
 const [reply,setReply]=useState(false)
 const [custom,customize]=useState(false),[warning,warn]=useState('')
 function moveStand(stand){
  if(playerNear(STAND_X[stand],STAND_Z,0,.72)){warn('탁자를 놓을 자리를 비워 주세요.');return}
  warn('');writeJournal({stand})
 }
 useEffect(()=>{
  if(id==='bell')window.dispatchEvent(new Event('manor-chime'))
  if(id==='timetable')observe('shelter')
  if(id==='sea'&&!tide||id==='pond'&&time!=='night'||p?.to)return
  if(finds[id]&&(!linked||echo))observe(id)
 },[id,time,tide,p,linked,echo])
 const title=guide?'저택 수첩':id==='tea'?'향과 차의 방':id==='timetable'?'작은 정거장':id==='notes'?'개인 작업실':p?.room?WORLDS[p.room].name:p?.to?p.label:id==='sea'?'수평선':id==='pond'?'작은 연못':id==='bell'?'현관의 종':finds[id]?.[0]||zone
 const book=linked&&echo&&<button className="bw-primary" onClick={()=>read(echo.id)}><BookOpen size={17}/> {echo.title} · 책과 기록 열기</button>
 const leave=room&&<button onClick={()=>cross('leave-'+room,world,jump)}>들어온 곳으로 돌아가기</button>
 return <div className="experience-backdrop" onClick={e=>{if(e.target===e.currentTarget)close()}}>
 <section className="bw-journal" role="dialog" aria-modal="true" aria-label={title}><SheetHandle/>
  <header><div><small>THE HOUSE BETWEEN WORLDS</small><h2>{title}</h2></div><button onClick={close} aria-label="닫기"><X size={21}/></button></header>
  {d.error&&<p role="alert">{d.error}</p>}
  {(guide&&SEA_ZONES.includes(zone)||id==='sea')&&<div className="bw-actions">{SHORE_STOPS.map(stop=><button key={stop.id} onClick={()=>jump(stop.id)}>{({rowboat:'나룻배',camp:'텐트',camper:'캠핑카'})[stop.id]} 앞까지</button>)}</div>}
  {guide&&<div className="bw-actions">{leave}{zone==='향과 차의 방'&&<button onClick={()=>open('between:tea')}>찻상 차리기</button>}{zone==='정거장 대합실'&&<button onClick={()=>open('between:timetable')}>시간표</button>}</div>}
  {study&&<><div className="bw-actions"><button onClick={()=>customize(!custom)} aria-pressed={custom}>책상 주변 꾸미기</button><button onClick={records}>개인 기록 열기</button></div>
    {custom&&warning&&<p role="alert">{warning}</p>}
    {custom&&<div className="bw-row"><Choices title="필기구 탁자" list={['문 옆','남쪽 벽 가운데','동쪽 창가']} value={d.stand} set={moveStand}/><Choices title="꽃병" list={['책상 끝','서랍장 위','필기구 옆']} value={d.vase} set={vase=>writeJournal({vase})}/></div>}
  </>}
  {id==='bottle'&&reply?<JournalPages books={books} read={read} jump={jump} initial="notes" source="bottle"/>:guide||id==='notes'?<JournalPages books={books} read={read} jump={jump} initial={study?'notes':'finds'}/>:id==='tea'?<TeaTable open={open}/>:id==='timetable'?<>
   <p>행선지를 고르면 그 시간의 열차가 출발합니다.</p>
   <div className="bw-timetable">{TRAINS.map(([hour,key])=><button key={key} onClick={()=>cross(id,world,jump,key)}><time>{hour}</time>{WORLDS[key].name}<ArrowUpRight size={17}/></button>)}</div>
  </>:p?.to||id==='see-passage'?<><p>문 아래로 가느다란 빛이 샙니다.</p><button className="bw-primary" disabled={!present(p,world,d.found)} onClick={()=>cross(id,world,jump)}>문 너머로</button></>:id.startsWith('leave-')?leave:
   ['see-yesterday','see-forgotten','see-afternoon'].includes(id)?<Keepsake room={p.room} books={books} read={read} leave={leave} jump={jump}/>:id==='see-letters'?<><JournalPages books={books} read={read} jump={jump} letter initial="notes"/><button onClick={()=>jump('alley')}>작은 골목으로 나가기</button></>:<>
   <blockquote>{id==='bell'?'황동 종이 울리고 안쪽에서 작은 소리가 따라옵니다.':id==='sea'&&!tide?'돛 하나가 수면을 따라 아주 천천히 지나갑니다.':id==='pond'&&time!=='night'?'수련 사이로 구름이 흘러갑니다.':p?.room?WORLDS[p.room].article:linked&&!echo?'펼쳐진 책장이 비어 있습니다. 서가에 책을 등록해 보세요.':finds[id]?.[1]}</blockquote>
   <div className="bw-actions">{book}{id==='bell'&&<button onClick={()=>window.dispatchEvent(new Event('manor-chime'))}>다시 누르기</button>}
    {id==='scallop'&&<button onClick={()=>jump('seaLetter')}>해변의 유리병 찾아가기</button>}
    {id==='bottle'&&<button className="bw-primary" onClick={()=>setReply(true)}>나에게 답장 쓰기</button>}
    {id==='sea'&&<><button onClick={()=>jump('beach')}>조개 해변으로</button><button onClick={()=>jump('seaBench')}>해변 독서 벤치로</button><button onClick={()=>jump('jetty')}>선착장으로</button></>}
    {id==='drawer'&&<button onClick={()=>open('between:notes')}>기록 서랍 열기</button>}
    {p?.room&&leave}<button onClick={()=>open('between:guide')}>저택 수첩 보기</button></div>
  </>}
 </section></div>
}
