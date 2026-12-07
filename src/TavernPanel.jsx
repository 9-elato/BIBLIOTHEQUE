import React,{useSyncExternalStore} from 'react'
import {subscribeTavern,tavernSnapshot,pressTavernBrick,toggleTavernSound} from './tavernState.js'
import {TAVERN_RUNES,TAVERN_HINT} from './tavernLayout.js'
export default function TavernPanel({onClose}){const state=useSyncExternalStore(subscribeTavern,tavernSnapshot,tavernSnapshot);return <div className="tavern-guide">
 <p>난롯가 안락의자, 원형 테이블, 구석 독서석에서 잠시 쉬어 가세요. 좌석 가까이에서 E 또는 앉기 버튼을 누르면 앉을 수 있습니다.</p>
 <button type="button" aria-pressed={state.sound} onClick={toggleTavernSound}>장작·잔 소리 {state.sound?'끄기':'켜기'}</button>
 <h3>가장 안쪽 벽돌벽</h3><p>{state.nearWall?'벽에 남은 작은 흔적을 순서대로 눌러 보세요.':'안쪽 벽돌벽 가까이 다가가면 작은 흔적을 살펴볼 수 있습니다.'}</p><blockquote>{TAVERN_HINT}</blockquote>
 <div role="group" aria-label="벽돌에 새겨진 네 흔적" style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:12}}>{TAVERN_RUNES.map(r=><button key={r.id} type="button" disabled={!state.nearWall||state.phase!=='closed'} onClick={()=>{if(pressTavernBrick(r.id))onClose()}} style={{minHeight:70,background:'#684434',color:'#f2dfba',border:'1px solid #ad8f61',borderRadius:5}}><span aria-hidden="true">{r.symbol} </span>{r.label}<small style={{display:'block'}}>{r.meaning}</small></button>)}</div>
 <p role="status" aria-live="polite">{state.message} {state.phase==='closed'&&`${state.pressed.length} / 4`}</p><p className="help-text">벽돌을 직접 눌러도 작동합니다. 틀리면 처음부터 다시 시도할 수 있습니다. 문이 열리는 동안에는 통로 밖에서 기다려 주세요.</p>
 </div>}
