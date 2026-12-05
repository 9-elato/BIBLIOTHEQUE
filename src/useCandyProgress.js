import {useState,useEffect,useCallback} from 'react'
import {readCandyProgress,saveCandyProgress,candyFactoryAccess} from './candyFactoryState.js'
export default function useCandyProgress(){
 const [progress,setProgress]=useState(readCandyProgress),[error,setError]=useState('')
 useEffect(()=>{const sync=()=>{const p=readCandyProgress();candyFactoryAccess.secret=p.ticket;setProgress(p)};sync();window.addEventListener('candy-factory-updated',sync);window.addEventListener('library-records-updated',sync);window.addEventListener('storage',sync);return()=>{window.removeEventListener('candy-factory-updated',sync);window.removeEventListener('library-records-updated',sync);window.removeEventListener('storage',sync)}},[])
 const change=useCallback(fn=>{try{const next=saveCandyProgress(fn(readCandyProgress()));setProgress(next);setError('');return next}catch{setError('기록을 저장하지 못했습니다. 저장 공간을 확인하고 다시 시도해 주세요.');return null}},[])
 return [progress,change,error]
}
