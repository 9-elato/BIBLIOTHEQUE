import {recordAccount,recordStorage} from './recordStorage.js'
export const INTERFACE_KEY='mll-interface-v1'
export const INTERFACE_DEFAULTS={fontScale:1,readingScale:1,lineHeight:1.8,uiScale:1,panelOpacity:.98,highContrast:false,reduceMotion:false,motionSpeed:1,cameraSensitivity:1,effectsVolume:1,musicVolume:.7,captions:true}
const ranges={fontScale:[.9,1.3],readingScale:[.9,1.5],lineHeight:[1.5,2.3],uiScale:[1,1.2],panelOpacity:[.9,1],motionSpeed:[.5,1.5],cameraSensitivity:[.5,1.8],effectsVolume:[0,1],musicVolume:[0,1]}
export function normalizeInterface(value={}){const result={...INTERFACE_DEFAULTS};for(const [k,[min,max]] of Object.entries(ranges)){if(typeof value?.[k]==='number'&&Number.isFinite(value[k]))result[k]=Math.min(max,Math.max(min,value[k]))}for(const k of ['highContrast','reduceMotion','captions'])if(typeof value?.[k]==='boolean')result[k]=value[k];return result}
export function reloadInterface(){current=undefined;listeners.forEach(fn=>fn())}
let current;const listeners=new Set()
export function interfaceSnapshot(){if(!current){try{current=normalizeInterface(JSON.parse((recordAccount()?recordStorage:globalThis.localStorage)?.getItem(INTERFACE_KEY)||'{}'))}catch{current={...INTERFACE_DEFAULTS}}}return current}
export const subscribeInterface=fn=>{listeners.add(fn);return()=>listeners.delete(fn)}
export function updateInterface(patch){const next=normalizeInterface({...interfaceSnapshot(),...patch});try{(recordAccount()?recordStorage:globalThis.localStorage)?.setItem(INTERFACE_KEY,JSON.stringify(next))}catch{throw Error('설정을 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.')}current=next;listeners.forEach(fn=>fn());return current}
export const reducedMotion=()=>interfaceSnapshot().reduceMotion||!!globalThis.window?.matchMedia?.('(prefers-reduced-motion: reduce)').matches
export function viewportTier(width){return width<480?'small-mobile':width<768?'large-mobile':width<1024?'tablet':width<1280?'small-desktop':width<1600?'desktop':'large-desktop'}
export function viewportMetrics(width,height,visual){return {width:Math.max(1,visual?.width||width),height:Math.max(1,visual?.height||height),top:visual?.offsetTop||0,left:visual?.offsetLeft||0,keyboard:height-(visual?.height||height)>140,tier:viewportTier(width)}}
