import React,{useState} from 'react'
import {SheetHandle} from './mobile/SheetHandle.jsx'
import PanelMover from './PanelMover.jsx'
import {useDialog} from './filmAlley/FilmPanel.jsx'
import {FilmMix,TicketBook} from './filmAlley/Tickets.jsx'
import useCandyProgress from './useCandyProgress.js'
import {
 factoryStock,makeCandy,CANDY_MENU,MAGIC_CANDIES,magicCandyAvailable,magicRecordId,packCandyBox,collectMagicCandy,
 colours,flavours,moulds,prints,souvenirs,canVisitStore,designCandy,findSouvenir,defaultStyle
} from './candyFactoryState.js'
import {FACTORY_STATIONS,balcony} from './candyFactoryLayout.js'
import './candyFactory.css'

const seasons={spring:'봄 · 꽃향기',summer:'여름 · 레몬',autumn:'가을 · 견과',winter:'겨울 · 향신료'}
const palette=Object.keys(colours)
const voices={
 gardener:['솜 · 정원사','초콜릿 안개가 아침마다 젤리 꽃을 깨워요. 다리 쪽으로 다가가면 꽃잎이 기지개를 켜요.','오늘 마지막 물을 주고 있어요. 강 건너 보석 회랑에 물결을 닮은 병이 하나 있답니다.'],
 workshop:['이브 · 사탕 제조사','색을 더한 시럽을 저은 뒤 틀에 붓고 찬 바람으로 굳혀요. 어떤 사탕을 만들까요?','지금은 교반기를 천천히 돌려요. 한 알씩 만들기에는 더없이 좋죠.'],
 packing:['마리 · 포장사','상자를 고르면 제가 리본을 묶을게요. 강 건너에서 만든 사탕도 담을 수 있어요.','조용히 리본을 고르고 있었어요. 오늘의 마지막 상자를 함께 접어 볼까요?'],
 secret:['뒤랑 · 창고지기','이 책은 단종된 사탕의 제조 일지예요. 아침에는 꽃향기, 저녁에는 별빛을 찾아보세요.','여기선 촛불로만 책을 읽어요. 계절이 바뀔 때마다 사계절 초콜릿의 재료도 달라진답니다.']
}
const describe=c=>c.name||[c.colour,c.flavour,c.shape].join(' · ')
const date=at=>new Date(at).toLocaleDateString('ko-KR')
const cue=detail=>window.dispatchEvent(new CustomEvent('film-cue',{detail}))
function Choices({label,items,selected,choose}){
 return <fieldset><legend>{label}</legend><div className="cane-list">{items.map(item=>
  <button key={item} aria-pressed={selected===item} onClick={()=>choose(item)}>
   {colours[item]&&<i style={{background:colours[item]}}/>}{prints[item]||item}
  </button>
 )}</div></fieldset>
}
function Sweet({c}){
 return <span className="cane-sweet"><i data-cut={c.shape} style={{background:c.color||colours[c.colour]}}/>{describe(c)}</span>
}
function Parcel({style=defaultStyle,animate=false}){
 return <span className={'cane-parcel '+style.pattern+(animate?' tied':'')} style={{'--paper':colours[style.box],'--silk':colours[style.ribbon]}} aria-hidden="true"><b>Ｂ</b></span>
}
function Make({update}){
 const [recipe,set]=useState({colour:'산딸기',shape:'별',flavour:'체리'})
 return <>
  <div className="cane-sample"><Sweet c={recipe}/></div>
  {[['colour','색상',palette],['shape','모양',moulds],['flavour','재료',flavours]].map(([field,label,items])=>
   <Choices key={field} label={label} items={items} selected={recipe[field]} choose={v=>set({...recipe,[field]:v})}/>
  )}
  <button className="accent" onClick={()=>update(p=>designCandy(p,recipe),describe(recipe)+' 사탕을 수집했어요. 오른쪽 다리를 건너 포장실로 가세요.')}>사탕 만들어 보관하기</button>
 </>
}
function Wrap({p,update,menu}){
 const [style,set]=useState(defaultStyle),[latest,done]=useState(null)
 return <>
  <h3>상자에 담기　{p.selection.length} / 6</h3>
  <div className="cane-list">{menu.map(c=><button key={c.id} disabled={p.selection.length===6} onClick={()=>update(v=>v.selection.length<6?{...v,selection:[...v.selection,c.id]}:v)}><Sweet c={c}/></button>)}</div>
  <div className="cane-list cane-picks">{p.selection.map((id,i)=><button key={i} onClick={()=>update(v=>({...v,selection:v.selection.filter((_,j)=>i!==j)}))}>{describe(menu.find(c=>c.id===id))} ×</button>)}</div>
  {[['box','상자',palette],['ribbon','리본',palette],['pattern','포장지',Object.keys(prints)]].map(([field,label,items])=>
   <Choices key={field} label={label} items={items} selected={style[field]} choose={v=>set({...style,[field]:v})}/>
  )}
  <div className="cane-sample"><Parcel key={latest||'new'} style={style} animate={!!latest}/>
   <button className="accent" disabled={!p.selection.length} onClick={()=>{
    const id=crypto.randomUUID()
    const next=update(v=>packCandyBox(v,{id,style}),'선물 상자를 보관했어요.','ribbon')
    if(next?.boxes.some(b=>b.id===id))done(id)
   }}>선물 상자 포장하기</button>
  </div>
  {latest&&<><p>{p.boxes.find(b=>b.id===latest)?.golden?'황금 티켓을 발견했어요! 보석 회랑 왼쪽 책장이 열렸습니다.':'왼쪽 회전 진열대에 올려 볼까요?'}</p>
   <button aria-pressed={p.displayId===latest} onClick={()=>update(v=>({...v,displayId:latest}),'포장실 회전 진열대에 올렸어요.')}>완성한 상자 전시하기</button></>}
 </>
}
function Collection({p,menu,update}){
 const findCount=Object.keys(p.finds).length
 return <div className="cane-records">
  {p.ticket&&<p>✦ 황금 티켓 · 비밀 창고 초대장</p>}
  <h3>공장 기념품　{findCount} / 5</h3>
  {Object.entries(souvenirs).map(([key,name])=><p key={key}>{p.finds[key]?name+'　'+date(p.finds[key]):'아직 찾지 못한 기념품'}</p>)}
  <h3>희귀 사탕과 레시피</h3>
  {!p.finds.recipe&&!Object.keys(p.collection).length&&<p>보석 회랑에서 작은 단서를 찾아보세요.</p>}
  {p.finds.recipe&&<p>별사탕 제조 일지　·　꿀을 얇게 펴고 라벤더 결정이 맺히면 별 모양으로 잘라 밤새 식힌다.</p>}
  {Object.entries(p.collection).map(([id,at])=>{const [kind,season]=id.split('-')
   return <p key={id}><Sweet c={MAGIC_CANDIES.find(c=>c.id===kind)}/> {seasons[season]}　{date(at)}</p>
  })}
  <h3>내가 만든 사탕　{p.creations.length}</h3>
  {p.creations.slice().reverse().map(c=><p key={c.id}><Sweet c={c}/>　{date(c.at)}</p>)}
  <h3>내 선물 상자　{p.packedCount}</h3>
  {p.boxes.slice().reverse().map(b=>{
   const s=b.style||defaultStyle,show=b.id===p.displayId
   return <article key={b.id}>
    <Parcel style={s}/><div><b>{s.box} 상자 · {s.ribbon} 리본 · {prints[s.pattern]}</b>
     <p>{b.candies.map(id=>describe(menu.find(c=>c.id===id))).join(', ')}</p>
     <small>{date(b.at)} {b.golden&&' · 황금 티켓'}</small></div>
    <button aria-pressed={show} onClick={()=>update(v=>({...v,displayId:show?null:b.id}),show?'진열대에서 내렸어요.':'포장실에 전시했어요.')}>{show?'내리기':'전시'}</button>
   </article>
  })}
  <TicketBook/>
 </div>
}
export default function CandyFactoryPanel({station='welcome',season,time,onClose}){
 const [p,change,error]=useCandyProgress(),[record,setRecord]=useState(false),[message,say]=useState('')
 const panel=useDialog(onClose),voice=voices[station],night=time==='night',access=canVisitStore(p)
 const menu=[...p.creations.slice().reverse(),...CANDY_MENU]
 const title=[...FACTORY_STATIONS,balcony].find(s=>s.id===station)?.title||'공장 안내'
 const update=(fn,message='',sound='sweet')=>{
  const next=change(fn)
  if(next&&message)cue(sound)
  say(next?message:'')
  return next
 }
 const claim=id=><button disabled={!!p.finds[id]} onClick={()=>update(v=>findSouvenir(v,id),souvenirs[id]+' 수집 완료')}>{souvenirs[id]} {p.finds[id]?'✓':'간직하기'}</button>
 const {stock,sugar,butter,cocoa}=factoryStock(p)
 return <div className="experience-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
  <section ref={panel} className="experience-dialog film-panel candy-factory-panel" role="dialog" aria-modal="true" aria-labelledby="factory-panel-title">
   <SheetHandle/><button className="experience-close" onClick={onClose} aria-label="과자 공장 창 닫기">닫기 ×</button><PanelMover name="과자 공장 창"/>
   <p className="eyebrow">BONBON &amp; CO.　·　{night?'야간 자유 관람':'영업 중'}</p>
   <h2 id="factory-panel-title">{record?'나의 공장 컬렉션':title}</h2>
   <button onClick={()=>{setRecord(!record);say('')}}>{record?'이 공간으로 돌아가기':'내 컬렉션 보기'}</button>
   {record?<Collection {...{p,menu,update}}/>:<>
    {voice&&<p className="cane-voice"><b>{voice[0]}</b>{voice[night?2:1]}</p>}
    {station==='welcome'&&<>
     <p>분수 옆 나선 계단을 올라 엽서를 찾거나 주인에게 말을 걸어 시식해 보세요.</p>
     <p>왼쪽 다리　·　금박 포장지와 초콜릿 폭포<br/>가운데 다리　·　사탕 정원과 보석 회랑<br/>정원사 옆 선착장　·　초콜릿 강 유람선<br/>오른쪽 다리　·　사탕 만들기와 선물 포장</p>
     <p>{access?'보석 회랑 왼쪽 책장 너머로 들어갈 수 있어요.':'물결이 새겨진 병 하나가 책장의 비밀을 알고 있대요.'}</p>
     <div className="cane-list">{[['music','음악'],['sound','환경음']].map(([k,label])=><button key={k} aria-pressed={p[k]} onClick={()=>update(v=>({...v,[k]:!v[k]}))}>{label} {p[k]?'켜짐':'꺼짐'}</button>)}</div>
     <FilmMix place="bonbon"/><TicketBook/>
    </>}
    {station==='gardener'&&<p>솜사탕 구름 아래 열매를 찾아보세요. 이쪽 둑에서는 딸기, 다리 너머에서는 오렌지와 배가 자라요.</p>}
    {station==='lookout'&&<><p>분수와 세 갈래 다리를 그려 넣은 금박 엽서입니다.</p>{claim('card')}</>}
    {station==='production'&&<>
     <p>구리 솥에서 식힌 초콜릿을 몰드에 넣고 금박으로 감싸요. 벨트 끝에 포장지가 남아 있어요.</p>{claim('foil')}
     <h3>공장 재고 · 한 번에 여섯 알</h3>
     <div className="cane-list">{CANDY_MENU.map(c=><button key={c.id} onClick={()=>update(v=>makeCandy(v,c.id),c.name+' 여섯 알을 만들었어요.')}>{c.name}　{stock[c.id].left}개　＋</button>)}</div>
     <p>누적 재료　설탕 {sugar}g · 버터 {butter}g · 카카오 {cocoa}g</p>
    </>}
    {station==='workshop'&&<Make update={update}/>}
    {station==='packing'&&<Wrap {...{p,menu,update}}/>}
    {station==='gallery'&&<>
     <p>{access?'회랑 왼쪽 벽에서 책장이 열리는 소리가 납니다.':'병 속에 금빛 물결이 일어요. 살짝 기울여 볼까요?'}</p>{claim('bottle')}
     {CANDY_MENU.map(c=><p key={c.id}><Sweet c={c}/>　{c.description}</p>)}
    </>}
    {station==='gate'&&<p>{access?'열린 책장 사이로 걸어 들어가세요.':'황동 책등에 물결과 초대장이 새겨져 있어요. 회랑 입구의 병을 살펴보거나 포장실에서 황금 티켓을 찾아보세요.'}</p>}
    {station==='secret'&&access&&<>
     <div className="cane-list">{claim('recipe')}{claim('limited')}</div>
     {MAGIC_CANDIES.map(c=>{
      const found=!!p.collection[magicRecordId(c.id,season)],here=magicCandyAvailable(c.id,time)
      return <article key={c.id}><div><Sweet c={c}/><p>{c.description}</p></div>
       <button disabled={!here||found} onClick={()=>update(v=>collectMagicCandy(v,c.id,{time,season}),c.name+' 수집 완료')}>{found?'기록함':here?'수집하기':c.when+'에 등장'}</button></article>
     })}
    </>}
   </>}
   {error?<p role="alert">{error}</p>:<div role="status">{message}</div>}
   <button onClick={onClose}>공장 산책 계속하기</button>
  </section>
 </div>
}
