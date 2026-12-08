import React from 'react'
import {drinkRecipe} from './cafeDrink.js'
import {posterSource} from './cafePoster.js'
// Drawings share the actual ordered drink's color and vessel.
export default function MenuItemArt({item,temperature}){
 if(posterSource(item.image))return <img src={posterSource(item.image)} alt={item.name+' 메뉴 이미지'}/>
 const recipe=drinkRecipe(item,temperature),iced=recipe?.vessel==='glass',text=item.description||item.name
 return <svg viewBox="0 0 200 150" role="img" aria-label={item.name+' 메뉴 그림'} fill="none" stroke="#463b31" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
  <ellipse cx="100" cy="126" rx="53" ry="6" fill="#e6dac5" stroke="none"/>
  {recipe?<>{iced?<><path d="M69 31h62l-7 89H76Z" fill="#fffaf0"/><path d="M73 57h54l-5 60H78Z" fill={recipe.color} fillOpacity=".6" stroke="none"/><path d="m111 98 8-79 16-5"/>{[83,104].map(x=><rect key={x} x={x} y="48" width="13" height="12" rx="3" fill="#fffaf0" fillOpacity=".8" strokeWidth="1"/>)}</>:<><path d="M64 63h68v40q-3 19-34 19t-34-19Z" fill="#fffaf0"/><path d="M133 70h7q27 22-8 30"/><ellipse cx="98" cy="64" rx="33" ry="8" fill={recipe.color} fillOpacity=".65"/>{[86,104].map(x=><path key={x} d={`M${x} 46q-8-8 0-16t0-16`} strokeWidth="1.4"/>)}<path d="m83 94 8 5 15-7" strokeWidth="1"/></>}</>:
   /브라우니/.test(text)?<><path d="m65 89 63-12 14 30-65 13Z" fill="#6b4936" fillOpacity=".75"/><path d="m65 89 12 31v-15l65-13"/><path d="m89 86 16 26m5-30 13 26" stroke="#cdb699"/></>:
   /아포가토/.test(text)?<><path d="M64 76q10 40 36 40t36-40Z" fill="#fffaf0"/><path d="M78 77a22 22 0 0 1 44 0" fill="#eee1ca"/><path d="M90 58q2 22 18 28" stroke="#76543d" strokeWidth="6"/><path d="M100 117v10m-16 0h32"/></>:
   <><path d="M69 111q3-52 31-52t31 52q-30 14-62 0Z" fill="#f8edda"/><ellipse cx="91" cy="81" rx="2" ry="4" fill="#463b31"/><ellipse cx="108" cy="81" rx="2" ry="4" fill="#463b31"/></>}
  {item.set&&recipe&&<path d="M145 113q7-30 24-15t-10 24Z" fill="#d1b48a" strokeWidth="1.5"/>}
 </svg>
}
