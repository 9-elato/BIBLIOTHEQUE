import React,{useEffect} from 'react'
import './steering.css'

export default function Steering({keys,air=false,drive=false}){
 const choices=[['ArrowLeft','왼쪽','↶'],['ArrowUp',drive?'가속':'전진','↑'],['ArrowDown',drive?'감속':'후진','↓'],['ArrowRight','오른쪽','↷']]
 if(air)choices.push(['KeyE','높이기','상승'],['KeyQ','낮추기','하강'])
 useEffect(()=>{
  const press=e=>{
   const code=({KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'})[e.code]||e.code
   if(!choices.some(([key])=>key===code)||e.altKey||e.ctrlKey||e.metaKey)return
   e.preventDefault();e.stopPropagation()
   keys[code]=e.type==='keydown'
  }
  const reset=()=>{for(const [k] of choices)keys[k]=false}
  window.addEventListener('keydown',press,true);window.addEventListener('keyup',press,true);window.addEventListener('blur',reset)
  return()=>{reset();window.removeEventListener('keydown',press,true);window.removeEventListener('keyup',press,true);window.removeEventListener('blur',reset)}
 },[keys,air,drive])
 return <div className="steering" role="group" aria-label="직접 조종">
  {choices.map(([code,label,mark])=><button key={code} aria-label={label} title={label+' '+code}
   onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys[code]=true}}
   onLostPointerCapture={()=>{keys[code]=false}} onPointerUp={()=>{keys[code]=false}} onPointerCancel={()=>{keys[code]=false}}>{mark}</button>)}
 </div>
}