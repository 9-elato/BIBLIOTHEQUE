import React,{useState} from 'react'
import {GENRES} from './layout'
import {TABLES,placementKey,placementLabel} from './placements'
import BoundSpine from './BoundSpine.jsx'
import {CoverImage} from './CoverImage.jsx'
import './placementPreview.css'

const targetAt=(kind,id,slot)=>kind==='table'?{kind,tableId:id,slot}:{kind,genre:id,slot}

export default function BookPlacementEditor({genres=GENRES,book,books=[],placements,onPlace}){
 const current=placements[book.id]
 const [hover,setHover]=useState(null)
 const drag=React.useRef(null)
 const [destination,setDestination]=useState(current||targetAt('shelf',genres[0].id,0))
 const [message,setMessage]=useState('')
 const {kind,slot}=destination
 const id=destination.genre||destination.tableId
 const table=kind==='table'?TABLES.find(t=>t.id===id):null
 const start=table?0:Math.floor(slot/24)*24
 const titles=new Map(books.map(b=>[b.id,b]))
 const filled=new Map(Object.entries(placements).map(([key,p])=>[placementKey(p),key]))
 const last=Math.min(99,Math.max(0,...Object.values(placements).filter(p=>p.genre===id).map(p=>Math.floor(p.slot/24)))+1)
 const free=(type,key,position)=>!filled.has(placementKey(targetAt(type,key,position)))
 function jump(type,key,offset=0){
  const count=type==='table'?TABLES.find(t=>t.id===key).slots:24
  const here=current&&(current.genre||current.tableId)===key&&current.slot>=offset&&current.slot<offset+count
  const first=Array.from({length:count},(_,i)=>offset+i).find(n=>free(type,key,n))
  setDestination(targetAt(type,key,here?current.slot:first??offset))
  setMessage('')
 }
 function pick(i){
  setMessage('')
  setDestination(targetAt(kind,id,i))
 }
 // Use pointer capture for the same drop behaviour in a scrolled drawer and on touch.
 function dropSlot(e){
  const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest('.book-space:not(:disabled)')
  return slot&&e.currentTarget.closest('.placement-editor').contains(slot)?Number(slot.dataset.slot):null
 }
 const grab={
  onPointerDown(e){
   if(!e.isPrimary||e.button!==0)return
   e.stopPropagation()
   e.currentTarget.setPointerCapture(e.pointerId)
   drag.current={id:e.pointerId,x:e.clientX,y:e.clientY}
  },
  onPointerMove(e){
   const start=drag.current
   if(start?.id!==e.pointerId||Math.hypot(e.clientX-start.x,e.clientY-start.y)<4)return
   setHover(dropSlot(e))
  },
  onPointerUp(e){
   if(drag.current?.id!==e.pointerId)return
   const target=dropSlot(e)
   if(target!==null)pick(target)
   drag.current=null;setHover(null)
  },
  onLostPointerCapture(){drag.current=null;setHover(null)}
 }
 const unchanged=placementKey(current)===placementKey(destination)
 const blocked=!unchanged&&!free(kind,id,slot)
 function space(i){
  const p=targetAt(kind,id,i),key=placementKey(p)
  const occupant=filled.get(key),mine=occupant===book.id
  const taken=!!occupant&&!mine
  const preview=(hover??slot)===i&&!taken
  const item=mine||preview?book:titles.get(occupant)
  const label=placementLabel(p,genres)+' · '+(mine?'현재 자리':taken?item?.title||'사용 중':preview?'선택한 자리':'빈자리')
  return <button type="button" className="book-space" key={i} aria-label={label} title={label}
   disabled={taken} data-slot={i} data-mine={mine} aria-pressed={preview} onClick={()=>pick(i)}>
   {item?<span className="book-model" aria-hidden="true">{table?<CoverImage url={item.cover} title={item.title}/>:<BoundSpine book={item}/>}</span>:taken?'—':'＋'}
  </button>
 }
 return <section className="placement-editor" aria-label="책 배치">
  <h3>책의 자리</h3><p>현재　{placementLabel(current,genres)}</p>
  <div className="place-choices" role="group" aria-label="배치할 곳">
   <button type="button" aria-pressed={!table} onClick={()=>jump('shelf',current?.genre||genres[0].id)}>장르별 서가</button>
   <button type="button" aria-pressed={!!table} onClick={()=>jump('table',current?.tableId||TABLES[0].id)}>독서 테이블</button>
  </div>
  <div className="place-destinations">{(table?TABLES:genres).map(g=>
   <button key={g.id} type="button" aria-pressed={id===g.id} onClick={()=>jump(kind,g.id)}>{g.name}</button>)}
  </div>
  {!table&&<div className="bay-control">
   <button type="button" aria-label="앞 책장" disabled={!start} onClick={()=>jump(kind,id,start-24)}>←</button>
   <strong>{start/24+1}번 책장</strong>
   <button type="button" aria-label="뒤 책장" disabled={start/24>=last} onClick={()=>jump(kind,id,start+24)}>→</button>
  </div>}
  <div className="place-guide" {...grab}>
   <span className="book-model" aria-hidden="true"><BoundSpine book={book}/></span>
   <span><strong>{book.title}</strong><small>빈칸을 누르거나 이 책을 끌어 놓으세요.</small></span>
  </div>
  {table?<div className="table-layout" data-stacks={!!table.stackColumns}>
   {Array.from({length:table.slots},(_,i)=>space(i))}
  </div>:<div className="cabinet-preview">
   {[3,2,1,0].map(n=><div className="cabinet-tier" key={n}>
    <small>{n+1}단</small>{Array.from({length:6},(_,i)=>space(start+n*6+i))}
   </div>)}
  </div>}
  <p aria-live="polite">{blocked?'빈칸이나 다른 책장을 골라 주세요.':(unchanged?'현재　':'옮길 곳　')+placementLabel(destination,genres)}</p>
  <button type="button" className="accent" disabled={unchanged||blocked} onClick={()=>{
   const result=onPlace(book.id,destination)
   setMessage(result?.error||'새 자리에 놓았어요.')
  }}>{table?'이 자리에 놓기':'이 자리에 꽂기'}</button>
  {message&&<p role="status">{message}</p>}
 </section>
}
