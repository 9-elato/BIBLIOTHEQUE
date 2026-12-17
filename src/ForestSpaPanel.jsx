import {SheetHandle} from './mobile/SheetHandle.jsx'
import React,{useEffect,useRef,useState,useSyncExternalStore} from 'react'
import PanelMover from './PanelMover.jsx'
import SeasonSettings from './SeasonSettings.jsx'
import {TIME_CHOICES} from './natureMood.js'
import {recordStorage} from './recordStorage.js'
import {drinkSnapshot,holdDrink,subscribeDrink} from './cafeDrink.js'
import {SPA_MUSIC,spaSnapshot,subscribeSpa,updateSpa,spaVisitSnapshot,subscribeSpaVisit,updateSpaVisit} from './forestSpaState.js'
import {SPA_STATIONS} from './forestSpaLayout.js'
import {seasonProfile} from './seasonPalette.js'
import './forestSpa.css'

export function SpaLandscapeArt({season='spring'}){
 const p=seasonProfile(season),winter=season==='winter'
 return <svg viewBox="0 0 640 360" role="img" aria-label={p.name+' 숲 풍경'}><rect width="640" height="360" fill={winter?'#d8e4ec':'#d4e1d3'}/><path d="M0 190Q100 40 215 170Q310 30 430 150Q550 20 640 160V360H0Z" fill="#9eada9"/><path d="M0 235Q120 140 240 210Q450 80 640 210V360H0Z" fill="#748e7b"/><path d="M0 280Q230 230 640 260V360H0Z" fill={p.grass}/>{[35,125,230,385,490,590].map((x,i)=><g key={x} transform={`translate(${x},${250+i%2*40})`}><path d="M0 25V-135M0-72L-28-104M0-95L28-120" stroke={i%2?'#d5d0bd':'#685a44'} strokeWidth="8"/>{(!winter||i%3===0)&&<path d="M-50-85Q-65-150-18-155Q15-210 48-145Q80-90 22-78Z" fill={i%3===0?'#426452':p.leaf}/>}</g>)}{season==='spring'&&[50,130,410,530].map(x=><g key={x}>{[0,1,2].map(i=><circle key={i} cx={x+i*12} cy={295+Math.sin(x+i)*15} r="5" fill="#edbdd0"/>)}</g>)}<path d="M250 360Q340 310 310 280" fill="none" stroke={winter?'#f8f7ed':'#cdbf9f'} strokeWidth="26"/></svg>
}
export default function ForestSpaPanel({station='settings',season,weather,time,onSeason,onWeather,onTime,onClose,books=[],onRead}){
 const settings=useSyncExternalStore(subscribeSpa,spaSnapshot),visit=useSyncExternalStore(subscribeSpaVisit,spaVisitSnapshot),drink=useSyncExternalStore(subscribeDrink,drinkSnapshot)
 const [message,setMessage]=useState(''),[art,setArt]=useState(season),close=useRef()
 useEffect(()=>{const previous=document.activeElement;close.current?.focus();return()=>previous?.focus()},[])
 const change=patch=>{try{updateSpa(patch,recordStorage);setMessage('설정을 저장했습니다.')}catch{setMessage('설정을 저장하지 못했습니다. 다시 시도해주세요.')}}
 const act=action=>{window.dispatchEvent(new CustomEvent('forest-spa-action',{detail:action}));onClose()}
 const cup=()=>{const cups={...visit.cups};if(drink){cups[station]=drink;holdDrink(null);setMessage('테이블 위에 잔을 내려놓았습니다.')}else if(cups[station]){holdDrink(cups[station]);delete cups[station];setMessage('잔을 다시 들었습니다.')}updateSpaVisit({cups})}
 const keys=e=>{if(e.key==='Escape'){e.stopPropagation();onClose()}if(e.key==='Tab'){const items=[...e.currentTarget.querySelectorAll('button,input,select,a[href]')].filter(n=>!n.disabled&&n.getClientRects().length);const i=items.indexOf(document.activeElement);e.preventDefault();items[(i+(e.shiftKey?-1:1)+items.length)%items.length]?.focus()}}
 return <div className="quiet-backdrop"><section className="quiet-dialog spa-dialog" role="dialog" aria-modal="true" aria-label="숲 온천" onKeyDown={keys}><SheetHandle/><button ref={close} className="quiet-close" onClick={onClose}>닫기 ×</button><PanelMover name="숲 온천 창"/><p className="eyebrow">FOREST SPA LIBRARY</p><h2>{SPA_STATIONS.find(s=>s.id===station)?.name||'프라이빗 숲 온천'}</h2>
 {['tea','refreshment'].includes(station)&&<><p>따뜻한 차를 들고 라운지와 데크로 이동할 수 있습니다.</p><div className="choice-row">{[['커피','#684530'],['홍차','#a86932'],['레몬밤 허브차','#b6af6b'],['생수','#c8e1e0']].map(([name,color])=><button key={name} onClick={()=>{holdDrink({name,color,temperature:name==='생수'?'iced':'hot',vessel:name==='생수'?'glass':'mug'});setMessage(name+' 잔을 들었습니다.')}}>{name}</button>)}</div>{drink&&<p role="status">들고 있는 음료: {drink.name}</p>}</>}
 {['table','deck','refreshment'].includes(station)&&<><p>잔과 책을 곁에 두고 쉬어가세요.</p><button disabled={!drink&&!visit.cups[station]} onClick={cup}>{drink?'테이블에 음료 내려놓기':'테이블의 잔 다시 들기'}</button></>}
 {['dressing','locker'].includes(station)&&<><p>라운지에서 온천으로 이어지는 작은 준비 공간입니다.</p><div className="choice-row"><button aria-pressed={visit.locker} onClick={()=>updateSpaVisit({locker:!visit.locker})}>사물함 {visit.locker?'닫기':'열기'}</button><button aria-pressed={visit.towel} onClick={()=>updateSpaVisit({towel:!visit.towel})}>{visit.towel?'수건 반납':'수건 챙기기'}</button><button aria-pressed={visit.robe} onClick={()=>updateSpaVisit({robe:!visit.robe})}>{visit.robe?'가운 벗기':'가운 착용'}</button><button onClick={()=>act('mirror')}>거울 앞에 서기</button></div><p role="status">{visit.locker?'사물함이 열려 있습니다. ':''}{visit.robe?'가운을 입었습니다. ':''}{visit.towel?'수건 한 장을 챙겼습니다.':''}</p></>}
 {['pool','onsen'].includes(station)&&<><p>{station==='pool'?'가장자리에서 천천히 들어갑니다. 수영과 물속 걷기는 수영장 안의 왕복 동선을 따라 진행됩니다.':'가장자리에 앉아 숲을 바라보거나, 따뜻한 물에 천천히 들어가 쉴 수 있습니다.'}</p><div className="choice-row"><button onClick={()=>act('soak')}>물속에서 쉬기</button>{station==='pool'&&<><button onClick={()=>act('swim')}>천천히 수영하기</button><button onClick={()=>act('walk')}>물속에서 걷기</button></>}<button onClick={()=>act('edge')}>가장자리에 앉기</button></div></>}
 {['books','deck','table'].includes(station)&&<div className="spa-books"><h3>문학과 여행 서가</h3>{books.length?books.slice(0,24).map(b=><button key={b.id} onClick={()=>onRead?.(b.id)}>{b.title}<small>{b.author}</small></button>):<p>도서관에 책을 등록하면 이곳에서도 읽을 수 있습니다.</p>}</div>}
 {station==='art'&&<><SpaLandscapeArt season={art}/><div className="choice-row">{[['spring','봄'],['summer','여름'],['autumn','가을'],['winter','겨울']].map(([id,label])=><button key={id} aria-pressed={art===id} onClick={()=>setArt(id)}>{label}</button>)}</div></>}
 <details open={station==='settings'||station==='fire'}><summary>시설과 분위기 설정</summary><button aria-pressed={settings.fire} onClick={()=>change({fire:!settings.fire})}>벽난로 {settings.fire?'끄기':'켜기'}</button><label>라운지 음악<select value={settings.music} onChange={e=>change({music:e.target.value})}>{SPA_MUSIC.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label><label>스파 소리<input type="range" min="0" max="1" step=".05" value={settings.volume} onChange={e=>change({volume:+e.target.value})}/></label>
 <details><summary>공간별 조명·물·환경 효과</summary><label>전체 시설 조명<input type="range" min="0" max="1" step=".05" value={Object.values(settings.lights).reduce((a,b)=>a+b,0)/5} onChange={e=>change({lights:Object.fromEntries(Object.keys(settings.lights).map(id=>[id,+e.target.value]))})}/></label>{Object.entries({lounge:'라운지',onsen:'숲 온천',thermal:'사우나·찜질방',pool:'수영장',deck:'숲 데크'}).map(([id,label])=><label key={id}>{label} 조명<input type="range" min="0" max="1" step=".05" value={settings.lights[id]} onChange={e=>change({lights:{[id]:+e.target.value}})}/></label>)}{[['steam','수증기'],['ripples','물결'],['effects','비·눈·꽃잎·낙엽']].map(([id,label])=><label key={id}>{label}<input type="range" min="0" max="1" step=".05" value={settings[id]} onChange={e=>change({[id]:+e.target.value})}/></label>)}<button aria-pressed={settings.underwater} onClick={()=>change({underwater:!settings.underwater})}>수중 조명 {settings.underwater?'끄기':'켜기'}</button></details>
 <SeasonSettings season={season} weather={weather} onSeason={onSeason} onWeather={onWeather}/><h3>시간</h3><div className="choice-row">{TIME_CHOICES.map(([id,label])=><button key={id} aria-pressed={time===id} onClick={()=>onTime(id)}>{label}</button>)}</div></details><p role="status">{message}</p><p className="help-text">라운지 → 탈의 공간 → 온천·사우나 → 수영장 → 숲 데크. 어느 공간이든 자유롭게 오갈 수 있습니다.</p></section></div>
}
export function SpaRestControls({status}){
 const drink=useSyncExternalStore(subscribeDrink,drinkSnapshot)
 const water=/온천 수영장|숲 전망 온천/.test(status),thermal=/사우나 벤치|찜질방 방석|선베드/.test(status)
 const sip=Boolean(drink)&&/지하|온천|사우나|찜질방|숲 데크|숲 산책길|라운지/.test(status)&&!water&&!/누워|앉는 중|일어나는 중/.test(status)
 if(!water&&!thermal&&!sip)return null
 const emit=detail=>window.dispatchEvent(new CustomEvent('forest-spa-action',{detail}))
 return <div className="choice-row">{sip&&<button onClick={()=>emit('sip')}>음료 한 모금 마시기</button>}{thermal&&<button onClick={()=>emit('posture')}>앉기 / 눕기 · R</button>}{water&&<button onClick={()=>emit('rest')}>물속 동작 멈추고 쉬기</button>}</div>
}
