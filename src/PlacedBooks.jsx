import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {bookDimensions} from './bookAppearance'
import React from 'react'
import {BookCoverMesh} from './BookCover'
import {TABLES,tableBookPosition} from './placements'
import {canReachEvent} from './interactionReach.js'

export default function PlacedBooks({books,placements,heldBook,onPick}){
 return <group>{books.map(book=>{
  const thickness=bookDimensions(book.pages).thickness*.45
  const place=placements[book.id]
  if(place?.kind!=='table'||book.id===heldBook)return null
  const table=TABLES.find(t=>t.id===place.tableId)
  if(!table)return null
  return <group key={book.id} position={tableBookPosition(table,place.slot,table.stackColumns?books.filter(b=>{const p=placements[b.id];return b.id!==heldBook&&p?.kind==='table'&&p.tableId===table.id&&p.slot<place.slot&&p.slot%table.stackColumns===place.slot%table.stackColumns}).reduce((h,b)=>h+bookDimensions(b.pages).thickness*.45+.018,0)+thickness/2+.009:thickness/2+.009)} rotation={[0,(place.slot%3-1)*.08,0]}
   userData={{noBatch:true,inspect:{label:book.title,bookId:book.id}}} onClick={e=>{e.stopPropagation();if(canReachEvent(e))onPick(book.id)}}
   onPointerOver={()=>document.body.style.cursor='pointer'} onPointerOut={()=>document.body.style.cursor='auto'}>
    {[-thickness/2,thickness/2].map(y=><mesh key={y} position={[0,y,0]} castShadow><BlenderPropGeometry kind="box" args={[.35,.018,.53]}/><meshStandardMaterial color={book.color||'#72503a'} roughness={.75}/></mesh>)}
    <mesh><BlenderPropGeometry kind="box" args={[.32,thickness-.015,.50]}/><meshStandardMaterial color="#ede0c7" roughness={.95}/></mesh>
    <mesh position={[-.17,0,0]}><BlenderPropGeometry kind="box" args={[.035,thickness+.018,.53]}/><meshStandardMaterial color={book.color||'#72503a'}/></mesh>
    <mesh position={[0,thickness/2+.011,0]} rotation={[-Math.PI/2,0,0]}><BlenderPropGeometry kind="plane" args={[.19,.29]}/><meshStandardMaterial color="#bc995b" roughness={.5} metalness={.35}/></mesh>
    <BookCoverMesh url={book.cover} position={[0,thickness/2+.014,0]} rotation={[-Math.PI/2,0,0]} size={[.33,.51]}/>
  </group>
 })}</group>
}
