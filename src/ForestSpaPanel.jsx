import {SheetHandle} from './mobile/SheetHandle.jsx'
import React,{useEffect,useRef,useState,useSyncExternalStore} from 'react'
import PanelMover from './PanelMover.jsx'
import SeasonSettings from './SeasonSettings.jsx'
import {TIME_CHOICES} from './natureMood.js'
import {recordStorage} from './recordStorage.js'
import {SpaLinen,SpaService,WaterChoices,SpaTimer,MistPane} from './SpaAmenities.jsx'
import {isSpaSeat,isThermalSeat} from './spaRest.js'
import {drinkSnapshot,subscribeDrink} from './cafeDrink.js'
import {SPA_MUSIC,SPA_SOUNDS,spaFire,changeSpaOutfit,spaOutfit,spaSnapshot,subscribeSpa,updateSpa,spaVisitSnapshot,subscribeSpaVisit,updateSpaVisit} from './forestSpaState.js'
import {SPA_STATIONS,GARDEN_BATHS,SPA_ROOMS,spaBathAt} from './forestSpaLayout.js'
import {seasonProfile,resolvedSeason} from './seasonPalette.js'
import './forestSpa.css'

export function SpaLandscapeArt({season='spring'}){
 const p=seasonProfile(season),winter=season==='winter'
 return <svg viewBox="0 0 640 360" role="img" aria-label={p.name+' 숲 풍경'}><rect width="640" height="360" fill={winter?'#d8e4ec':'#d4e1d3'}/><path d="M0 190Q100 40 215 170Q310 30 430 150Q550 20 640 160V360H0Z" fill="#9eada9"/><path d="M0 235Q120 140 240 210Q450 80 640 210V360H0Z" fill="#748e7b"/><path d="M0 280Q230 230 640 260V360H0Z" fill={p.grass}/>{[35,125,230,385,490,590].map((x,i)=><g key={x} transform={`translate(${x},${250+i%2*40})`}><path d="M0 25V-135M0-72L-28-104M0-95L28-120" stroke={i%2?'#d5d0bd':'#685a44'} strokeWidth="8"/>{(!winter||i%3===0)&&<path d="M-50-85Q-65-150-18-155Q15-210 48-145Q80-90 22-78Z" fill={i%3===0?'#426452':p.leaf}/>}</g>)}{season==='spring'&&[50,130,410,530].map(x=><g key={x}>{[0,1,2].map(i=><circle key={i} cx={x+i*12} cy={295+Math.sin(x+i)*15} r="5" fill="#edbdd0"/>)}</g>)}<path d="M250 360Q340 310 310 280" fill="none" stroke={winter?'#f8f7ed':'#cdbf9f'} strokeWidth="26"/></svg>
}
export default function ForestSpaPanel({station='settings',enter,character='ghost',season,weather,time,onSeason,onWeather,onTime,onClose,books=[],onRead}){
 const settings=useSyncExternalStore(subscribeSpa,spaSnapshot)
 const [message,setMessage]=useState(''),[art,setArt]=useState(season),close=useRef()
 useEffect(()=>{const previous=document.activeElement;close.current?.focus();return()=>previous?.focus()},[])
 const change=patch=>{try{updateSpa(patch,recordStorage);setMessage('설정을 저장했습니다.')}catch{setMessage('설정을 저장하지 못했습니다. 다시 시도해주세요.')}}
 const act=action=>{window.dispatchEvent(new CustomEvent('forest-spa-action',{detail:action}));onClose()}
 const fire=spaFire(resolvedSeason(season),settings)
 const brief=spaBathAt(station)||['hourglass','glass'].includes(station)
 const keys=e=>{if(e.key==='Escape'){e.stopPropagation();onClose()}if(e.key==='Tab'){const items=[...e.currentTarget.querySelectorAll('button,input,select,a[href]')].filter(n=>!n.disabled&&n.getClientRects().length);const i=items.indexOf(document.activeElement);e.preventDefault();items[(i+(e.shiftKey?-1:1)+items.length)%items.length]?.focus()}}
 return <div className="quiet-backdrop"><section className="quiet-dialog spa-dialog" role="dialog" aria-modal="true" aria-label="숲 온천" onKeyDown={keys}><SheetHandle initial={brief ? .47 : .82}/><button ref={close} className="quiet-close" onClick={onClose}>닫기 ×</button><PanelMover name="숲 온천 창"/><p className="eyebrow">THE HIDDEN FOREST SPA</p><h2>{SPA_STATIONS.find(s=>s.id===station)?.name||'프라이빗 숲 온천'}</h2>
 {['tea','refreshment','fridge','table','deck','poolside','snacks'].includes(station)&&<SpaService station={station}/>}
 {['locker','dressing'].includes(station)&&<div className="spa-books"><h3>두 번째 옷장의 뒷문</h3>
 <p>외투 자락 사이로 찬 공기와 눈송이가 밀려옵니다.</p>
 <button onClick={()=>{updateSpaVisit({locker:true});enter('snowWardrobe','snowwood')}}>옷장 너머의 설원으로</button></div>}
 {['dressing','locker','linen','towels','deckLinen'].includes(station)&&<SpaLinen station={station} act={act} character={character}/>}
 {station==='books'&&<div className="spa-books"><h3>책 속으로 걷기</h3>
 <button onClick={()=>enter('literaryShelf','cuba')}>노인과 바다<small>헤밍웨이 · 쿠바 어촌</small></button>
 <button onClick={()=>enter('literaryShelf','paris')}>레 미제라블<small>빅토르 위고 · 파리의 거리</small></button></div>}
 <WaterChoices station={station} act={act}/>
 {station==='hourglass'&&<SpaTimer/>}
 {station==='glass'&&<MistPane/>}
 {['settings','refreshment'].includes(station)&&<p>설정 온도 · {SPA_ROOMS.map(room=>room.name+' '+room.temperature+'°C').join(' · ')}</p>}
 {station==='settings'&&<details><summary>데크 너머 노천탕 다섯 곳</summary><p>데크 남쪽 난간 사이로 나가세요. 지도를 확대하면 원하는 탕으로 바로 갈 수 있습니다.</p>{GARDEN_BATHS.map(b=><p key={b.id}><b>{b.name}</b> · {b.note}</p>)}</details>}
 {['books','deck','table'].includes(station)&&<div className="spa-books"><h3>문학과 여행 서가</h3>{books.length?books.slice(0,24).map(b=><button key={b.id} onClick={()=>onRead?.(b.id)}>{b.title}<small>{b.author}</small></button>):<p>도서관에 책을 등록하면 이곳에서도 읽을 수 있습니다.</p>}</div>}
 {station==='art'&&<><SpaLandscapeArt season={art}/><div className="choice-row">{[['spring','봄'],['summer','여름'],['autumn','가을'],['winter','겨울']].map(([id,label])=><button key={id} aria-pressed={art===id} onClick={()=>setArt(id)}>{label}</button>)}</div></>}
 <details open={station==='settings'||station==='fire'}><summary>시설과 분위기 설정</summary><div className="choice-row"><button aria-pressed={fire} onClick={()=>change({fire:!fire})}>벽난로 {fire?'끄기':'켜기'}</button><button aria-pressed={settings.fire===null} onClick={()=>change({fire:null})}>계절에 맞추기</button></div><label>라운지 음악<select value={settings.music} onChange={e=>change({music:e.target.value})}>{SPA_MUSIC.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label><label>스파 소리<input type="range" min="0" max="1" step=".05" value={settings.volume} onChange={e=>change({volume:+e.target.value})}/></label>
 <details><summary>공간별 소리</summary>{Object.entries(SPA_SOUNDS).map(([key,label])=><label key={key}>{label}<input type="range" min="0" max="1" step=".05" value={settings.sounds[key]} onChange={e=>change({sounds:{[key]:+e.target.value}})}/></label>)}</details>
 <div className="choice-row">
  <button type="button" aria-pressed={settings.lightEffects} onClick={()=>change({lightEffects:!settings.lightEffects})}>가벼운 효과</button>
  <button type="button" aria-pressed={settings.quietRest} onClick={()=>change({quietRest:!settings.quietRest})}>휴식 중 자동 숨김</button>
 </div>
 <p className="help-text">가벼운 효과는 수증기와 물결, 날씨 표현을 줄입니다. 휴식 중 자동 숨김을 켜면 모바일에서 8초 후 버튼이 사라집니다. 화면을 한 번 누르면 다시 보입니다.</p>
 <details><summary>공간별 조명·물·환경 효과</summary><label>전체 시설 조명<input type="range" min="0" max="1" step=".05" value={Object.values(settings.lights).reduce((a,b)=>a+b,0)/5} onChange={e=>change({lights:Object.fromEntries(Object.keys(settings.lights).map(id=>[id,+e.target.value]))})}/></label>{Object.entries({lounge:'라운지',onsen:'숲 온천',thermal:'사우나·찜질방',pool:'수영장',deck:'숲 데크'}).map(([id,label])=><label key={id}>{label} 조명<input type="range" min="0" max="1" step=".05" value={settings.lights[id]} onChange={e=>change({lights:{[id]:+e.target.value}})}/></label>)}{[['steam','수증기·김 서림'],['ripples','물결'],['effects','날씨·꽃잎·물방울·발자국']].map(([id,label])=><label key={id}>{label}<input type="range" min="0" max="1" step=".05" value={settings[id]} onChange={e=>change({[id]:+e.target.value})}/></label>)}<button aria-pressed={settings.underwater} onClick={()=>change({underwater:!settings.underwater})}>수중 조명 {settings.underwater?'끄기':'켜기'}</button></details>
 <SeasonSettings season={season} weather={weather} onSeason={onSeason} onWeather={onWeather}/><h3>시간</h3><div className="choice-row">{TIME_CHOICES.map(([id,label])=><button key={id} aria-pressed={time===id} onClick={()=>onTime(id)}>{label}</button>)}</div></details><p role="status">{message}</p><p className="help-text">라운지 · 탈의실 · 온천과 사우나 · 수영장 · 숲 데크 · 노천탕</p></section></div>
}
export function SpaRestControls({status,seat,character}){
 const visit=useSyncExternalStore(subscribeSpaVisit,spaVisitSnapshot),drink=useSyncExternalStore(subscribeDrink,drinkSnapshot)
 if(!isSpaSeat(seat)||!visit.rest||/중$/.test(status)&&/앉는|일어나는|나오는|담그는|낮추는|내려놓는/.test(status))return null
 const emit=detail=>window.dispatchEvent(new CustomEvent('forest-spa-action',{detail}))
 if(seat.bathing)return /수영 중|걷는 중|떠 있는 중/.test(status)?<button onClick={()=>emit('rest')}>물속에서 쉬기</button>:null
 const lying=visit.posture==='lying',kit=spaOutfit(character,visit)
 return <div className="choice-row spa-rest">
  {['sitting','reclined',...(seat.canLie?['lying']:[])].filter(id=>id!==visit.posture).map(id=>
   <button key={id} disabled={!visit.rest.parked} onClick={()=>emit(id)}>{{sitting:'바로 앉기',reclined:'기대기',lying:'눕기'}[id]}</button>)}
  {lying&&<button aria-pressed={visit.pack} onClick={()=>updateSpaVisit({pack:!visit.pack})}>{visit.pack?'오이 팩 떼기':'오이 팩'}</button>}
  {!lying&&drink&&drink.vessel!=='egg'&&<button disabled={!visit.rest.parked} onClick={()=>emit('sip')}>한 모금</button>}
  {isThermalSeat(seat.id)&&<select aria-label="휴식 수건" value={kit.towel==='hand'?'lap':kit.towel||'lap'} onChange={e=>changeSpaOutfit(character,{towel:e.target.value})}>
   <option value="lap">무릎 수건</option><option value="horns">양머리</option><option value="neck">목에 두르기</option><option value="shoulder">어깨 수건</option>
   <option value="shelf">수건 내려놓기</option>
  </select>}
  {kit.towel&&!isThermalSeat(seat.id)&&<button onClick={()=>changeSpaOutfit(character,{towel:kit.towel==='shelf'?'lap':'shelf'})}>{kit.towel==='shelf'?'무릎 수건':'수건 내려놓기'}</button>}

 </div>
}
