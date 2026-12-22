import {useEffect,useSyncExternalStore} from 'react'
import {interfaceSnapshot,subscribeInterface,viewportMetrics} from './interfacePreferences.js'
export default function ResponsiveInterface(){const prefs=useSyncExternalStore(subscribeInterface,interfaceSnapshot,interfaceSnapshot)
 useEffect(()=>{const root=document.documentElement;for(const [key,value] of Object.entries(prefs))if(typeof value==='number')root.style.setProperty('--'+key.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),String(value));root.style.setProperty('--ui-transition',`${.18/prefs.motionSpeed}s`);root.dataset.contrast=prefs.highContrast?'high':'normal';root.dataset.motion=prefs.reduceMotion?'reduced':'normal'},[prefs])
 useVisualViewport()
 useDialogFocus()
 return null
}
export function useVisualViewport(){
 useEffect(()=>{
  const orientation=window.matchMedia('(orientation: landscape)')
  let frame=0
  const rotate=()=>{
   const field=document.activeElement
   if(!field?.matches('textarea,input[type="text"],input:not([type])'))return
   const {selectionStart:start,selectionEnd:end,selectionDirection:direction,value,scrollTop,scrollLeft}=field
   cancelAnimationFrame(frame)
   frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{
    if(!field.isConnected||value!==field.value||document.activeElement!==field)return
    if(start!==null)field.setSelectionRange(start,end,direction)
    field.scrollTop=scrollTop;field.scrollLeft=scrollLeft
    field.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
   })})
  }
  orientation.addEventListener?.('change',rotate)
  return ()=>{cancelAnimationFrame(frame);orientation.removeEventListener?.('change',rotate)}
 },[])
 useEffect(()=>{let frame=0;const root=document.documentElement
  const update=()=>{frame=0;const v=viewportMetrics(window.innerWidth,window.innerHeight,window.visualViewport);root.style.setProperty('--visual-height',v.height+'px');root.style.setProperty('--visual-left',v.left+'px');root.style.setProperty('--visual-top',v.top+'px');root.style.setProperty('--visual-width',v.width+'px');root.dataset.viewport=v.tier;root.dataset.keyboard=v.keyboard?'open':'closed';const el=document.activeElement;if(v.keyboard&&el?.matches('input,textarea,[contenteditable="true"]')){const r=el.getBoundingClientRect();if(r.bottom>v.top+v.height-72||r.top<v.top+52)el.scrollIntoView({block:'center',behavior:'instant'})}}
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)}
  window.addEventListener('resize',schedule);window.visualViewport?.addEventListener('resize',schedule);window.visualViewport?.addEventListener('scroll',schedule);document.addEventListener('focusin',schedule);update()
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',schedule);window.visualViewport?.removeEventListener('resize',schedule);window.visualViewport?.removeEventListener('scroll',schedule);document.removeEventListener('focusin',schedule)}
 },[])
}
function useDialogFocus(){
 // One keyboard boundary for every existing dialog, including dynamically opened shops.
 useEffect(()=>{let last=null,restore=null;const remember=e=>{if(!e.target.closest?.('[role="dialog"]'))restore=e.target};document.addEventListener('focusin',remember);const observer=new MutationObserver(()=>{const dialogs=[...document.querySelectorAll('[role="dialog"]')].filter(el=>el.getClientRects().length);const active=dialogs.at(-1);if(active&&active!==last){last=active;if(!active.contains(document.activeElement)){active.tabIndex=-1;active.focus({preventScroll:true})}}if(!active&&last){last=null;if(restore?.isConnected&&restore.getClientRects().length)restore.focus({preventScroll:true})}});observer.observe(document.getElementById('root'),{subtree:true,childList:true})
  const trap=e=>{if(e.defaultPrevented||e.key!=='Tab'||!last?.isConnected)return;const items=[...last.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,[tabindex="0"]')].filter(el=>el.getClientRects().length&&!el.closest('[hidden]'));if(!items.length){e.preventDefault();return}const first=items[0],end=items.at(-1);if(!last.contains(document.activeElement)||document.activeElement===last||e.shiftKey&&document.activeElement===first||!e.shiftKey&&document.activeElement===end){e.preventDefault();(e.shiftKey?end:first).focus()}}
  document.addEventListener('keydown',trap);return()=>{observer.disconnect();document.removeEventListener('focusin',remember);document.removeEventListener('keydown',trap)}
 },[])
 return null
}
