import {useEffect,useRef} from 'react'
import {clearSceneRect} from './sceneFraming.js'

// DOM measurement runs on layout changes, never once per rendered frame.
export function useScenePanels(canvas,invalidate){
 const area=useRef(null)
 useEffect(()=>{
  const app=canvas.closest?.('.app');if(!app)return
  let frame=0,last='',observed=new Set()
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure)}
  const resize=new ResizeObserver(schedule)
  function measure(){
   frame=0
   const c=canvas.getBoundingClientRect(),els=[...app.querySelectorAll('.movable-panel,[role="dialog"],.record-popover:not([hidden]),.camera-menu')]
   const visible=els.filter(el=>!el.hidden&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden'&&!els.some(parent=>parent!==el&&parent.contains(el)))
   const hasPanel=visible.some(el=>!el.matches('.panel-folded,.welcome,.navigation-controls,.room-badge,.interaction-button,.invite,.transport-controls,.holding-hud,.music-dock,.movable-hud'))
   const obstacles=hasPanel?[...new Set([...visible,...app.querySelectorAll('.site-header,.movement-pad,.camera-toolbar,.room-badge,.interaction-button,.navigation-controls')])]:[]
   const current=new Set(obstacles)
   for(const el of observed)if(!current.has(el))resize.unobserve(el)
   for(const el of current)if(!observed.has(el))resize.observe(el)
   observed=current
   const boxes=obstacles.filter(el=>!el.hidden&&el.getClientRects().length).map(el=>{const r=el.getBoundingClientRect();return {left:r.left-c.left,top:r.top-c.top,right:r.right-c.left,bottom:r.bottom-c.top}}).filter(r=>r.right>r.left&&r.bottom>r.top)
   const v=window.visualViewport
   if(v){if(v.offsetTop>c.top)boxes.push({left:0,right:c.width,top:0,bottom:v.offsetTop-c.top});if(v.offsetTop+v.height<c.bottom)boxes.push({left:0,right:c.width,top:v.offsetTop+v.height-c.top,bottom:c.height})}
   const next=hasPanel?clearSceneRect(c.width,c.height,boxes):null,key=JSON.stringify(next)
   if(key!==last){last=key;area.current=next;invalidate()}
  }
  const mutations=new MutationObserver(schedule)
  mutations.observe(app,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','open']})
  resize.observe(canvas);window.addEventListener('resize',schedule);window.addEventListener('scroll',schedule,true)
  window.visualViewport?.addEventListener('resize',schedule);window.visualViewport?.addEventListener('scroll',schedule);schedule()
  return()=>{cancelAnimationFrame(frame);resize.disconnect();mutations.disconnect();window.removeEventListener('resize',schedule);window.removeEventListener('scroll',schedule,true);window.visualViewport?.removeEventListener('resize',schedule);window.visualViewport?.removeEventListener('scroll',schedule);area.current=null}
 },[canvas,invalidate])
 return area
}
