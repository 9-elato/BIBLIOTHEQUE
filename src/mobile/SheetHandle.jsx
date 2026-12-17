import React,{useLayoutEffect,useRef} from 'react'
import {sheetRatio} from './gestures.js'

export const compactScreen='(max-width: 767px), (pointer: coarse) and (max-width: 1180px)'
export function SheetHandle({initial=.82}){
 const handle=useRef(),drag=useRef(),ratio=useRef(initial)
 const resize=value=>{
  ratio.current=sheetRatio(value,1)
  const el=handle.current
  el.parentElement.style.setProperty('--sheet-size',String(ratio.current))
  el.setAttribute('aria-valuenow',Math.round(ratio.current*100))
 }
 useLayoutEffect(()=>{
  const panel=handle.current?.parentElement
  if(!panel||!window.matchMedia)return
  const screen=window.matchMedia(compactScreen)
  const update=()=>{
   drag.current=null
   panel.removeAttribute('data-resizing')
   panel.toggleAttribute('data-sheet',screen.matches)
   if(screen.matches)resize(initial)
   else panel.style.removeProperty('--sheet-size')
  }
  update()
  screen.addEventListener?.('change',update)
  return ()=>{
   screen.removeEventListener?.('change',update)
   panel.removeAttribute('data-sheet')
   panel.removeAttribute('data-resizing')
   panel.style.removeProperty('--sheet-size')
  }
 },[initial])
 function start(e){
  if(!e.isPrimary||e.button!==0)return
  e.stopPropagation()
  const panel=e.currentTarget.parentElement
  const height=panel.getBoundingClientRect().height
  drag.current={id:e.pointerId,y:e.clientY,height,available:height/ratio.current,ratio:ratio.current}
  panel.setAttribute('data-resizing','')
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function move(e){
  const d=drag.current
  if(!d||d.id!==e.pointerId)return
  const delta=d.y-e.clientY
  if(Math.abs(delta)<3&&!d.moved)return
  d.moved=true
  resize((d.height+delta)/d.available)
 }
 function end(e){
  const d=drag.current
  if(!d||d.id!==e.pointerId)return
  drag.current=null
  e.currentTarget.parentElement.removeAttribute('data-resizing')
  if(e.type!=='pointerup')resize(d.ratio)
  else if(!d.moved)resize(ratio.current>.94?initial:1)
  else for(const target of [.36,.62,initial,1])if(Math.abs(ratio.current-target)<.04){resize(target);break}
 }
 const key=e=>{
  const next={Home:.36,End:1,ArrowUp:ratio.current+.1,ArrowDown:ratio.current-.1,Enter:initial,' ':initial}[e.key]
  if(next===undefined)return
  e.preventDefault();e.stopPropagation();resize(next)
 }
 return <div className="sheet-handle" ref={handle} tabIndex={0} role="slider" aria-orientation="vertical"
  aria-label="패널 높이" aria-valuemin="36" aria-valuemax="100" aria-valuenow={Math.round(initial*100)}
  onKeyDown={key} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}/>
}
