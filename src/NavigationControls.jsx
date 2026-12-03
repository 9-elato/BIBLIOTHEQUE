import React,{useEffect,useSyncExternalStore} from 'react'
import {Navigation,Square,X} from 'lucide-react'
import {subscribeWalk,walkSnapshot,setWalkFeedback,walkMessage} from './walkFeedback.js'
import './navigationControls.css'
export default function NavigationControls({hidden=false}){
 const state=useSyncExternalStore(subscribeWalk,walkSnapshot,walkSnapshot),active=['planning','moving'].includes(state.phase)
 useEffect(()=>{if(active||state.phase==='idle')return;const timer=setTimeout(()=>{if(walkSnapshot()===state)setWalkFeedback('idle')},4500);return()=>clearTimeout(timer)},[state,active])
 if(hidden)return null
 return <div className="navigation-controls">
  {state.phase!=='idle'&&<div className="walk-notice"><span aria-hidden="true">{walkMessage(state)}</span><span className="navigation-announcement" role="status">{state.phase==='moving'?'선택한 위치로 자동 이동 중입니다. 이동 취소 버튼으로 멈출 수 있습니다.':walkMessage(state)}</span><button type="button" onClick={()=>{window.dispatchEvent(new Event('library-cancel-walk'));setWalkFeedback('idle')}} aria-label={active?'자동 이동 취소':'이동 안내 닫기'}>{active?<><Square size={14}/>이동 취소</>:<X size={16}/>}</button></div>}
  <button className="camera-align" type="button" onClick={()=>window.dispatchEvent(new Event('library-align-camera'))} title="캐릭터 뒤로 시야 정렬 · T"><Navigation size={17}/><span>시야 정렬</span><kbd>T</kbd></button>
 </div>
}
