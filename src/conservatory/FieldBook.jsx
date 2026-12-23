import React,{useState,useEffect} from 'react'
import {localDateKey} from '../activityRecords.js'
import {artsSnapshot} from '../arts/collection.js'
import {exhibits,flowering,retiredExhibits} from './catalog.js'
import {GARDENS,GARDEN_SPOTS,plantsUp,gateInBloom} from './plan.js'
import {recordExhibit,PLANTS,saveArts} from '../arts/collection.js'

export function FieldGuide({d,zone,open,jump,go,seated,time,season}){
 const upper=plantsUp.includes(zone),old=zone==='실내 온실'
 const [id]=Object.entries(GARDENS).find(([,r])=>r[0]===zone)||[]
 const links=upper?['grandGlass',d.vault?'seedVault':'vaultEntry']:old?['grandGlass']:['medusa','grandGlass','reptile','ancient','fossilRoom','skyPlants']
 return <>
  <h3>{zone}</h3>
  <p>{old?'북쪽 별문 양옆의 아치 너머로 대온실이 이어집니다.':upper?'서쪽 담쟁이에 달빛이 드는 밤과 봄날 아침, 종자실로 통하는 틈이 열립니다.':'서쪽에는 돌이 된 정원이, 동쪽에는 살아 있는 옛 숲이 있습니다. 연못 동편의 나선 계단은 공중 정원으로 이어집니다.'}</p>
  <div className="arts-options">
   <button className="primary" onClick={()=>open('field')}>내 관찰 기록</button>
   <button aria-pressed={d.musicBox&&!d.muted} onClick={()=>saveArts({musicBox:!d.musicBox||d.muted,muted:false})}>{d.musicBox&&!d.muted?'오르골 끄기':'오르골 켜기'}</button>
  </div>
  {!seated&&<><h3>온실 산책</h3><div className="arts-options">
   {links.filter(k=>id!==k).map(k=><button key={k} onClick={()=>jump(k)}>{k==='vaultEntry'?'서쪽 덩굴 앞':GARDENS[k][0]}</button>)}
   {['grandGlass','skyPlants'].includes(id)&&<button onClick={()=>{
    const [x,z,level]=GARDEN_SPOTS[upper?'glassSpiral':'skyPlants']
    go({x,z,level})
   }}>나선 계단 {upper?'내려가기':'오르기'}</button>}
   {upper&&!d.vault&&gateInBloom(time,season)&&<button onClick={()=>go({x:-8.5,z:-46.2,level:11.15})}>덩굴 틈으로 들어가기</button>}
   {!old&&<button onClick={()=>jump('conservatory')}>분수 앞으로</button>}
  </div></>}
 </>
}

function Note({id,d,climate}){
 const today=localDateKey()
 useEffect(()=>{
  const {observations}=artsSnapshot()
  if(observations[id]?.[today])return
  const row={date:today,at:new Date().toISOString(),climate,note:''}
  saveArts({observations:{...observations,[id]:{...observations[id],[today]:row}}})
 },[id,today,climate])
 const rows=Object.entries(d.observations[id]||{}).filter(([key,r])=>key!==today&&typeof r?.at==='string').map(([,r])=>r).sort((a,b)=>b.at.localeCompare(a.at))
 const [note,set]=useState(d.fieldNotes[id]||''),[stored,done]=useState(false)
 return <form className="herbarium-note" onSubmit={e=>{e.preventDefault();const {fieldNotes,observations}=artsSnapshot()
 const row={at:new Date().toISOString(),date:localDateKey(),note:note.trim(),climate}
 done(saveArts({fieldNotes:{...fieldNotes,[id]:row.note},observations:{...observations,[id]:{...observations[id],[crypto.randomUUID()]:row}}}))}}>
  <p>오늘 · {climate}</p>
  {rows[0]&&<p>지난 관찰 · {rows[0].date} · {rows[0].climate}<br/>{rows[0].note}</p>}
  {rows.length>1&&<details><summary>이전 관찰 {rows.length-1}건</summary>{rows.slice(1).map(r=><p key={r.at}>{r.date} · {r.climate}<br/>{r.note}</p>)}</details>}
  <label>나의 관찰 메모<textarea placeholder="오늘 눈에 띈 모습을 적어 두세요." rows={3} maxLength={1200} value={note} onChange={e=>{done(false);set(e.target.value)}}/></label>
  <button type="submit" disabled={stored}>{stored?'저장됨':'메모 저장'}</button>
 </form>
}
export function FieldBook({id,d,open,time,season,weather}){
 const item=exhibits[id]
 useEffect(()=>{if(item)recordExhibit(id)},[id,item])
 if(item)return <>
  <p className="arts-note">{item.kind} · {item.zone} · {item.when}</p>
  <p>{item.text}</p>
  {item.kind==='식물'&&<p>{flowering(item.key,{time,season,weather,near:true,music:d.musicBox&&!d.muted})?'지금 꽃과 잎이 펼쳐져 있습니다.':'지금은 잎을 오므린 채 쉬고 있습니다.'}</p>}
  {item.key==='chorus'&&<button onClick={()=>saveArts({musicBox:!d.musicBox||d.muted,muted:false})}>{d.musicBox&&!d.muted?'오르골 끄기':'오르골 켜기'}</button>}
  {d.fieldBook[id]&&<><p className="arts-note">처음 발견한 날 · {d.fieldBook[id]}</p><Note key={id} {...{id,d}} climate={[season,time,weather].map(k=>({spring:'봄',summer:'여름',autumn:'가을',winter:'겨울',morning:'아침',noon:'정오',day:'낮',afternoon:'오후',evening:'저녁',night:'밤',sunny:'맑음',cloudy:'흐림',rain:'비',snow:'눈',fog:'안개'}[k]||k)).join(' · ')+(item.kind==='식물'?(flowering(item.key,{time,season,weather,near:true,music:d.musicBox&&!d.muted})?' · 펼침':' · 휴식'):'')}/></>}
  <div className="arts-options"><button onClick={()=>open('field')}>내 관찰 기록</button></div>
 </>
 const pages=Object.entries(d.fieldBook).filter(([key])=>exhibits[key]).map(([key,date])=>({...exhibits[key],date}))
 const archive=Object.entries(d.fieldBook).filter(([key])=>Object.hasOwn(retiredExhibits,key))
 const old=Object.entries(d.plants)
 return <>
  {archive.length>0&&<details><summary>이전 온실의 관찰 기록</summary>
   {archive.map(([key,date])=><section key={key}>
    <h3>{retiredExhibits[key]} · {date}</h3>
    {Object.values(d.observations?.[key]||{}).filter(row=>typeof row?.note==='string'&&row.note).map(row=><p key={row.at}>{row.date} · {row.climate}<br/>{row.note}</p>)}
    {!Object.values(d.observations?.[key]||{}).some(r=>r?.note===d.fieldNotes?.[key])&&<p>{d.fieldNotes?.[key]}</p>}
   </section>)}
  </details>}
  {!pages.length&&!old.length&&!archive.length&&<p>온실을 걷다가 식물이나 생물, 오래된 표본 옆에 잠시 머물러 보세요. 처음 만난 날과 장소가 이곳에 남습니다.</p>}
  {['식물','생물','석상','화석','유물'].map(kind=>{
   const entries=pages.filter(p=>p.kind===kind)
   if(!entries.length&&!(kind==='식물'&&old.length))return null
   return <section key={kind}><h3>{kind}</h3><div className="arts-options">
    {entries.map(item=><button key={item.id} onClick={()=>open(item.id)}>{item.name}<small style={{display:'block'}}>{item.zone} · {item.date}</small></button>)}
   </div>
   {kind==='식물'&&old.map(([type,date])=><details key={type}><summary>{PLANTS[type].name} · {date}</summary><p>실내 온실 · {PLANTS[type].when||'사계절'}</p><p>{PLANTS[type].text}</p></details>)}
   </section>
  })}

 </>
}
