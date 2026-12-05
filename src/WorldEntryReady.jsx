import {useEffect,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {DefaultLoadingManager} from 'three'
import {pendingLibraryModels} from './useLibraryModel.js'

// Wait for actual requested assets and rendered frames, not a simulated progress timer.
export default function WorldEntryReady({onReady,onError}){
 const invalidate=useThree(s=>s.invalidate),ready=useRef(false),frames=useRef(0),loading=useRef(false)
 useEffect(()=>{
  const oldStart=DefaultLoadingManager.onStart,oldLoad=DefaultLoadingManager.onLoad,oldError=DefaultLoadingManager.onError
  const start=(...args)=>{loading.current=true;oldStart?.(...args)}
  const loaded=(...args)=>{loading.current=false;oldLoad?.(...args);invalidate()}
  // Optional remote book covers have their own fallback and must not block entry.
  const error=url=>{oldError?.(url);if(!ready.current&&(/\.glb(?:\?|$)/.test(url)||url.startsWith('blob:')))onError?.(new Error('3D 리소스를 불러오지 못했습니다: '+url.split('/').pop()))}
  DefaultLoadingManager.onStart=start;DefaultLoadingManager.onLoad=loaded;DefaultLoadingManager.onError=error
  return()=>{if(DefaultLoadingManager.onStart===start)DefaultLoadingManager.onStart=oldStart;if(DefaultLoadingManager.onLoad===loaded)DefaultLoadingManager.onLoad=oldLoad;if(DefaultLoadingManager.onError===error)DefaultLoadingManager.onError=oldError}
 },[invalidate,onError])
 useFrame(()=>{
  if(ready.current)return
  if(pendingLibraryModels().length||loading.current)frames.current=0
  else if(++frames.current>=3){ready.current=true;onReady?.()}
  invalidate()
 })
 return null
}
