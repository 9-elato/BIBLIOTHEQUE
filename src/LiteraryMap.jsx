import React,{useMemo,useState} from 'react'
import PlaceMap from './PlaceMap.jsx'
import PlaceDiagram,{placeLabel} from './PlaceDiagram.jsx'
import {draftStorage,recordAccount} from './recordStorage.js'
import {draftKey} from './editorDrafts.js'
import {canPin,located,norm,placeTypes} from './literaryData.js'
import {mapEntries,setMapPin,settingRoute} from './literaryPlaces.js'

export default function LiteraryMap({books,archive,owner,onSelect,onArchive}){
 const [category,setCategory]=useState(''),[query,setQuery]=useState(''),[showAll,setShowAll]=useState(false)
 const [marker,mark]=useState(''),[focus,center]=useState(null),[bookId,choose]=useState('')
 const [filterBook,filter]=useState('')
 const places=useMemo(()=>mapEntries(books,archive,showAll),[books,archive,showAll])
 const works=new Map(places.map(p=>[String(p.book.id),p.book]))
 const work=works.get(filterBook)
 const matches=places.filter(p=>(!work||p.book===work)&&norm([p.name,p.book.title,p.book.author].join(' ')).includes(norm(query)))
 const rows=matches.filter(p=>!category||p.type===category)
 const route=work&&!query.trim()?settingRoute(rows,filterBook):[]
 const selected=rows.find(p=>p.key===marker)
 const [pin,setPin]=useState(null),[notice,notify]=useState('')
 const placing=selected&&pin?.key===selected.key
 const cancellable=()=>{setPin(null);notify('')}
 React.useEffect(cancellable,[marker,query,category,filterBook,showAll])
 function savePoint(point){
  try{
   if(draftStorage().getItem(draftKey(recordAccount(),'literary:'+selected.book.id))){
    notify('이 책에 작성 중인 문학 기록이 있어요. 책에서 먼저 저장해 주세요.')
    return
   }
   let updated=false
   const saved=onArchive(a=>{
    const changed=setMapPin(a,selected,point)
    updated=a!==changed
    return changed
   })
   if(saved===false||!updated){notify('핀을 저장하지 못했어요. 책의 장소 정보를 확인해 주세요.');return}
   setPin(null);notify(point?'핀을 저장했어요.':'핀을 뺐어요.')
  }catch{notify('핀을 저장하지 못했어요. 책에서 다시 시도해 주세요.')}
 }
 const open=(book,p)=>onSelect(book.id,{tab:'analysis',field:'places',placeId:p?.id,scope:showAll&&p&&p.scope!=='none'?'full':p?.scope,
  seed:p?.seed?{type:p.type,name:p.name}:undefined})
 const book=work||books.find(b=>String(b.id)===String(bookId))||books[0]
 const sheet=React.useRef(null)
 const select=(p,locate=false)=>{
  mark(p.key)
  choose(p.book.id)
  if(locate&&located(p)){
   center({...p})
   sheet.current?.querySelector('.place-chart')?.scrollIntoView({block:'nearest'})
  }
 }
 return <section ref={sheet} className="literary-map" aria-label="장소별 탐색">
  <div className="map-passport">
  <h3>문학 여행 여권</h3>
  <select aria-label="작품별 여행 경로" value={work?filterBook:''} onChange={e=>{
   const id=e.target.value
   filter(id);choose(works.get(id)?.id||'');mark('');center(null);setQuery('');setCategory('')
  }}>
   <option value="">모든 작품</option>
   {[...works].map(([id,b])=><option key={id} value={id}>{b.title} · {b.author}</option>)}
  </select>
  <input type="search" value={query} onChange={e=>{setQuery(e.target.value);mark('');center(null)}} aria-label="장소 검색" placeholder="장소, 책 제목 또는 작가 찾기"/>
  <div className="map-register">
   {rows.map(p=><button type="button" key={p.key} aria-pressed={p===selected} data-real={located(p)} data-place={p.type}
    onClick={()=>select(p,true)}>
    <span><strong>{p.name}</strong> · {placeTypes[p.type]}<small>{p.book.title} · {p.book.author}</small></span>
    <small>{located(p)?'지도 보기':placeLabel(p)}</small>
   </button>)}
  </div>
  {!rows.length&&<p>{!places.length?'책의 문학 분석에서 장소를 저장하면 지도에 모여요.':'조건에 맞는 장소가 없어요.'}</p>}
  {owner&&book&&<div className="map-book">
   {!work&&<select value={book.id} aria-label="장소를 기록할 책" onChange={e=>choose(e.target.value)}>
    {books.map(b=><option key={b.id} value={b.id}>{b.title} · {b.author}</option>)}
   </select>}
   <button type="button" onClick={()=>open(book)}>장소 기록하기</button>
  </div>}
  </div>
  <div className="map-journey">
  <h3>작품 속 여행</h3>
  {work&&<PlaceDiagram rows={rows} active={selected?.id} onSelect={p=>select(p,true)}/>}
  <div className="map-filters" role="group" aria-label="장소 종류">
   {Object.entries({'':'전체',...placeTypes}).map(([type,name])=><button type="button" key={type} data-place={type}
    aria-pressed={category===type} onClick={()=>{setCategory(type);center(null);mark('')}}>{name} <small>{type?matches.filter(p=>p.type===type).length:matches.length}</small></button>)}
  </div>
  {owner&&onArchive&&selected&&canPin(selected)&&<div className="place-pin-actions">
   <strong>{selected.name}</strong>
   {placing?<><p>실제 장소의 위치를 지도에서 눌러 주세요. 확대하고 끌어서 조정할 수 있어요.</p>
     <button className="accent" type="button" disabled={!pin.point} onClick={()=>savePoint(pin.point)}>핀 저장</button>
     <button type="button" onClick={cancellable}>취소</button></>:<>
    <button type="button" onClick={()=>{notify('');setPin({key:selected.key})}}>{located(selected)?'핀 옮기기':'세계 지도에 핀 꽂기'}</button>
    {located(selected)&&<button type="button" onClick={()=>savePoint(null)}>핀 빼기</button>}
   </>}
   {notice&&<p role="status">{notice}</p>}
  </div>}
  <PlaceMap key={JSON.stringify([category,work?.id,showAll])} places={placing?[...rows.filter(p=>p!==selected&&located(p)),{...selected,...pin.point,verified:false}]:rows}
    route={placing?[]:route} active={selected?.key} onSelect={placing?undefined:select}
    onPick={placing?point=>setPin({...pin,point}):undefined} focus={focus}/>
  {route.length>1?<small>확인한 배경지를 기록 순서로 이었어요.</small>:!work&&works.size>0&&<small>작품을 고르면 위치를 확인한 배경지가 두 곳 이상일 때 경로를 볼 수 있어요.</small>}
  <label className="map-reveal"><input type="checkbox" checked={showAll} onChange={e=>{setShowAll(e.target.checked);mark('');center(null)}}/>진도와 관계없이 모든 장소 보기</label>
  {selected&&<article className="map-current">
   <strong>{selected.name}</strong> · {placeTypes[selected.type]}
   <div>{selected.book.title}　{selected.book.author}</div>
   {selected.role&&<p>{selected.role}</p>}
   {selected.people&&<p>{selected.people}</p>}
   <button type="button" onClick={()=>open(selected.book,selected)}>{owner&&canPin(selected)&&!located(selected)?'위치 지정':'책에서 보기'}</button>
  </article>}
  </div>
 </section>
}
