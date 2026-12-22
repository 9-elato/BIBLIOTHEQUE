import {useRef,useLayoutEffect,useState,useMemo} from 'react'
import {surfacePointers,zoomScroll} from './gestures.js'

// A scrollable drawing/image normally fits at 1x. Apply offsets only after React has
// resized the drawing, so the browser doesn't clamp against the previous scroll range.
export default function useZoomSurface(item,{max=3,lens=false}={}){
 const [zoom,setZoom]=useState(1)
 const fingers=useMemo(surfacePointers,[]),root=useRef(),view=useRef(),pending=useRef(),moved=useRef(false)
 function fit(){
  fingers.reset();pending.current=null;setZoom(1)
  root.current?.scrollTo?.({left:0,top:0})
 }
 useLayoutEffect(()=>{fit()},[item])
 useLayoutEffect(()=>{
  const el=root.current
  if(!el||lens||typeof ResizeObserver==='undefined')return
  let center
  const remember=()=>{center=[(el.scrollLeft+el.clientWidth/2)/Math.max(1,el.scrollWidth),(el.scrollTop+el.clientHeight/2)/Math.max(1,el.scrollHeight)]}
  remember()
  const resize=new ResizeObserver(()=>{
   if(zoom>1&&center)el.scrollTo(center[0]*el.scrollWidth-el.clientWidth/2,center[1]*el.scrollHeight-el.clientHeight/2)
  })
  resize.observe(el)
  el.addEventListener('scroll',remember)
  return()=>{el.removeEventListener('scroll',remember);resize.disconnect()}
 },[item,zoom,lens])
 function snapshot(){
  const el=root.current,r=el.getBoundingClientRect(),sheet=el.closest('[data-sheet]')
  view.current={zoom,x:r.left,y:r.top,left:el.scrollLeft,top:el.scrollTop,sheet,sheetTop:sheet?.scrollTop}
 }
 useLayoutEffect(()=>{
  if(pending.current){root.current?.scrollTo(pending.current);pending.current=null}
 },[zoom])
 function down(e){
  if(e.pointerType!=='touch'){moved.current=false;return}
  const mode=fingers.down(e)
  if(!mode)return
  moved.current=mode==='pinch'
  snapshot()
  // A tap must still reach the room or artwork under the finger.
  e.target.setPointerCapture?.(e.pointerId)
 }
 function move(e){
  const gesture=fingers.move(e)
  if(!gesture)return
  moved.current=true
  const base=view.current,el=root.current
  const next=zoomScroll(base,gesture,1,max)
  if(lens)setZoom(next.zoom)
  else if(next.zoom===zoom)el.scrollTo(next)
  else {pending.current=next;setZoom(next.zoom)}
  if(!gesture.pinching&&base.sheet&&(lens||el.scrollHeight<=el.clientHeight)){
   base.sheet.scrollTop=base.sheetTop+gesture.start.y-gesture.end.y
  }
 }
 function finish(e){
  if(fingers.end(e)==='resume')snapshot()
 }
 const touchProps={
  ref:root,style:{touchAction:'none',overflowAnchor:'none',scrollBehavior:'auto'},
  onPointerDown:down,onPointerMove:move,onPointerUp:finish,onPointerCancel:finish,onLostPointerCapture:finish,
  onClickCapture:e=>{if(moved.current&&e.detail){e.preventDefault();e.stopPropagation()}}
 }
 return {zoom,setZoom,fit,touchProps}
}
