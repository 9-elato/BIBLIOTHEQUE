import {SheetHandle} from './mobile/SheetHandle.jsx'
import React,{useEffect,useRef,useState,useSyncExternalStore} from 'react'
import {Camera,RotateCcw,X,MousePointer2,Plus,Minus} from 'lucide-react'
import {CAMERA_MODES,observerMode,cameraViewSnapshot,subscribeCameraView} from './cameraPreferences.js'
import CameraSettings from './CameraSettings.jsx'
export default function CameraControls({mode,onMode,hidden,seated,onMenuChange,onBook}){
 const [open,setOpen]=useState(false),[settings,setSettings]=useState(false),root=useRef(),trigger=useRef(),view=useSyncExternalStore(subscribeCameraView,cameraViewSnapshot,cameraViewSnapshot)
 const close=()=>{setOpen(false);setSettings(false);trigger.current?.focus()}
 useEffect(()=>{onMenuChange(open);return()=>onMenuChange(false)},[open,onMenuChange])
 useEffect(()=>{if(hidden)close()},[hidden])
 useEffect(()=>{if(open)close()},[mode])
 useEffect(()=>{if(!open)return;const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}};const outside=e=>{if(!root.current?.contains(e.target))close()};window.addEventListener('keydown',key,true);window.addEventListener('pointerdown',outside);return()=>{window.removeEventListener('keydown',key,true);window.removeEventListener('pointerdown',outside)}},[open])
 const choose=next=>{close();onMode(next)},adjust=detail=>window.dispatchEvent(new CustomEvent('library-camera-adjust',{detail})),special=observerMode(mode)
 if(hidden)return null
 return <div className="camera-controls" ref={root}>
  {view.pointerLocked&&<span className="camera-crosshair" aria-hidden="true">+</span>}
  {special&&<div className="camera-observation" role="group" aria-label="관찰 카메라 조작"><strong>{view.target?.label||CAMERA_MODES.find(m=>m[0]===mode)?.[1]}</strong><p>{mode==='inspect'&&!view.target?'살펴볼 책·가구·사물을 눌러 주세요.':mode==='cinematic'?'현재 공간을 천천히 감상합니다. 언제든 산책 시점으로 돌아갈 수 있어요.':'드래그로 회전 · 휠 또는 두 손가락으로 확대'}</p>{view.target?.bookId&&<button onClick={()=>{choose('restore');onBook(view.target.bookId)}}>책 정보와 독서 기록</button>}
   {mode!=='cinematic'&&<div className="camera-orbit-buttons">{[['왼쪽으로 둘러보기',{yaw:.2},'←'],['오른쪽으로 둘러보기',{yaw:-.2},'→'],['위에서 내려다보기',{pitch:.12},'↑'],['아래에서 올려다보기',{pitch:-.12},'↓']].map(([label,value,icon])=><button key={label} aria-label={label} onClick={()=>adjust(value)}>{icon}</button>)}<button aria-label="카메라 확대" onClick={()=>adjust({zoom:1.18})}><Plus size={17}/></button><button aria-label="카메라 축소" onClick={()=>adjust({zoom:1/1.18})}><Minus size={17}/></button></div>}
   <button className="camera-return" onClick={()=>choose('restore')}><X size={16}/>산책 시점으로 · Esc</button></div>}
  {view.notice&&<p className="camera-notice" role="status">{view.notice}</p>}
  {open&&<section className="camera-menu" aria-label="카메라 메뉴"><SheetHandle initial={.58}/><header><strong>{settings?'카메라 설정':'시점 선택'}</strong><button aria-label="카메라 메뉴 닫기" onClick={close}><X size={18}/></button></header>{settings?<CameraSettings/>:<><div className="camera-mode-options">{CAMERA_MODES.map(([id,label,description])=><button key={id} disabled={id==='lifestyle'&&!seated} aria-pressed={mode===id} onClick={()=>choose(id)}><b>{label}</b><small>{description}{id==='lifestyle'&&!seated?' · 앉은 뒤 이용':''}</small></button>)}</div><button onClick={()=>setSettings(true)}>감도·시야각·자동 추적 설정</button><p className="camera-desk-tip">C 시점 전환 · V 자유 카메라 · I 사물 관찰</p><p className="camera-touch-tip">왼손으로 이동하고 오른손으로 화면을 밀어 보세요.</p></>}</section>}
  <div className="camera-toolbar">{mode==='lifestyle'&&<button onClick={()=>choose('restore')} aria-label="생활 시점 종료">생활 시점 종료</button>}<button aria-label="시점 전환" title="1인칭 / 3인칭 전환 · C" onClick={()=>onMode('toggle')}>{mode==='first'?'3인칭으로':'1인칭으로'}</button><button className="mouse-look-button" disabled={special} aria-label={view.pointerLocked?'마우스 고정 해제':'마우스 고정으로 둘러보기'} title="마우스 고정 · Esc로 해제" onClick={()=>window.dispatchEvent(new Event('library-pointer-lock'))}><MousePointer2 size={19}/></button><button ref={trigger} aria-label="카메라 메뉴 열기" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><Camera size={21}/></button><button aria-label="카메라 뒤로 정렬" title="시야 정렬 · T" onClick={()=>window.dispatchEvent(new Event('library-align-camera'))}><RotateCcw size={18}/></button></div>
 </div>
}
