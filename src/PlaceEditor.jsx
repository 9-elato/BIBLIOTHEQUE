import React,{lazy,Suspense,useEffect,useRef,useState} from 'react'
import PlaceDiagram,{storyPlaces} from './PlaceDiagram.jsx'
import {canPin,realPlace,placeTypes,visible} from './literaryData.js'
import {hasPoint} from './literaryPlaces.js'
const PlaceMap=lazy(()=>import('./PlaceMap.jsx'))
const link=url=>/^https?:\/\//i.test(url||'')?url:null

export default function PlaceEditor({places=[],update,editable,scope,page,focus}){
 const [picking,setPicking]=useState(()=>{
  const chosen=places.find(p=>p.id===focus?.placeId)
  return editable&&chosen&&canPin(chosen)&&!hasPoint(chosen)?chosen.id:''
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
 const stops=storyPlaces(rows)
 const authors=rows.filter(p=>!stops.includes(p))
 const selected=rows.find(p=>p.id===target)||rows[0]
 const position=stops.indexOf(selected)
 const select=p=>{setPicking('');setTarget(p.id)}
 function shift(delta){
  const next=[...places],a=places.indexOf(selected),b=places.indexOf(stops[position+delta])
  if(a<0||b<0)return
  next[a]=places[b];next[b]=places[a]
  update({places:next});setTarget(selected.id)
 }
 const seed=focus?.seed
 return <details ref={root} className="literary-section place-editor" open={opened||rows.length>0||undefined}>
  <summary>문학 지도에 담을 장소 · {rows.length}</summary>
  <PlaceDiagram rows={rows} active={selected?.id} onSelect={select}/>
  {authors.length>0&&<div className="sketch-controls"><strong>작가의 장소</strong>{authors.map(p=><button key={p.id} type="button" aria-pressed={selected===p} onClick={()=>select(p)}>{p.name||'새 장소'} · {p.type}</button>)}</div>}
  {editable&&<small>가상의 장소는 약도에만 남아요. 실제 장소는 지도를 눌러 위치를 정하고 문학 기록을 저장해 주세요.</small>}
  {editable&&seed&&!places.some(p=>p.name===seed.name&&p.type===seed.type)&&
   <button type="button" onClick={()=>add(seed)}>{seed.name} · {seed.type} 추가</button>}
  {rows.filter(p=>p===selected).map(p=>{
   const patch=next=>change(p.id,next)
   return <fieldset key={p.id} data-place-id={p.id} disabled={!editable}>
    <legend>{p.name||'새 장소'}</legend>
    {editable&&position>=0&&stops.length>1&&<div className="sketch-controls">
     <button type="button" disabled={!position} onClick={()=>shift(-1)}>앞으로</button>
     <span>{position+1} / {stops.length}</span>
     <button type="button" disabled={position===stops.length-1} onClick={()=>shift(1)}>뒤로</button>
    </div>}
    <div className="literary-meta">
     <label>종류<select value={p.type} onChange={e=>patch({type:e.target.value,verified:false})}>{Object.entries(placeTypes).map(([t,l])=><option key={t} value={t}>{l}</option>)}</select></label>
     <label>장소<input value={p.name||''} onChange={e=>patch({name:e.target.value,verified:false})} placeholder="도시 또는 장소 이름"/></label>
     {p.type!=='상징'&&<label>실재 여부<select value={realPlace(p)?'real':p.reality==='fictional'?'fictional':'unknown'} onChange={e=>{setPicking('');patch({reality:e.target.value,confirmedReal:e.target.value==='real',verified:false})}}>
      <option value="unknown">미확인</option><option value="real">실제 장소</option><option value="fictional">가상 장소</option>
     </select></label>}
     <label>표시 범위<select value={p.scope||'none'} onChange={e=>patch({scope:e.target.value,page:e.target.value==='reading'?page:''})}>
      <option value="none">항상 표시</option>
      {(p.scope==='reading'||scope==='reading'&&+page>0)&&<option value="reading">{p.page||page}쪽부터</option>}
      {scope==='full'&&<option value="full">결말 포함</option>}
     </select></label>
    </div>
    {canPin(p)&&<>
     <div className="map-tools">
      <button type="button" aria-expanded={picking===p.id} onClick={()=>setPicking(picking===p.id?'':p.id)}>{picking===p.id?'지도 접기':'지도에서 위치 지정'}</button>
      <small>{hasPoint(p)?p.lat+', '+p.lon+(p.verified?'':' · 확인 전'):'위치 미지정'}</small>
      {hasPoint(p)&&editable&&<button type="button" onClick={()=>patch({lat:'',lon:'',verified:false})}>핀 빼기</button>}
     </div>
     {picking===p.id&&<Suspense fallback={<p>지도를 펴는 중…</p>}>
      <PlaceMap key={p.id} places={[{...p,key:p.id}]} active={p.id} onPick={editable?point=>patch({...point,reality:'real',confirmedReal:true,verified:true}):undefined}
       focus={p}/>
     </Suspense>}
     <details><summary>위도와 경도 직접 입력</summary>
      <div className="literary-meta">{[['lat','위도'],['lon','경도']].map(([key,label])=><label key={key}>{label}
       <input type="text" value={p[key]??''} onChange={e=>patch({[key]:e.target.value,verified:false})}/></label>)}</div>
      {!hasPoint(p)&&(String(p.lat??'').trim()||String(p.lon??'').trim())&&<small>위도는 −90~90, 경도는 −180~180 사이의 숫자로 입력해 주세요.</small>}
     </details>
     {hasPoint(p)&&<label className="map-reveal"><input type="checkbox" checked={!!p.verified} onChange={e=>patch({verified:e.target.checked,reality:'real',confirmedReal:true})}/>위치 확인 완료</label>}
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
