import {useState,useEffect,useCallback} from 'react'
import {canVisitStore,readCandyProgress,saveCandyProgress,candyFactoryAccess} from './candyFactoryState.js'
export default function useCandyProgress(){
 const [progress,setProgress]=useState(readCandyProgress),[error,setError]=useState('')
 useEffect(()=>{const sync=()=>{const p=readCandyProgress();candyFactoryAccess.secret=canVisitStore(p);setProgress(p)};sync();window.addEventListener('candy-factory-updated',sync);window.addEventListener('library-records-updated',sync);window.addEventListener('storage',sync);return()=>{window.removeEventListener('candy-factory-updated',sync);window.removeEventListener('library-records-updated',sync);window.removeEventListener('storage',sync)}},[])
 const change=useCallback(fn=>{try{const next=saveCandyProgress(fn(readCandyProgress(undefined,true)));setProgress(next);setError('');return next}catch{setError('저장하지 못했습니다. 사탕 기록의 형식과 남은 저장 공간을 확인해 주세요. 기존 기록은 유지됩니다.');return null}},[])
 return [progress,change,error]
}
