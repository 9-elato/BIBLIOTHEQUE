import React,{useEffect,useRef,useState} from 'react'
import {makeStacks,shelfGenres} from './layout.js'
import {placementKey,placementLabel} from './placements.js'
export function ShelfPlan({genres,books,placements,save}){
 const [draft,set]=useState(null),[error,tell]=useState('')
 const rows=draft||genres.map(({id,name})=>({id,name}))
 const move=(i,by)=>{
  const changed=rows.slice()
  changed.splice(i+by,0,...changed.splice(i,1))
  set(changed)
 }
 const apply=()=>{
  const names=rows.map(r=>r.name.trim())
  if(names.includes('')||names.length!==new Set(names).size)return tell('빈 이름과 중복된 이름을 확인하세요.')
  if(save(rows.map((r,i)=>({...r,name:names[i]})))!==false){set(null);tell('3D 서가와 안내도에 반영했습니다.')}
 }
 return <details className="shelf-plan"><summary>3D 서가 분야와 순서</summary>
  <p>왼쪽부터 입구에 가까운 순서입니다. 책과 장식은 분야를 따라 움직입니다.</p>
  {rows.map(({id,name},i)=><div key={id}>
   <input aria-label={(i+1)+'번째 분야'} maxLength={18} value={name} onChange={e=>set(rows.map(r=>r.id===id?{...r,name:e.target.value}:r))}/>
   <button disabled={!i} onClick={()=>move(i,-1)} aria-label={name+' 앞으로'}>↑</button>
   <button disabled={i===rows.length-1} onClick={()=>move(i,1)} aria-label={name+' 뒤로'}>↓</button>
  </div>)}
  <button onClick={()=>set([...rows,{id:'custom-'+crypto.randomUUID(),name:''}])}>분야 추가</button>
  <div className="shelf-forecast" aria-label="책장 배치 미리보기">
   {makeStacks(books,placements,{},shelfGenres(rows)).sections.map(({genre,cases})=>
    <span key={genre.id} style={{background:genre.wood,minWidth:Math.max(5,cases.length*1.5)+'em'}}>{genre.name}<br/>{cases.length}장</span>)}
  </div>
  <button disabled={!draft} className="accent" onClick={apply}>분야 저장</button>
  <button onClick={()=>{set(null);tell('')}}>취소</button><p role="status">{error}</p>
 </details>
}
export function PlacementPreview({base,next,ids,books,genres,save,cancel}){
 const ref=useRef(null)
 useEffect(()=>{ref.current.showModal()},[])
 const changed=books.filter(b=>placementKey(base[b.id])!==placementKey(next[b.id]))
 return <dialog className="move-review" ref={ref} onCancel={cancel}>
  <h3>이동 미리보기 · {changed.length}권</h3>
  <p>진한 색은 선택한 책, 옅은 색은 함께 밀려나는 책입니다.</p>
  <div className="shelf-forecast">{changed.map(b=><span key={b.id} className={ids.includes(b.id)?'chosen':''}>{b.title}<br/>{next[b.id].slot+1}칸</span>)}</div>
  {changed.map(b=><p key={b.id}><b>{b.title}</b><br/>{placementLabel(base[b.id],genres)} → {placementLabel(next[b.id],genres)}</p>)}
  <button className="accent" disabled={!changed.length} onClick={save}>배치 저장</button><button onClick={cancel}>취소</button>
 </dialog>
}