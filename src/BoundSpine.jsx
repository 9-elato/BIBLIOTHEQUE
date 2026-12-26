import React,{useState} from 'react'
import {spineSource} from './bookMetadata.js'
import './boundBooks.css'

// Use the same artwork in both orientations. Text stays available if an old upload fails to decode.
export default function BoundSpine({book,stacked=false,date,volume}){
 const source=spineSource(book.spine)
 const [failed,setFailed]=useState(null)
 const hasArt=source&&source!==failed
 return <span className={'bound-spine'+(hasArt?' has-art':'')}>
  {hasArt&&<img src={source} alt="" draggable="false" loading="lazy" onError={()=>setFailed(source)}/>}
  <span className="bound-type" style={stacked?undefined:{'--title-count':Math.max(1,Array.from(book.title||'').length)}}>
   <span className="spine-title">{book.title}{volume?' · '+volume+'권':''}</span>
   {stacked?<small>{date}</small>:<span className="spine-author">{book.author}</span>}
  </span>
 </span>
}
