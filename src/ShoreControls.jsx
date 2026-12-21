import React from 'react'
import './shore.css'

export const startShore=kind=>({kind,light:true,rest:false,view:false,rowing:true})
export default function ShoreControls({state,change,leave}){
 const boat=state.kind==='rowboat',van=state.kind==='camper'
 const toggle=key=>change(old=>({...old,[key]:!old[key]}))
 return <div className="shore-controls" role="group" aria-label={boat?'나룻배':van?'차박':'해변 캠핑'}>
  <div>
   {boat?<button onClick={()=>toggle('rowing')}>{state.rowing?'노 젓기 멈춤':'노 젓기'}</button>:<>
    <button onClick={()=>toggle('rest')}>{state.rest?'일어나 앉기':'눕기'}</button>
    <button onClick={()=>toggle('light')}>{van?'실내등':'모닥불'} {state.light?'끄기':'켜기'}</button>
   </>}
   <button onClick={()=>toggle('view')}>{state.view?'돌아보기':'바다 보기'}</button>
   <button onClick={leave}>{boat?'선착장에 내리기':'해변으로'}</button>
  </div>
 </div>
}
