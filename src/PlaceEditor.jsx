import React,{lazy,Suspense,useEffect,useRef,useState} from 'react'
import {placeTypes,visible} from './literaryData.js'
import {hasPoint} from './literaryPlaces.js'
const PlaceMap=lazy(()=>import('./PlaceMap.jsx'))
const link=url=>/^https?:\/\//i.test(url||'')?url:null

export default function PlaceEditor({places=[],update,editable,scope,page,focus}){
 const [picking,setPicking]=useState(()=>{
  const chosen=places.find(p=>p.id===focus?.placeId)
  return editable&&chosen&&chosen.type!=='상징'&&!hasPoint(chosen)?chosen.id:''
 })
 const [target,setTarget]=useState(focus?.placeId)
 const root=useRef(null)
 const opened=focus?.field==='places'
 useEffect(()=>{
  if(!opened&&!target)return
  const node=Array.from(root.current.querySelectorAll('fieldset')).find(el=>el.dataset.placeId===target)||root.current
  const frame=requestAnimationFrame(()=>node.scrollIntoView({block:'start'}))
  return ()=>cancelAnimationFrame(frame)
 },[target,opened])
 const change=(id,patch)=>update({places:places.map(p=>p.id===id?{...p,...patch}:p)})
 function add(seed){
  const id=crypto.randomUUID()
  update({places:[...places,{id,type:'배경',scope:'none',name:'',...seed}]})
  setTarget(id)
  setPicking(seed?id:'')
 }
 const rows=places.filter(p=>visible(p,scope,page))
 const seed=focus?.seed
 return <details ref={root} className="literary-section place-editor" open={opened||undefined}>
  <summary>문학 지도에 담을 장소 · {rows.length}</summary>
  <p>종류와 이름을 적고 지도에서 위치를 찍어 보세요. 문학 기록을 저장하면 서가의 세계 지도에 반영돼요. 위치를 모르면 이름만 남겨도 돼요.</p>
  {editable&&seed&&!places.some(p=>p.name===seed.name&&p.type===seed.type)&&
   <button type="button" onClick={()=>add(seed)}>{seed.name} · {seed.type} 추가</button>}
  {rows.map(p=>{
   const patch=next=>change(p.id,next)
   return <fieldset key={p.id} data-place-id={p.id} disabled={!editable}>
    <legend>{p.name||'새 장소'}</legend>
    <div className="literary-meta">
     <label>종류<select value={p.type} onChange={e=>patch({type:e.target.value})}>{Object.entries(placeTypes).map(([t,l])=><option key={t} value={t}>{l}</option>)}</select></label>
     <label>장소<input value={p.name||''} onChange={e=>patch({name:e.target.value})} placeholder="도시 또는 장소 이름"/></label>
     <label>표시 범위<select value={p.scope||'none'} onChange={e=>patch({scope:e.target.value,page:e.target.value==='reading'?page:''})}>
      <option value="none">항상 표시</option>
      {(p.scope==='reading'||scope==='reading'&&+page>0)&&<option value="reading">{p.page||page}쪽부터</option>}
      {scope==='full'&&<option value="full">결말 포함</option>}
     </select></label>
    </div>
    {p.type!=='상징'&&<>
     <div className="map-tools">
      <button type="button" aria-expanded={picking===p.id} onClick={()=>setPicking(picking===p.id?'':p.id)}>{picking===p.id?'지도 접기':'지도에서 위치 지정'}</button>
      <small>{hasPoint(p)?p.lat+', '+p.lon:'위치 미지정'}</small>
     </div>
     {picking===p.id&&<Suspense fallback={<p>지도를 펴는 중…</p>}>
      <PlaceMap key={p.id} places={[{...p,key:p.id}]} active={p.id} onPick={editable?point=>patch({...point,verified:true}):undefined}
       focus={p}/>
     </Suspense>}
     <details><summary>위도와 경도 직접 입력</summary>
      <div className="literary-meta">{[['lat','위도'],['lon','경도']].map(([key,label])=><label key={key}>{label}
       <input type="text" value={p[key]??''} onChange={e=>patch({[key]:e.target.value,verified:false})}/></label>)}</div>
      {!hasPoint(p)&&(String(p.lat??'').trim()||String(p.lon??'').trim())&&<small>위도는 −90~90, 경도는 −180~180 사이의 숫자로 입력해 주세요.</small>}
     </details>
     {hasPoint(p)&&<label className="map-reveal"><input type="checkbox" checked={!!p.verified} onChange={e=>patch({verified:e.target.checked})}/>위치 확인 완료</label>}
    </>}
    <details><summary>장소 메모와 출처</summary>
     {Object.entries({role:'장소 설명',people:'관련 인물',url:'근거 링크'}).map(([k,l])=><label key={k}>{l}<input value={p[k]??''} onChange={e=>patch({[k]:e.target.value})}/></label>)}
     {link(p.url)&&<a href={p.url} target="_blank" rel="noreferrer">근거 확인 ↗</a>}
    </details>
    {editable&&<button type="button" onClick={()=>update({places:places.filter(x=>x.id!==p.id)})}>장소 삭제</button>}
   </fieldset>
  })}
  {editable&&<button type="button" onClick={()=>add()}>장소 추가</button>}
 </details>
}
