import {recordAccount,recordStorage} from './recordStorage.js'
import {interfaceSnapshot} from './interfacePreferences.js'
export const CAMERA_KEY='mll-camera-v2'
export const CAMERA_DEFAULTS={mouseSensitivity:1,touchSensitivity:1,rotationSpeed:1,zoomSpeed:1,distance:6,fov:70,transitionSpeed:1,autoFollow:false,autoDistance:false,autoLifestyle:false,showHands:true,shake:false,invertX:false,invertY:false}
const ranges={mouseSensitivity:[.3,2.5],touchSensitivity:[.3,2.5],rotationSpeed:[.5,2],zoomSpeed:[.3,2],distance:[2.5,10],fov:[50,90],transitionSpeed:[.4,2]}
export function normalizeCameraSettings(value){const next={...CAMERA_DEFAULTS};for(const [key,[min,max]] of Object.entries(ranges))if(Number.isFinite(value?.[key]))next[key]=Math.max(min,Math.min(max,value[key]));for(const key of ['autoFollow','autoDistance','autoLifestyle','showHands','shake','invertX','invertY'])if(typeof value?.[key]==='boolean')next[key]=value[key];return next}
export function readCameraPreferences(storage){const saved=storage?.getItem(CAMERA_KEY);if(saved)return JSON.parse(saved);const old=JSON.parse(storage?.getItem('mll-camera-v1')||'null');return {...old,autoFollow:false,autoDistance:false,autoLifestyle:false,shake:false}}
let current;const listeners=new Set()
export function reloadCameraSettings(){current=null;listeners.forEach(fn=>fn())}
export function cameraSettings(){if(!current){try{current=normalizeCameraSettings(readCameraPreferences((recordAccount()?recordStorage:globalThis.localStorage)))}catch{current={...CAMERA_DEFAULTS}}}return current}
export const subscribeCameraSettings=fn=>{listeners.add(fn);return()=>listeners.delete(fn)}
export function updateCameraSettings(patch){const next=normalizeCameraSettings({...cameraSettings(),...patch});try{(recordAccount()?recordStorage:globalThis.localStorage)?.setItem(CAMERA_KEY,JSON.stringify(next))}catch{throw Error('카메라 설정을 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.')}current=next;listeners.forEach(fn=>fn());return next}
export const observerMode=mode=>['free','inspect','cinematic'].includes(mode)
export const specialCameraMode=mode=>observerMode(mode)||mode==='lifestyle'
export const CAMERA_MODES=[['third','3인칭','캐릭터와 함께 걷기'],['first','1인칭','눈높이에서 둘러보기'],['free','자유 카메라','제자리에서 공간 감상'],['inspect','사물 관찰','사물을 눌러 자세히 보기'],['cinematic','시네마틱','현재 공간을 천천히 감상'],['lifestyle','생활 시점','앉아서 독서와 휴식 감상']]
let view={mode:'third',label:'3인칭',target:null,pointerLocked:false,notice:''};const viewListeners=new Set()
export const cameraViewSnapshot=()=>view
export const subscribeCameraView=fn=>{viewListeners.add(fn);return()=>viewListeners.delete(fn)}
export function publishCameraView(patch){if(Object.entries(patch).every(([key,value])=>view[key]===value))return;view={...view,...patch};viewListeners.forEach(fn=>fn())}

export function joystickVector(dx,dy,radius,deadZone=.12){const length=Math.hypot(dx,dy),raw=Math.min(1,length/Math.max(1,radius));if(raw<=deadZone)return {x:0,y:0};const amount=(raw-deadZone)/(1-deadZone);return {x:dx/length*amount,y:-dy/length*amount}}
export function cameraOrbitDelta(dx,dy,type,prefs){const sensitivity=(type==='touch'?prefs.touchSensitivity:prefs.mouseSensitivity)*prefs.rotationSpeed*interfaceSnapshot().cameraSensitivity*.004;return {yaw:-dx*sensitivity*(prefs.invertX?-1:1),pitch:dy*sensitivity*(prefs.invertY?-1:1)}}
export function contextualCameraDistance(base,zone,automatic=true){if(!automatic)return base;if(/복도|서가|작업실|현관/.test(zone))return base*.7;if(/정원|들판|잔디|작은 골목|산책길/.test(zone))return base*1.25;return base}
export function cinematicView(zone,t){const wide=/정원|들판|잔디|작은 골목|찰리와 초콜릿 공장/.test(zone);return {distance:wide?10:5.5,yaw:Math.sin(t*.12)*.7,pitch:.30+Math.sin(t*.09)*.12,lift:.25+Math.sin(t*.1)*.2}}
