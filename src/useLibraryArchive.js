import {useState,useEffect} from 'react'
import {recordStorage} from './recordStorage.js'
import {ARCHIVE_KEY,readArchive,emptyArchive} from './libraryArchive.js'
export default function useLibraryArchive(){
 const [state,setState]=useState(()=>{try{return {data:readArchive(recordStorage),error:''}}catch(e){return {data:emptyArchive(),error:e.message}}})
 useEffect(()=>{const refresh=()=>{try{setState({data:readArchive(recordStorage),error:''})}catch(e){setState(s=>({...s,error:e.message}))}};window.addEventListener('library-records-updated',refresh);return()=>window.removeEventListener('library-records-updated',refresh)},[])
 const update=fn=>{if(state.error)return false;try{const next=fn(readArchive(recordStorage));recordStorage.setItem(ARCHIVE_KEY,JSON.stringify(next));setState({data:next,error:''});return true}catch(e){setState(s=>({...s,error:e.message}));return false}}
 return {...state,update}
}
