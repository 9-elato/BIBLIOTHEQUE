import React,{useState,useSyncExternalStore} from 'react'
import {menuSections} from './menuPresentation.js'
import {drinkRecipe,holdDrink,subscribeDrink,drinkSnapshot,subscribeOrder,orderSnapshot,orderDrink} from './cafeDrink'
import MenuItemArt from './MenuItemArt.jsx'
import './cafeOrder.css'
export default function CafeDrinkOrder({menu,onClose}){
 const pending=useSyncExternalStore(subscribeOrder,orderSnapshot,orderSnapshot)
 const held=useSyncExternalStore(subscribeDrink,drinkSnapshot,subscribeOrder,orderSnapshot,orderDrink,drinkSnapshot),[temperature,setTemperature]=useState('hot')
 return <section className="cafe-order-menu" aria-label="그림 메뉴판과 주문">
 <p className="eyebrow">BOOk · DRINKS & DESSERTS</p><p>음료를 고르면 수령대의 받침 위에 준비됩니다. 메뉴를 닫고 PICK UP 자리에서 클릭하거나 E를 눌러 받아주세요.</p>
 <fieldset><legend>음료 온도</legend>{[['hot','따뜻하게'],['iced','차갑게']].map(([value,label])=><label key={value}><input type="radio" name="drink-temperature" value={value} checked={temperature===value} onChange={()=>setTemperature(value)}/>{label}</label>)}</fieldset>
 {menuSections(menu).map(section=><section key={section.title}><h4>{section.title}</h4><div className="cafe-order-grid">{section.items.map((item,i)=>{
  const recipe=drinkRecipe(item,temperature),content=<><MenuItemArt item={item} temperature={temperature}/><strong>{item.name}</strong>{item.description&&<small>{item.description}</small>}<span>{item.price}</span><small className="cafe-order-hint">{recipe?`${recipe.temperature==='hot'?'HOT · 따뜻한 머그':'ICE · 차가운 긴 잔'} · 선택하기`:'디저트 안내'}</small></>
  return recipe?<button className="cafe-order-card" key={i} onClick={()=>{orderDrink(recipe);onClose?.()}} aria-label={`${item.name} ${recipe.temperature==='hot'?'따뜻하게':'차갑게'} 주문`}>{content}</button>:<article className="cafe-order-card" key={i}>{content}</article>
 })}</div></section>)}
 {pending&&<p role="status">수령대에서 기다리는 음료: {pending.name} <button onClick={()=>orderDrink(null)}>주문 취소</button></p>}
 {held&&<p role="status">들고 있는 음료: {held.name} <button onClick={()=>holdDrink(null)}>잔 반납하기</button></p>}
 <small>가상 공간의 음료입니다. 결제되지 않으며, 세트는 음료만 손에 표시됩니다.</small>
 </section>
}
