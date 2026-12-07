import React,{useEffect,useSyncExternalStore} from 'react'
import {Square,X} from 'lucide-react'
import {subscribeWalk,walkSnapshot,setWalkFeedback,walkMessage} from './walkFeedback.js'
import './navigationControls.css'
export default function NavigationControls({hidden=false}){
 const state=useSyncExternalStore(subscribeWalk,walkSnapshot,walkSnapshot),active=['planning','moving'].includes(state.phase)
 useEffect(()=>{if(active||state.phase==='idle')return;const timer=setTimeout(()=>{if(walkSnapshot()===state)setWalkFeedback('idle')},4500);return()=>clearTimeout(timer)},[state,active])
 if(hidden||['idle','arrived'].includes(state.phase))return null
 return <div className="navigation-controls" data-movable-panel>
  <div className={active?'walk-cancel':'walk-notice'}>{!active&&<span role="status">{walkMessage(state)}</span>}<button type="button" onClick={()=>{window.dispatchEvent(new Event('library-cancel-walk'));setWalkFeedback('idle')}} aria-label={active?'자동 이동 취소':'이동 안내 닫기'}>{active?<><Square size={14}/>멈추기</>:<X size={16}/>}</button></div>
 </div>
}
