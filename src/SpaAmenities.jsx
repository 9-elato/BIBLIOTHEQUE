import React,{useEffect,useState,useSyncExternalStore} from 'react'
import {characterProfile} from './avatarCharacters.js'
import {holdDrink,subscribeDrink,drinkSnapshot} from './cafeDrink.js'
import {spaVisitSnapshot,subscribeSpaVisit,updateSpaVisit,spaOutfit,changeSpaOutfit} from './forestSpaState.js'
import {ROBES,LINENS,WRAPS,changeRobe,spaItems,SPA_MENU} from './spaRest.js'
import {SPA_ROOMS,GARDEN_BATHS,spaBathAt} from './forestSpaLayout.js'

function Colors({label,value,choices,choose}){
 return <div role="group" aria-label={label} className="spa-colors">
  {Object.entries(choices).map(([id,[name,color]])=><button key={id} aria-pressed={id===value} onClick={()=>choose(id)}>
   <i style={{background:color}}/>{name}
  </button>)}
 </div>
}
export function SpaLinen({character,station,act}){
 const visit=useSyncExternalStore(subscribeSpaVisit,spaVisitSnapshot)
 const kit=spaOutfit(character,visit),items=spaItems(character),locker=['locker','dressing'].includes(station)
 const change=patch=>changeSpaOutfit(character,patch)
 return <>
  {locker&&<>
   <p>{characterProfile(character).name} · {kit.robe?ROBES[kit.robe][0]+' 가운':'기본 착장'}</p>
   <div className="choice-row">
    <button aria-expanded={visit.locker} onClick={()=>updateSpaVisit({locker:!visit.locker})}>사물함 {visit.locker?'닫기':'열기'}</button>
    {station==='dressing'&&<button onClick={()=>act('mirror')}>거울 앞에 서기</button>}
   </div>
   {visit.locker&&<div className="spa-locker">{items.length?items.map(name=>{
    const put=kit.stored.includes(name)
    return <button key={name} disabled={Boolean(kit.robe)} onClick={()=>change({stored:put?kit.stored.filter(i=>i!==name):[...kit.stored,name]})}>
     {name} · {put?(kit.robe?'보관 중':'다시 착용'):'보관'}
    </button>
   }):<p>따로 맡길 소품이 없습니다.</p>}</div>}
  </>}
  {!['towels','deckLinen'].includes(station)&&<>
   <h3>가운</h3><p>색을 고르면 지금 입은 옷과 소품을 함께 맡깁니다.</p>
   <Colors label="가운 색" value={kit.robe} choices={ROBES} choose={robe=>{changeRobe(character,robe);updateSpaVisit({locker:locker})}}/>
   {kit.robe&&<button onClick={()=>changeRobe(character,null)}>맡긴 착장으로 돌아가기</button>}
  </>}
  <h3>수건</h3>
  <Colors label="수건 색" choices={LINENS} value={kit.linen} choose={linen=>change({linen,towel:kit.towel||'shoulder'})}/>
  <div className="choice-row">{['horns','neck','shoulder','hand'].map(id=>
   <button key={id} aria-pressed={kit.towel===id} onClick={()=>change({towel:id})}>{WRAPS[id]}</button>)}
   {kit.towel&&<button onClick={()=>change({towel:null})}>수건 반납</button>}
  </div>
 </>
}
export function SpaService({station}){
 const visit=useSyncExternalStore(subscribeSpaVisit,spaVisitSnapshot),drink=useSyncExternalStore(subscribeDrink,drinkSnapshot)
 const table=['table','deck','poolside','refreshment','snacks'].includes(station),onTable=visit.cups[station]
 const menu=['table','snacks'].includes(station)?SPA_MENU.refreshment:SPA_MENU[station]
 useEffect(()=>{
  if(station!=='fridge')return
  updateSpaVisit({fridge:true})
  return ()=>updateSpaVisit({fridge:false})
 },[station])
 function exchange(){
  const cups={...visit.cups}
  if(drink)cups[station]=drink
  else delete cups[station]
  updateSpaVisit({cups})
  holdDrink(onTable)
 }
 return <>
  {menu&&<><p>{station==='fridge'?'차갑게 보관한 음료를 골라 보세요.':station==='tea'?'찻잎과 따뜻한 코코아 향이 감돕니다.':'낮은 상에 다과를 차렸습니다.'}</p>
   <div className="choice-row">{menu.map(item=><button key={item.name} aria-pressed={drink?.name===item.name} onClick={()=>holdDrink(item)}>{item.name}</button>)}</div>
  </>}
  {(drink||onTable)&&<p role="status">{drink?'손에 든 '+drink.name:''}{drink&&onTable?' · ':''}{onTable?'상 위의 '+onTable.name:''}</p>}
  {table&&(drink||onTable)&&<button onClick={exchange}>{drink?(onTable?'상 위의 간식과 바꾸기':'테이블에 내려놓기'):'다시 들기'}</button>}
  {drink&&<button onClick={()=>holdDrink(null)}>{drink.vessel==='egg'?'계란 먹기':'음료 반납'}</button>}
  {drink&&<p>앉으면 곁에 내려놓고 일어나면 다시 듭니다.</p>}
 </>
}
export function WaterChoices({station,act}){
 const theme=GARDEN_BATHS.find(b=>b.id===station)
 if(!spaBathAt(station))return null
 return <>
  <p>방향키나 화면 이동 버튼으로 탕 안을 걸어 보세요. 멈추면 그 자리에 다시 앉습니다.</p>
  <p>{theme?.note||(station==='pool'?'계단을 따라 물에 들어가 긴 수조를 천천히 오갑니다.':'물가의 돌에 기대어 창 너머 숲을 바라보세요.')}</p>
  <div className="choice-row">
   <button onClick={()=>act('soak')}>앉아서 반신욕하기</button>
   {station==='pool'&&<>
    <button onClick={()=>act('swim')}>천천히 수영하기</button>
    <button onClick={()=>act('walk')}>물속에서 걷기</button>
    <button onClick={()=>act('float')}>물에 뜨기</button>
   </>}
   <button onClick={()=>act('edge')}>가장자리에 앉기</button>
  </div>
 </>
}

export function SpaTimer(){
 const {hourglass}=useSyncExternalStore(subscribeSpaVisit,spaVisitSnapshot),[now,setNow]=useState(Date.now)
 useEffect(()=>{const tick=setInterval(()=>setNow(Date.now()),500);return ()=>clearInterval(tick)},[])
 const remaining=Math.max(0,Math.ceil((hourglass-now)/1000))
 return <><p>편백 향이 감도는 건식 사우나입니다. 벽의 온도계는 {SPA_ROOMS.find(r=>r.id==='dry').temperature}°C를 가리킵니다.</p>
  <button onClick={()=>{const start=Date.now();setNow(start);updateSpaVisit({hourglass:start+180000})}}>3분 모래시계 뒤집기</button>
  <p role="timer">{remaining?Math.floor(remaining/60)+'분 '+remaining%60+'초 남음':hourglass?'모래가 모두 떨어졌습니다.':''}</p></>
}
export function MistPane(){
 const [point,setPoint]=useState(null)
 const wipe=(x,y)=>{setPoint([x,y]);updateSpaVisit({glassWiped:Date.now()})}
 return <><p>유리 위를 손가락으로 문지르면 수증기가 걷힙니다.</p>
  <button className="spa-pane" aria-label="유리창 닦기" onClick={()=>wipe(50,50)} onPointerMove={e=>{
   if(!e.buttons)return
   const rect=e.currentTarget.getBoundingClientRect()
   wipe(100*(e.clientX-rect.left)/rect.width,100*(e.clientY-rect.top)/rect.height)
  }} style={{'--clear-at':point?point[0]+'% '+point[1]+'%':'-100% -100%'}}/>
 </>
}
