import React,{useEffect,useState,useSyncExternalStore} from 'react'
import {spaSnapshot,subscribeSpa} from './forestSpaState.js'
import {compactScreen} from './mobile/SheetHandle.jsx'

// Mount only when settled, with no menu, sheet or book open. The first tap
// lands on the wake button, never on an object behind the hidden controls.
export default function SpaRestView(){
 const {quietRest}=useSyncExternalStore(subscribeSpa,spaSnapshot)
 const [quiet,setQuiet]=useState(false)
 useEffect(()=>{
  if(!quietRest)return
  const mobile=matchMedia(compactScreen)
  let timer
  const active=new Set()
  function reset(){
   setQuiet(false)
   clearTimeout(timer)
   if(!mobile.matches||active.size||document.hidden)return
   timer=setTimeout(()=>{
    if(document.querySelector('.app :is(input,select,textarea):focus, .app button:focus-visible, .app [role=dialog]:not([hidden])'))return
    setQuiet(true)
   },8000)
  }
  const down=e=>{active.add(e.pointerId);reset()}
  const up=e=>{active.delete(e.pointerId);reset()}
  const events={pointerdown:down,pointerup:up,pointercancel:up,keydown:reset,focusin:reset,visibilitychange:reset}
  mobile.addEventListener('change',reset)
  for(const [name,fn] of Object.entries(events))document.addEventListener(name,fn,true)
  reset()
  return ()=>{
   clearTimeout(timer)
   mobile.removeEventListener('change',reset)
   for(const [name,fn] of Object.entries(events))document.removeEventListener(name,fn,true)
  }
 },[quietRest])
 return quietRest&&quiet?<button className="spa-wake" type="button" aria-label="휴식 조작 다시 표시" onClick={()=>setQuiet(false)}/>:null
}
