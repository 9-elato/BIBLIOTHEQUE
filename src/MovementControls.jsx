import React,{useEffect,useRef,useState} from 'react'
import {joystickVector} from './cameraPreferences.js'
export default function MovementControls({disabled=false,onChange}){
 const pad=useRef(),pointer=useRef(null),change=useRef(onChange),[vector,setVector]=useState({x:0,y:0});change.current=onChange
 const update=v=>{setVector(v);change.current(v)}
 const stop=()=>{const id=pointer.current;pointer.current=null;if(id!==null)try{if(pad.current?.hasPointerCapture?.(id))pad.current.releasePointerCapture(id)}catch{}update({x:0,y:0})}
 useEffect(()=>{if(disabled)stop()},[disabled])
 useEffect(()=>{const hidden=()=>{if(document.hidden)stop()};window.addEventListener('blur',stop);document.addEventListener('visibilitychange',hidden);return()=>{window.removeEventListener('blur',stop);document.removeEventListener('visibilitychange',hidden);change.current({x:0,y:0})}},[])
 const move=e=>{if(pointer.current!==e.pointerId||disabled)return;const r=pad.current.getBoundingClientRect();update(joystickVector(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,r.width*.34))}
 const start=(e,v)=>{if(disabled||pointer.current!==null||e.button!==0)return;e.preventDefault();e.stopPropagation();pointer.current=e.pointerId;pad.current.setPointerCapture?.(e.pointerId);if(v)update(v);else move(e)}
 const end=e=>{if(e.pointerId===pointer.current)stop()}
 if(disabled)return null
 return <div ref={pad} className="movement-pad" role="group" aria-label="이동 컨트롤러" onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} onContextMenu={e=>e.preventDefault()}>
  {[['앞으로',0,1,'up','▲'],['왼쪽',-1,0,'left','◀'],['오른쪽',1,0,'right','▶'],['뒤로',0,-1,'down','▼']].map(([label,x,y,d,symbol])=><button key={d} className={'pad-direction '+d} aria-label={label} onPointerDown={e=>start(e,{x,y})} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();update({x,y})}}} onKeyUp={stop} onBlur={()=>{if(pointer.current===null)stop()}}>{symbol}</button>)}
  <button className="pad-thumb" aria-label="이동 조이스틱 · 드래그하여 방향과 속도 조절" onPointerDown={e=>start(e)} style={{transform:`translate(${vector.x*32}px,${-vector.y*32}px)`}}><span aria-hidden="true">✣</span></button>
  <span className="pad-caption" aria-hidden="true">이동</span>
 </div>
}
