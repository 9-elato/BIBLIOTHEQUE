import {useEffect,useState} from 'react'
import {readFilm,emptyFilm} from './records.js'
function read(){
 try{return readFilm()}catch(e){return {...emptyFilm(),error:e.message}}
}
export function useFilm(){
 const [data,set]=useState(read)
 useEffect(()=>{
  const sync=()=>set(read())
  const events=['film-alley-update','library-records-updated','storage']
  events.forEach(name=>window.addEventListener(name,sync))
  sync()
  return()=>events.forEach(name=>window.removeEventListener(name,sync))
 },[])
 return data
}
