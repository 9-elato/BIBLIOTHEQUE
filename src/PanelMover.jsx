import React,{useLayoutEffect,useRef,useState} from 'react'
import {GripHorizontal,RotateCcw,ChevronDown,ChevronUp} from 'lucide-react'
import {clampPanelOffset,panelKeyDelta} from './panelPosition.js'
import './panelMover.css'

const positions=new Map()
const viewport=()=>{const v=window.visualViewport;return {left:v?.offsetLeft||0,top:v?.offsetTop||0,width:v?.width||window.innerWidth,height:v?.height||window.innerHeight}}
export default function PanelMover({name='상호작용 창'}){
 const header=useRef(),panel=useRef(),offset=useRef({x:0,y:0}),drag=useRef(null)
 const [folded,setFolded]=useState(false)
 const place=next=>{
  const el=panel.current;if(!el)return
  offset.current=clampPanelOffset(el.getBoundingClientRect(),offset.current,next,viewport())
  el.style.translate=`${offset.current.x}px ${offset.current.y}px`
  positions.set(name,{...offset.current})
 }
 useLayoutEffect(()=>{
  const el=header.current.closest('.drawer,.experience-dialog,.quiet-dialog,.seat-status');panel.current=el
  if(!el)return
  const saved=positions.get(name)||{x:0,y:0}
  setFolded(false)
  el.classList.add('movable-panel')
  const fit=()=>{const v=viewport();el.style.setProperty('--panel-available-height',`${Math.max(80,v.height-16)}px`);el.style.setProperty('--panel-available-width',`${Math.max(80,v.width-16)}px`);place(offset.current)}
  fit();place(saved)
  const observer=new ResizeObserver(fit);observer.observe(el)
  window.addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',fit);window.visualViewport?.addEventListener('scroll',fit)
  return()=>{observer.disconnect();window.removeEventListener('resize',fit);window.visualViewport?.removeEventListener('resize',fit);window.visualViewport?.removeEventListener('scroll',fit);el.classList.remove('movable-panel','panel-folded');el.parentElement?.classList.remove('has-folded-panel');el.style.removeProperty('translate');drag.current=null;offset.current={x:0,y:0}}
 },[name])
 const toggleFold=()=>{
  const el=panel.current;if(!el)return
  const before=el.getBoundingClientRect(),next=!folded
  el.classList.toggle('panel-folded',next)
  if(el.parentElement?.matches('.drawer-backdrop,.experience-backdrop,.quiet-backdrop'))el.parentElement.classList.toggle('has-folded-panel',next)
  const after=el.getBoundingClientRect()
  place({x:offset.current.x+before.left-after.left,y:offset.current.y+before.top-after.top})
  setFolded(next)
 }
 const end=e=>{if(drag.current?.id!==e.pointerId)return;drag.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)}
 return <div ref={header} className="panel-mover">
  <button type="button" className="panel-drag-handle" aria-label={`${name} 이동 · 드래그 또는 방향키`} title="드래그로 이동 · 방향키로 미세 이동 · Shift로 크게 이동 · Home으로 원위치"
   onPointerDown={e=>{if(e.button!==0||!e.isPrimary)return;e.preventDefault();e.stopPropagation();e.currentTarget.focus({preventScroll:true});drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,offset:{...offset.current}};e.currentTarget.setPointerCapture(e.pointerId)}}
   onPointerMove={e=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;e.preventDefault();e.stopPropagation();place({x:d.offset.x+e.clientX-d.x,y:d.offset.y+e.clientY-d.y})}}
   onPointerUp={end} onPointerCancel={end} onLostPointerCapture={()=>{drag.current=null}}
   onKeyDown={e=>{const delta=panelKeyDelta(e.key,e.shiftKey);if(!delta&&e.key!=='Home')return;e.preventDefault();e.stopPropagation();place(delta?{x:offset.current.x+delta.x,y:offset.current.y+delta.y}:{x:0,y:0})}}>
   <GripHorizontal size={18} aria-hidden="true"/><span>창 이동</span>
  </button>
  <button type="button" className="panel-reset" onClick={()=>place({x:0,y:0})} aria-label={`${name} 위치 초기화`} title="원래 위치"><RotateCcw size={16} aria-hidden="true"/></button>
  <button type="button" className="panel-fold" onClick={toggleFold} aria-expanded={!folded} aria-label={`${name} ${folded?'펼치기':'접기'}`} title={folded?'내용 펼치기':'내용 접고 공간 보기'}>{folded?<ChevronDown size={18} aria-hidden="true"/>:<ChevronUp size={18} aria-hidden="true"/>}</button>
 </div>
}
