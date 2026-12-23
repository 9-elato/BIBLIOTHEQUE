import React,{useState,useEffect,useRef} from 'react'
import {SheetHandle} from '../mobile/SheetHandle.jsx'
import PanelMover from '../PanelMover.jsx'
import {filmZone,byFilm,period,streetZone,openAt} from './places.js'
import {actions,saveMemory} from './records.js'
import {useFilm} from './useFilm.js'
import {FilmMix,TicketBook} from './Tickets.jsx'
export {TicketNotice} from './Tickets.jsx'

export function RideOffer({ride,action}){
 const [index,setIndex]=useState(null)
 useEffect(()=>{
  let timer
  const cue=e=>{
   if(!/^vane[0-2]$/.test(e.detail))return
   setIndex(Number(e.detail.slice(-1)))
   clearTimeout(timer)
   timer=setTimeout(()=>setIndex(null),15000)
  }
  window.addEventListener('film-cue',cue)
  return()=>{window.removeEventListener('film-cue',cue);clearTimeout(timer)}
 },[])
 if(index===null||action!=='film')return null
 return <button className="worm-invite" onClick={()=>{setIndex(null);ride(index)}}>모래벌레 타기</button>
}
export function FilmTrigger({zone,open}){
 const id=filmZone(zone)?.id
 if(id==='bonbon'||!id&&!streetZone(zone))return null
 return <button type="button" className="factory-guide-trigger" onClick={()=>open('film:'+(id||'street')+':guide')}>{id?'장소 안내':'영화 골목'}</button>
}
const guides={
 street:'붉은 등롱의 온천과 분홍빛 호텔 사이에 초콜릿 공장이 있어요. 호텔 너머 갈림길에서 푸른 불꽃이나 모래 자국을 따라가 보세요.',
 akari:'오른편 탕지기에게 약재를 받아 가운데 돌계단으로 들어가 보세요. 왼쪽 나무 계단 위에는 탕 전체가 내려다보이는 찻자리가 있어요.',
 mendls:'가운데 파티시에에게 디저트를 고른 다음 입구 쪽 오른편 포장대에서 리본을 묶어 보세요. 양쪽 계단을 오르면 회랑이에요. 입구 쪽으로 돌아오면 3층 계단이 이어져요.',
 vesper:'비석 사이에 잠든 세 불씨를 깨워 보세요. 마지막에는 안쪽 납골당에 매달린 종을 울릴 수 있어요.',
 sirocco:'황동 고리가 달린 덤퍼가 능선을 따라 세 곳에 있어요. 피스톤이 모래를 두드리면 모래벌레가 그 진동을 따라옵니다. 모래벌레에 올라 방향키나 WASD로 조종하세요. 위아래로 속도를 조절하고 좌우로 방향을 틀 수 있어요.'
}
const voices={
 bride:['유령신부 에밀리','꽃 세 송이를 밤길에 두고 왔어요. 비석 세 곳에 불빛이 돌아오면, 언덕 끝 종을 한 번 울려 주시겠어요?'],
 keeper:['잭 스켈링턴','왼쪽 길부터 파란 불빛을 따라가세요. 세 불씨가 깨어나면 제 등불도 종소리를 따라 금빛으로 바뀐답니다.','밤 안개 속에서도 불씨가 길을 밝혀요. 세 곳을 밝힌 뒤 납골당의 종을 울려 보세요.'],
 temper:['윌리 웡카 · 공장 주인','어서 오세요. 분수 뒤로 세 다리가 보이세요? 가운데 다리 오른편 선착장에서 배를 타면 폭포와 커다란 물레를 가까이서 볼 수 있어요. 봉봉 한 알 드릴까요?','어서 오세요. 기계는 천천히 돌고 있어요. 오른쪽 제조실에서 사탕을 만들고 다리를 건너 포장해 보세요.'],
 herbs:['린 · 탕지기','오늘 물에는 어떤 향을 띄울까요? 나무통에서 풀면 물빛도 달라진답니다.','새 물을 받는 중이에요. 먼저 향을 골라 두실래요?'],
 bather:['여행객 소라','가만히 귀를 대면 물이 세 번 쉬었다가 떨어져요. 저 위 난간에서 마시는 차도 좋아요.','탕이 데워지는 소리가 들리네요.'],
 tea:['2층 찻자리','김이 걷히면 등롱이 물 위에 하나 더 떠오릅니다.','보온병에 남은 차로 몸을 데워 보세요.'],
 tasting:['엘리즈 · 파티시에','슈를 한 층씩 쌓고 마지막에 글라사주를 흘려요. 어느 맛을 상자에 담을까요?','오븐은 껐어요. 식힘망에 남긴 디저트에서 하나를 골라 보세요.'],
 wrap:['포장대','선택한 디저트를 접어 둔 분홍 상자에 담습니다.','마감 뒤에는 직접 매듭을 묶어 보세요.']
}
export function useDialog(close){
 const panel=useRef(),back=useRef(close)
 back.current=close
 useEffect(()=>{
  const prev=document.activeElement
  panel.current.querySelector('button').focus()
  const handle=e=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();back.current()}
   if(e.key!=='Tab')return
   const all=[...panel.current.querySelectorAll('input,button:not(:disabled),summary')].filter(el=>el.getClientRects().length)
   if(e.shiftKey&&document.activeElement===all[0]){e.preventDefault();all.at(-1)?.focus()}
   if(!e.shiftKey&&document.activeElement===all.at(-1)){e.preventDefault();all[0]?.focus()}
  }
  window.addEventListener('keydown',handle)
  return()=>{window.removeEventListener('keydown',handle);if(prev?.isConnected)prev.focus()}
 },[])
 return panel
}
export default function FilmPanel({station,time,open,close,ride}){
 const [id,key]=station.split(':'),f=byFilm[id],active=openAt(id,time)
 const panel=useDialog(close),data=useFilm(),m=data.memories
 const [message,say]=useState(''),[error,warn]=useState('')
 function act(action,val=true){
  try{
   const next=saveMemory(action,val).memories
   window.dispatchEvent(new CustomEvent('film-cue',{detail:action}))
   if(action.startsWith('vane')){close();return}
   warn('')
   const response={sample:val+' 한 조각을 맛봤어요.',herbs:val+' 향이 탕으로 퍼집니다.',bather:'물소리를 들으며 잠시 쉬었습니다.',tea:val+' 한 잔을 마셨어요.',pastry:val+' 선택 · 입구 오른쪽 포장대로 가세요.',ribbon:next.pastry+' 상자에 '+val+' 리본을 묶었어요.',chime:'푸른 종소리가 안개를 밀어냅니다.'}
   say(response[action]||(action.startsWith('wick')?'작은 불꽃이 비석 위에서 피어납니다.':'모래 아래에서 낮은 울림이 돌아옵니다.'))
  }catch(e){warn(e.message)}
 }
 const choice=({temper:'sample',herbs:'herbs',tea:'tea',tasting:'pastry',wrap:'ribbon'})[key]
 const voice=voices[key],guide=key==='guide',wicks=[0,1,2].filter(i=>m['wick'+i]).length,vanes=[0,1,2].filter(i=>m['vane'+i]).length
 const title=voice?.[0]||(guide?f?.name||'작은 골목':key==='chime'?'납골당의 종':id==='vesper'?'비석에 새긴 음표':'덤퍼 · 모래 진동기')
 return <div className="experience-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}>
  <section ref={panel} className="experience-dialog film-panel" role="dialog" aria-modal="true" aria-labelledby="park-title">
   <SheetHandle/><button className="experience-close" onClick={close} aria-label="장소 안내 닫기">닫기 ×</button><PanelMover name="영화 골목"/>
   <p className="eyebrow">{key==='keeper'?'〈크리스마스의 악몽〉':f?'〈'+f.film+'〉':'PROMENADE DU CINÉMA'}</p>
   <h2 id="park-title">{title}</h2>
   {f?.hours&&<small>{active?'영업 중':'조용한 자유 관람'}　·　영업 {f.hours.map(h=>period[h]).join(' / ')}</small>}
   {guide?<p>{guides[id]}</p>:voice&&<p>{m.chime&&key==='bride'?'종소리가 돌아오니 시들었던 꽃들이 다시 피었어요. 잭의 금빛 등불을 따라가면 골목으로 돌아갈 수 있어요.':
    m.chime&&key==='keeper'?'들었어요? 저 종소리에 맞춰 묘지 전체가 춤을 추더군요. 이 금빛 등불 뒤로 난 길이 골목으로 이어져요.':voice[active?1:2]??voice[1]}</p>}
   {id==='akari'&&m.herbs&&<p>오늘의 탕　{m.herbs}</p>}
   {id==='mendls'&&<p>{m.pastry?m.pastry+(m.ribbon?' · '+m.ribbon+' 리본':''):'먼저 중앙 진열대에서 디저트를 골라 주세요.'}</p>}
   {choice&&<div className="film-choices">{actions[choice].map(v=><button key={v} disabled={choice==='ribbon'&&!m.pastry} aria-pressed={m[choice]===v} onClick={()=>act(choice,v)}>{v}</button>)}</div>}
   {key==='temper'&&<button onClick={()=>open('candy-factory-welcome')}>공장 안내와 수집 기록</button>}
   {key==='bather'&&<button onClick={()=>act('bather')}>함께 물소리 듣기</button>}
   {id==='vesper'&&<><p>밝힌 불씨　{wicks} / 3　{m.chime?'종이 울린 밤':wicks===3?'안쪽 납골당에서 종을 울려 보세요.':'길 양옆의 파란 유리등을 찾아보세요.'}</p>
    {(key==='chime'||key.startsWith('wick'))&&<button disabled={key==='chime'?wicks!==3:!!m[key]} onClick={()=>act(key)}>{key==='chime'?'종 울리기':m[key]?'불씨를 살린 비석':'손으로 불씨 감싸기'}</button>}</>}
   {id==='sirocco'&&<><p>작동한 덤퍼　{vanes} / 3　{vanes===3?'세 곳의 진동에 더 큰 모래벌레가 반응합니다.':'진동이 번지면 눈앞의 모래언덕을 지켜보세요.'}</p>
    {!guide&&m[key]&&<button onClick={()=>ride(Number(key.slice(-1)))}>모래벌레 타기</button>}
    {!guide&&<button onClick={()=>act(key)}>{m[key]?'모래벌레 다시 부르기':'덤퍼 작동하기'}</button>}</>}
   <div role="status">{message}</div>{(error||data.error)&&<p role="alert">{error||data.error}</p>}
   {guide&&<><FilmMix place={id}/><TicketBook expanded={id==='street'}/></>}
   <button className="accent" onClick={close}>산책 계속하기</button>
  </section>
 </div>
}
