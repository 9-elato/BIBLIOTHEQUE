import React,{useSyncExternalStore} from 'react'
import {subscribeDrink,drinkSnapshot,holdDrink,drinkRecipe} from './cafeDrink.js'
export default function BookBarRestControls({status,cafe=false,salon=false}){
 const drink=useSyncExternalStore(subscribeDrink,drinkSnapshot,drinkSnapshot)
 const ready=!/앉는 중|일어나는 중|정리|조절|마시는|내려놓는|드는 중|이동 공간/.test(status),parked=status.includes('잔을 내려놓고')
 const act=detail=>window.dispatchEvent(new CustomEvent('bookbar-rest',{detail}))
 return <div className="cinema-actions" role="group" aria-label={salon?"온실 살롱에서 차 마시기":cafe?"북카페 음료와 휴식":"북바 코타츠 휴식"}>
  {!cafe&&<button disabled={!ready} onClick={()=>act('rest')}><kbd>R</kbd> {status.includes('기대어')?'몸 일으키기':'편안하게 기대기'}</button>}
  {salon&&!drink?<button disabled={!ready} onClick={()=>holdDrink(drinkRecipe({kind:'drink',name:'베르가모트 홍차'}))}>홍차 한 잔 따르기</button>:<button disabled={!ready||!drink||parked} onClick={()=>act('sip')}><kbd>G</kbd> 한 모금 마시기</button>}
  <button disabled={!ready||!drink} onClick={()=>act('glass')}><kbd>H</kbd> {parked?'잔 다시 들기':'받침에 잔 내려놓기'}</button>
  {!cafe&&<button disabled={!ready} onClick={()=>window.dispatchEvent(new Event('bookbar-open'))}>{drink?'다른 칵테일 고르기':'칵테일 고르기'}</button>}
  <small>{cafe?"잔을 내려놓고 편히 쉬세요. 일어날 때는 잔을 챙깁니다.":"담요는 자동으로 덮습니다. 일어날 때는 잔을 챙긴 뒤 움직여요."}</small>
 </div>
}
