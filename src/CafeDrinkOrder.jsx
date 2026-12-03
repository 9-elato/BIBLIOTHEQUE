import React,{useState,useSyncExternalStore} from 'react'
import {menuSections} from './menuPresentation.js'
import {drinkRecipe,holdDrink,subscribeDrink,drinkSnapshot} from './cafeDrink'
import MenuItemArt from './MenuItemArt.jsx'
import './cafeOrder.css'
export default function CafeDrinkOrder({menu,onClose}){
 const held=useSyncExternalStore(subscribeDrink,drinkSnapshot,drinkSnapshot),[temperature,setTemperature]=useState('hot')
 return <section className="cafe-order-menu" aria-label="그림 메뉴판과 주문">
 <p className="eyebrow">BOOk · DRINKS & DESSERTS</p><p>그림에서 음료를 고르면 바로 손에 들어요.</p>
 <fieldset><legend>음료 온도</legend>{[['hot','따뜻하게'],['iced','차갑게']].map(([value,label])=><label key={value}><input type="radio" name="drink-temperature" value={value} checked={temperature===value} onChange={()=>setTemperature(value)}/>{label}</label>)}</fieldset>
 {menuSections(menu).map(section=><section key={section.title}><h4>{section.title}</h4><div className="cafe-order-grid">{section.items.map((item,i)=>{
  const recipe=drinkRecipe(item,temperature),content=<><MenuItemArt item={item} temperature={temperature}/><strong>{item.name}</strong>{item.description&&<small>{item.description}</small>}<span>{item.price}</span><small className="cafe-order-hint">{recipe?`${recipe.temperature==='hot'?'HOT · 따뜻한 머그':'ICE · 차가운 긴 잔'} · 선택하기`:'디저트 안내'}</small></>
  return recipe?<button className="cafe-order-card" key={i} onClick={()=>{holdDrink(recipe);onClose?.()}} aria-label={`${item.name} ${recipe.temperature==='hot'?'따뜻하게':'차갑게'} 주문`}>{content}</button>:<article className="cafe-order-card" key={i}>{content}</article>
 })}</div></section>)}
 {held&&<p role="status">들고 있는 음료: {held.name} <button onClick={()=>holdDrink(null)}>잔 반납하기</button></p>}
 <small>가상 공간의 음료입니다. 결제되지 않으며, 세트는 음료만 손에 표시됩니다.</small>
 </section>
}
