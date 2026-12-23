import {SheetHandle} from './mobile/SheetHandle.jsx'
import {SPA_ZONES} from './forestSpaLayout.js'
import React from 'react'
import FloorPlan,{MiniGameSymbol} from './FloorPlan.jsx'
import {journal,subscribeJournal} from './between/journal.js'
import {extensions} from './dream/routes.js'
import DreamChart from './dream/DreamChart.jsx'
import {floors,floorNames,DREAM_MAP} from './worldMapLayout.js'
import {LOFT_ZONES,UPPER_ZONES} from './arts/plan.js'
import {subscribeArts,artsSnapshot} from './arts/collection.js'
import {ALLEY_SHOPS} from './villageLayout.js'
import {filmZone} from './filmAlley/places.js'
import {useFilm} from './filmAlley/useFilm.js'
import {canVisitStore} from './candyFactoryState.js'
import useCandyProgress from './useCandyProgress.js'
import {subscribeDream,dreamSnapshot} from './dream/discoveries.js'
import {REALMS} from './dream/atlas.js'
import PanelMover from './PanelMover.jsx'
import useZoomSurface from './mobile/useZoomSurface.js'
export {floors} from './worldMapLayout.js'

export function floorForZone(zone){
 if(LOFT_ZONES.includes(zone))return 5
 if([...UPPER_ZONES,'다락 계단','온실 계단'].includes(zone))return 1
 if(filmZone(zone)||['작은 골목','골목 산책길','북카페',...ALLEY_SHOPS.map(s=>s.name)].includes(zone)||zone.startsWith('BOOk'))return 4
 if([...SPA_ZONES,'지하 계단'].includes(zone))return 3
 if(Object.values(REALMS).some(r=>r.name===zone))return DREAM_MAP
 return ['다락방','별빛 텐트 통로','별빛 테라스','서쪽 지붕 정원'].includes(zone)?2:0
}

export default function WorldMap({floor,onFloor,zone,onTravel,onClose,stackLayout,season,weather}){
 const {zoom,setZoom,fit,touchProps}=useZoomSurface(floor)
 const arts=React.useSyncExternalStore(subscribeArts,artsSnapshot,artsSnapshot)
 const between=React.useSyncExternalStore(subscribeJournal,journal,journal)
 const dream=React.useSyncExternalStore(subscribeDream,dreamSnapshot,dreamSnapshot)
 const [candy]=useCandyProgress(),film=useFilm()
 const [extra,setExtra]=React.useState(()=>extensions.some(id=>REALMS[id].name===zone))
 const [selected,select]=React.useState(null)
 const plan=floors(stackLayout.end,arts,between,dream.visited,canVisitStore(candy),film.tickets)[floor]
 const clue=plan.rooms.find(r=>r.clue&&r.name===selected)?.clue
 const travel=id=>onTravel(id==='greenhouse'?'conservatory':id)
 return <section className="world-map floating detailed-map" data-movable-panel role="dialog" aria-label="층별 공간 안내도"><SheetHandle initial={.90}/>
  <div className="world-map-head"><strong>공간 안내도</strong><PanelMover name="지도 창" compact foldable={false}/><button onClick={onClose} aria-label="지도 닫기">×</button></div>
  <p className="map-location" role="status">● 현재 공간 {zone}</p>
  <div className="map-tabs" role="tablist" aria-label="층 선택">{[0,1,5,2,DREAM_MAP,3,4].map(i=><button key={i} id={'floor-tab-'+i} aria-controls="floor-map-panel" role="tab" aria-selected={floor===i} onClick={()=>{select(null);onFloor(i)}}>{floorNames[i]}</button>)}</div>
  <div id="floor-map-panel" role="tabpanel" aria-labelledby={'floor-tab-'+floor}>
   <div className="map-zoom-tools" role="group" aria-label="지도 확대 축소">
    <button type="button" onClick={()=>setZoom(z=>Math.max(1,z-.5))} disabled={zoom<=1} aria-label="지도 축소">−</button>
    <output aria-live="polite">{Math.round(zoom*100)}%</output>
    <button type="button" onClick={()=>setZoom(z=>Math.min(3,z+.5))} disabled={zoom>=3} aria-label="지도 확대">＋</button>
    <button type="button" onClick={fit}>전체 보기</button>
    {floor===DREAM_MAP&&<button type="button" onClick={()=>{select(null);setExtra(!extra);fit()}}>{extra?'별지도':'행성 내부·책 속'}</button>}
   </div>
   {clue&&<div className="map-clue">
    <div role="status"><strong>{selected}</strong> {clue.hint}</div>
    <button type="button" onClick={()=>travel(clue.approach)}>입구 쪽으로</button>
    <button type="button" aria-label="단서 닫기" onClick={()=>select(null)}>×</button>
   </div>}
   <div {...touchProps} className="map-canvas" tabIndex={0} aria-label="지도. 두 손가락으로 확대하고 밀어 이동할 수 있습니다">
    {floor===DREAM_MAP?<DreamChart extra={extra} plan={plan} zone={zone} zoom={zoom} onClue={select} onTravel={travel}/>:
     <FloorPlan onClue={select} season={season} weather={weather} plan={plan} floor={floor} zone={zone} onTravel={travel} stackLayout={stackLayout} zoom={zoom}/>}
   </div>
   <p className="map-scale-note">{floor===2?'다락방에서 이어지는 세계는 별지도에서 볼 수 있어요.':floor===DREAM_MAP?'◇를 누르면 발견 단서가 보입니다. 방문한 곳은 바로 이동할 수 있어요.':'공간을 누르면 이동합니다. ◇를 누르면 입구 단서가 보입니다.'}</p>
  </div>
  <details className="map-directory"><summary>지도 기호</summary><div className="map-directory-scroll"><div className="map-legend"><span>● 현재 공간</span><span>◇ 숨은 공간 단서</span><span>⌒ 출입구</span><span>═ 창문</span><span>▤ 계단</span><span className="map-game-key"><svg viewBox="-1.7 -1.7 3.4 3.4" aria-hidden="true"><MiniGameSymbol/></svg>미니게임</span></div></div></details>
 </section>
}
