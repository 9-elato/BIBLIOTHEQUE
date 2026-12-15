import {recordStorage} from './recordStorage.js'
import {useCallback,useEffect,useRef,useState} from 'react'
import {specialCameraMode} from './cameraPreferences.js'
export default function useCameraMode(){
 const [mode,set]=useState(()=>recordStorage.getItem('mll-walk-mode')==='first'?'first':'third'),walking=useRef(mode)
 useEffect(()=>{if(['first','third'].includes(mode)&&mode!==recordStorage.getItem('mll-walk-mode'))recordStorage.setItem('mll-walk-mode',mode)},[mode])
 const select=useCallback(request=>set(previous=>{let next=typeof request==='function'?request(previous):request;if(next==='restore')next=walking.current;if(next==='toggle')next=(specialCameraMode(previous)?walking.current:previous)==='first'?'third':'first';if(next==='toggle-free')next=previous==='free'?walking.current:'free';if(!['first','third','free','inspect','cinematic','lifestyle','overview'].includes(next))return previous;if(['first','third'].includes(next))walking.current=next;return next}),[])
 useEffect(()=>{const change=e=>select(e.detail);window.addEventListener('library-camera-mode',change);return()=>window.removeEventListener('library-camera-mode',change)},[select])
 return [mode,select]
}
