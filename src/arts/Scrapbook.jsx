import React,{useState,useSyncExternalStore} from 'react'
import {localDateKey} from '../activityRecords.js'
import {PLANTS,artworkById,artsSnapshot,subscribeArts,saveArts} from './collection.js'
import {printSource} from './artwork.js'
import './arts.css'

function Replay({steps}){
 const [index,set]=useState(-1)
 React.useEffect(()=>{
  if(index<0)return
  const timer=setTimeout(()=>set(index+1===steps.length?-1:index+1),850)
  return()=>clearTimeout(timer)
 },[index,steps.length])
 return <><button onClick={()=>set(index<0?0:-1)}>{index<0?'연습 순서 재생':'정지'}</button>
 {index>=0&&<p role="status"><progress value={index+1} max={steps.length}/> {index+1} / {steps.length} · {steps[index]}</p>}</>
}
export function Records({items}){
 return items.length?<ol className="arts-log">{items.map(r=><li key={r.id}><time>{r.date}</time><strong>{r.title}</strong><span>{r.detail}</span>{!!r.steps?.length&&<Replay steps={r.steps}/>} </li>)}</ol>:<p>아직 남긴 기록이 없습니다.</p>
}
function Collection({d}){
 if(!Object.keys(d.saved).length)return <p>전시된 그림을 감상하고 마음에 드는 작품을 담아 보세요.</p>
 return Object.entries(d.saved).map(([id,item])=>{
  const work=artworkById(id,d)
  const remove=()=>{const saved={...d.saved};delete saved[id];saveArts({saved})}
  return <details key={id}>
   <summary>{work?.title||String(item?.title||'소장 작품')} · {work?.artist||String(item?.artist||'')}</summary>
   {work&&<><img className="arts-collected" src={printSource(work)} alt={work.title}/><p>{work.text}</p></>}
   <p>{String(item?.date||'')} 수집</p>
   <button onClick={remove}>컬렉션에서 빼기</button>
  </details>
 })
}
export function Calendar({sessions}){
 const [month,setMonth]=useState(()=>new Date()),[day,setDay]=useState('')
 const y=month.getFullYear(),m=month.getMonth()
 const start=new Date(y,m,1).getDay(),count=new Date(y,m+1,0).getDate()
 const prefix=localDateKey(month).slice(0,7),entries=sessions.filter(r=>r.date.startsWith(prefix))
 const change=by=>{setMonth(new Date(y,m+by,1));setDay('')}
 return <>
  <div className="arts-month"><button aria-label="지난달" onClick={()=>change(-1)}>‹</button><b>{y}년 {m+1}월 · 운동 {entries.length}회</b><button aria-label="다음 달" onClick={()=>change(1)}>›</button></div>
  <div className="arts-calendar">{[...'일월화수목금토'].map(d=><b key={d}>{d}</b>)}{Array.from({length:start},(_,i)=><i key={i}/>)}
  {Array.from({length:count},(_,i)=>{
   const date=prefix+'-'+String(i+1).padStart(2,'0'),n=entries.filter(v=>v.date===date).length
   return <button key={date} disabled={!n} aria-pressed={day===date} aria-label={date+' 운동 '+n+'회'} onClick={()=>setDay(day===date?'':date)}>{i+1}{n>0&&<sup>●</sup>}</button>
  })}</div>
  <Records items={day?entries.filter(v=>v.date===day):entries}/>
 </>
}
export default function Scrapbook({initial='plants'}){
 const d=useSyncExternalStore(subscribeArts,artsSnapshot,artsSnapshot)
 const [tab,setTab]=useState(initial)
 return <section className="arts-book"><nav className="arts-options" aria-label="취향 기록 분류">
  {Object.entries({plants:'식물 도감',saved:'미술 컬렉션',pairings:'북바',salon:'살롱',sessions:'운동 달력'}).map(([k,v])=><button key={k} aria-pressed={tab===k} onClick={()=>setTab(k)}>{v}</button>)}
 </nav>
 {tab==='plants'?<><h3>온실의 발견 · {Object.keys(d.plants).length}/{Object.keys(PLANTS).length}</h3>
 <p>식물을 누르면 관찰한 날짜가 남습니다. 첫 화단은 계절과 시간에 따라 달라져요.</p>
 {Object.values(PLANTS).map(p=><details key={p.id} className="arts-specimen"><summary>{d.plants[p.id]?p.name:p.when?'희귀종 · '+p.when:'미발견 · '+p.name}</summary>
 {d.plants[p.id]?<p>{String(d.plants[p.id])} 발견<br/>{p.text}</p>:<p>온실에서 직접 찾아보세요.</p>}</details>)}</>:
 tab==='saved'?<Collection d={d}/>:
 tab==='sessions'?<Calendar sessions={d.sessions}/>:<Records items={d[tab]}/>}
 </section>
}
