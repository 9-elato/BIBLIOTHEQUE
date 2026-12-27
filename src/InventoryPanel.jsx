import React,{useState,useSyncExternalStore} from 'react'
import {dreamSnapshot,subscribeDream,saveDream} from './dream/discoveries.js'
import {isThermalSeat} from './spaRest.js'
import {ReactionPreference} from './ReadingReaction.jsx'
import {drinkSnapshot,subscribeDrink,holdDrink} from './cafeDrink.js'
import {CinemaChecklist} from './CinemaLobbyPanel.jsx'

export default function InventoryPanel({book,read,putBack,shelf,passport,blanket,toggleBlanket,chair,fly}){
 const dream=useSyncExternalStore(subscribeDream,dreamSnapshot)
 const drink=useSyncExternalStore(subscribeDrink,drinkSnapshot)
 const [error,report]=useState('')
 const unlocked=dream.found.includes('feather')
 return <section className="inventory-kit">
  <h2>소지품</h2>
  <p>들고 다니는 물건을 쓰거나 돌려놓고, 영화관 준비물을 챙겨 보세요.</p>
  <section><h3>지금 손에 든 것</h3>
   <p>{book?book.title:'서가에서 책을 꺼내면 여기서 이어 읽을 수 있어요.'}</p>
   {book?<><button onClick={read}>이어 읽기</button><button onClick={putBack}>책 돌려놓기</button></>:<button onClick={shelf}>서가에서 고르기</button>}
   {drink&&<p>{drink.name||'음료'} <button onClick={()=>holdDrink(null)}>잔 내려놓기</button></p>}
   {!isThermalSeat(chair?.id)&&!chair?.recliner&&<div>
    <p>{chair?'지금 앉은 자리에서 사용할 담요예요.':'담요를 챙기면 자리에 앉을 때 자동으로 덮어요.'}</p>
    <button aria-pressed={blanket} onClick={toggleBlanket}>{blanket?'담요 내려놓기':chair?'담요 덮기':'담요 챙기기'}</button>
   </div>}
  </section>
  <section><h3>영화관 준비물</h3>
   <p>로비와 같은 목록이에요. 슬리퍼는 입장할 때, 나머지는 좌석에서 사용해요. 체크를 풀면 돌려놓습니다.</p>
   <CinemaChecklist/>
  </section>
  <section><h3>수호자의 깃털</h3>
   {unlocked?<><p>함께 날 수호자를 골라 주세요. 정원과 들판, 해안의 빈 땅에 착륙할 수 있어요.</p>
    {Object.entries({light:'라이트퓨리',night:'밤비늘'}).map(([id,name])=><button key={id} aria-pressed={(dream.guardian||'light')===id}
     onClick={()=>report(saveDream({guardian:id})?'':'이번에는 선택을 저장하지 못했어요.')}>{name}</button>)}
    <p>{chair?'자리에서 일어나면 비행할 수 있어요.':<button onClick={()=>fly(dream.guardian||'light')}>저택 상공으로</button>}</p>
    {error&&<p role="alert">{error}</p>}</>:<p>다락방에서 용의 계곡으로 가서 수호자에게 말을 걸어 보세요. 깃털을 얻으면 여기서 비행할 수 있어요.</p>}
  </section>
  <details><summary>책을 꺼낼 때의 반응</summary><ReactionPreference/></details>
  <button onClick={passport}>공간 여행 수첩</button>
 </section>
}
