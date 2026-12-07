import React,{useState,useRef,useEffect} from 'react'
import FloorPlan,{MiniGameSymbol} from './FloorPlan.jsx'
import {floors} from './worldMapLayout.js'
import {ALLEY_SHOPS} from './villageLayout.js'
import PanelMover from './PanelMover.jsx'
export {floors} from './worldMapLayout.js'

const floorNames=['1층','2층','3층','지하','골목']
const upperZones=['2층 갤러리','북바','다락 계단','실내 온실','온실 계단']
export function floorForZone(zone){return ['작은 골목','골목 산책길','북카페',...ALLEY_SHOPS.map(s=>s.name)].includes(zone)||zone.startsWith('BOOk')?4:['지하 숲 라운지','숲 온천','지하 계단'].includes(zone)?3:['다락방','별빛 테라스','서쪽 지붕 정원'].includes(zone)?2:upperZones.includes(zone)?1:0}

export default function WorldMap({floor,onFloor,zone,onTravel,onClose,stackLayout,season,weather}){
 const [zoom,setZoom]=useState(1),viewport=useRef()
 const fit=()=>{setZoom(1);viewport.current?.scrollTo?.({left:0,top:0})}
 useEffect(()=>{fit()},[floor])
 const plan=floors(stackLayout.end)[floor]
 const stops=[...plan.rooms.filter(r=>r.label&&r.id).reduce((map,{id,name})=>map.has(id)?map:map.set(id,name),new Map(plan.links))]
 return <section className="world-map floating detailed-map" data-movable-panel role="dialog" aria-label="층별 공간 안내도">
  <div className="world-map-head"><strong>공간 안내도</strong><PanelMover name="지도 창" compact foldable={false}/><button onClick={onClose} aria-label="지도 닫기">×</button></div>
  <p className="map-location" role="status">● 현재 공간 {zone}</p>
  <div className="map-tabs" role="tablist" aria-label="층 선택">{floorNames.map((name,i)=><button key={name} id={'floor-tab-'+i} aria-controls="floor-map-panel" role="tab" aria-selected={floor===i} onClick={()=>onFloor(i)}>{name}</button>)}</div>
  <div id="floor-map-panel" role="tabpanel" aria-labelledby={'floor-tab-'+floor}>
   <div className="map-zoom-tools" role="group" aria-label="지도 확대 축소">
    <button type="button" onClick={()=>setZoom(z=>Math.max(1,z-.5))} disabled={zoom<=1} aria-label="지도 축소">−</button>
    <output aria-live="polite">{Math.round(zoom*100)}%</output>
    <button type="button" onClick={()=>setZoom(z=>Math.min(3,z+.5))} disabled={zoom>=3} aria-label="지도 확대">＋</button>
    <button type="button" onClick={fit}>전체 보기</button>
   </div>
   <div ref={viewport} className="map-canvas" tabIndex={0} aria-label="지도. 확대 후 상하좌우로 밀어 이동할 수 있습니다"><FloorPlan season={season} weather={weather} plan={plan} floor={floor} zone={zone} onTravel={onTravel} stackLayout={stackLayout} zoom={zoom}/></div>
   <p className="map-scale-note">공간을 누르면 이동합니다. 확대하면 가구와 출입구를 더 자세히 볼 수 있습니다.</p>
  </div>
  <details className="map-directory"><summary>공간 목록 · 지도 기호</summary><div className="map-directory-scroll"><div className="map-legend"><span>● 현재 공간</span><span>⌒ 출입구</span><span>═ 창문</span><span>▤ 계단</span><span className="map-game-key"><svg viewBox="-1.7 -1.7 3.4 3.4" aria-hidden="true"><MiniGameSymbol/></svg>미니게임</span></div><div className="plan-destinations" aria-label="공간 바로 이동">{stops.map(([id,name])=><button key={id} aria-current={zone===name?'location':undefined} onClick={()=>onTravel(id)}>{name}</button>)}</div></div></details>
 </section>
}
