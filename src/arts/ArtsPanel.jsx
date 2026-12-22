import useZoomSurface from '../mobile/useZoomSurface.js'
import {SheetHandle} from '../mobile/SheetHandle.jsx'
import React,{useEffect,useState,useSyncExternalStore,useRef} from 'react'
import {localDateKey} from '../activityRecords.js'
import {holdDrink} from '../cafeDrink.js'
import {BookBarMenu} from '../BookBar.jsx'
import {importPoster} from '../cafePoster.js'
import {SLOTS,COURSES,ART_SEATS,station,LOFT,TABLE_POSITIONS,WALK_LINKS,walkDestination,ROOMS} from './plan.js'
import {playerNear} from '../interactionReach.js'
import {resolvedSeason} from '../seasonPalette.js'
import {PLANTS,WORKS,CLOTHES,JEWELS,PIECES,EXERCISES,plantStops,plantType,rarePlant,movePot,discover,editFrame,artsSnapshot,subscribeArts,saveArts,appendRecord,hanging,DRINKS,recommend} from './collection.js'
import {printSource} from './artwork.js'
import {FieldBook,FieldGuide} from '../conservatory/FieldBook.jsx'
import {inGarden} from '../conservatory/plan.js'
import {exhibits} from '../conservatory/catalog.js'
import Scrapbook from './Scrapbook.jsx'
import {startPerformance} from './performance.js'
import StudioSession from './StudioSession.jsx'

function Options({values,value,onChange}){
 return <div className="arts-options">{Object.entries(values).map(([k,label])=><button key={k} aria-pressed={String(value)===k} onClick={()=>onChange(Array.isArray(values)?Number(k):k)}>{label}</button>)}</div>
}
function Specimen({spot,d,season,time}){
 const {k,i}=spot,type=plantType(k,i,d,season,time),plant=PLANTS[type]
 useEffect(()=>{discover(type)},[type])
 return <><h3>{plant.name}</h3><p>{plant.text}</p>{plant.when&&<p>관찰 시기 · {plant.when}</p>}
 <p className="arts-note">{d.plants[type]&&String(d.plants[type])+' · 처음 발견'}</p>
 {!plant.when&&<><h3>화분 자리 바꾸기</h3>
  <p>같은 크기의 화분과 자리를 맞바꿉니다.</p>
  <div className="arts-options">{plantStops.filter(p=>p.k===k&&p.i!==i&&!(k==='flower'&&p.i===0&&rarePlant(season,time))).map(p=>
   <button key={p.id} onClick={()=>movePot(k,i,p.i)}>{p.x<0?'서':'동'} · {PLANTS[plantType(k,p.i,d,season,time)].name}</button>)}</div></>}
 </>
}
function Picture({d,i,inspect}){
 const [draft,stage]=useState(null),[upload,setUpload]=useState(null)
 const [title,setTitle]=useState(''),[artist,setArtist]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false)
 const discard=()=>{stage(null);setUpload(null)}
 const frames=draft?{...d.frames,[i]:{...d.frames[i],...draft}}:d.frames
 const custom=upload?{...d.custom,[i]:{...upload,title:title||upload.title,artist}}:d.custom
 const preview={...d,frames,custom}
 const work=hanging(i,preview),frame=frames[i],selected=d.saved[work.id]
 const affected=Object.values(d.frames).filter(f=>f.custom===i).length
 const {zoom,setZoom,fit,touchProps}=useZoomSurface(work.id)
 useEffect(()=>{if(inspect&&!draft&&work.kind==='dream'&&!d.unlocked)saveArts({unlocked:true})},[inspect,draft,work.kind,d.unlocked])
 const change=patch=>stage(v=>({...v,...patch}))
 const collect=()=>{
  const saved={...d.saved}
  if(selected)delete saved[work.id]
  else saved[work.id]={title:work.title,artist:work.artist,date:localDateKey()}
  saveArts({saved})
 }
 const saveLayout=()=>{
  if(!upload){if(editFrame(i,draft))discard();return}
  const latest=artsSnapshot()
  const saved={...latest.saved}
  if(latest.custom[i]&&!confirm('교체하면 기존 작품을 사용한 액자 '+affected+'곳이 바뀌고 소장 기록 '+Number(Boolean(saved['custom-'+i]))+'건이 빠집니다. 계속할까요?'))return
  delete saved['custom-'+i]
  if(saveArts({custom:{...latest.custom,[i]:custom[i]},frames:{...latest.frames,[i]:{...latest.frames[i],...draft}},saved}))discard()
 }
 async function hangFile(e){
  const file=e.target.files?.[0];e.target.value='';if(!file)return
  setError('');setBusy(true)
  try{
   const src=await importPoster(file,{maxEdge:720,quality:.77})
   if(src.length>=600000)throw Error('파일을 더 작게 저장한 후 다시 선택해 주세요.')
   setUpload({id:'custom-'+i,src,title:file.name})
   change({custom:i})
  }catch(err){setError(err.message)}finally{setBusy(false)}
 }
 return <>
  <div {...touchProps} className="arts-print"><button aria-label="작품 확대 또는 축소" onClick={()=>zoom>1?fit():setZoom(1.95)} style={{width:zoom*100+'%'}}><img alt={work.title} src={printSource(work)}/></button></div>
  <h3>{work.title}</h3><small>{work.artist} · {work.src?'개인 전시':'현대 · 저택의 창작 연작'}</small>
  <p>{work.text}</p>
  {work.kind==='dream'&&inspect&&<p className="arts-note">유리문에 새겨진 초승달이 밝아졌습니다. 온실 가장 안쪽을 살펴보세요.</p>}
  <button disabled={!!draft} onClick={collect} aria-pressed={!!selected}>{selected?'컬렉션에서 빼기':'내 미술 컬렉션에 담기'}</button>
  <details><summary>작품과 액자 배치</summary>
   <div className="wall-preview">{Object.entries(frames).map(([n,f])=><img key={n} alt={hanging(+n,preview).title} style={{borderColor:['#b59556','#613c24','#546071'][f.style],transform:'translate('+((f.offset-1)*9)+'%,'+((1-f.height)*18)+'%)',outline:+n===i?'1px solid white':''}} src={printSource(hanging(+n,preview))}/>)}</div>
   <p>전체 액자 미리보기 · 선택한 작품의 위치와 테두리를 확인하세요.</p>
   {draft&&<><button disabled={busy} onClick={saveLayout}>배치 저장</button><button disabled={busy} onClick={discard}>취소</button></>}
   <label>전시할 작품<select disabled={!!upload} value={Number.isInteger(frame.custom)?'custom'+frame.custom:frame.work||''} onChange={e=>{
    const v=e.target.value
    change(v.startsWith('custom')?{custom:Number(v.slice(6))}:{work:v||null,custom:null})
   }}>
    <option value="">기본 전시 · 두 주제의 대표작은 매월 교체</option>
    {Object.entries(WORKS).map(([key,[name]])=><option key={key} value={key}>{name}</option>)}
    {Object.entries(d.custom).map(([key,v])=><option key={key} value={'custom'+key}>{v.title}</option>)}
   </select></label>
   <Options values={['황동','호두나무','청회색']} value={frame.style} onChange={style=>change({style})}/>
   <Options values={['위치 왼쪽','가운데','오른쪽']} value={frame.offset} onChange={offset=>change({offset})}/>
   <Options values={['낮게','기본 높이','높게']} value={frame.height} onChange={height=>change({height})}/>
   <label>좌우 미세 조정<input type="range" min="0" max="2" step="0.05" value={frame.offset} onChange={e=>change({offset:+e.target.value})}/></label>
   <label>높이 미세 조정<input type="range" min="0" max="2" step="0.05" value={frame.height} onChange={e=>change({height:+e.target.value})}/></label>
   <h3>내 작품 걸기</h3><label>작품명<input value={title} onChange={e=>setTitle(e.target.value)}/></label>
   <label>작가<input value={artist} onChange={e=>setArtist(e.target.value)}/></label>
   {d.custom[i]&&<p>이미지를 교체하거나 삭제하면 이전 작품은 컬렉션에서도 빠집니다.</p>}
   <label>이 액자에 등록할 이미지<input type="file" accept="image/jpeg,image/png,image/webp" onChange={hangFile} disabled={busy}/></label>
   {upload&&<p>새 작품을 미리 보고 있습니다. 위에서 배치 저장을 눌러 주세요.</p>}
   {busy&&<p>그림을 준비하고 있습니다.</p>}{error&&<p role="alert">{error}</p>}
   {d.custom[i]&&<button onClick={()=>{
    if(!confirm('액자 '+affected+'곳의 전시가 바뀌고 소장 기록 '+Number(Boolean(d.saved['custom-'+i]))+'건이 빠집니다. 삭제할까요?'))return
    discard()
    const custom={...d.custom},frames={...d.frames},saved={...d.saved};delete custom[i];delete saved['custom-'+i]
    for(const [n,f] of Object.entries(frames))if(f.custom===i)frames[n]={...f,custom:null}
    saveArts({custom,frames,saved})
   }}>이 자리에 올린 이미지 삭제</button>}
  </details>
 </>
}
function Pairing({books,d,heldBook,read}){
 const [id,setId]=useState(String(heldBook||d.choice?.book||books[0]?.id||''))
 const book=books.find(b=>String(b.id)===id)||books[0]
 const suggested=recommend(book),[index,setIndex]=useState(suggested),drink=DRINKS[index]
 const [note,setNote]=useState('')
 function serve(keep){
  if(!book)return
  const choice={title:book.title,book:String(book.id),drink:index}
  const ok=keep?appendRecord('pairings',book.title,drink.name,{choice}):saveArts({choice})
  if(!ok)return
  holdDrink(drink);setNote(keep?'취향 기록에 남겼습니다.':'소파 테이블에 책을 펼쳤습니다.')
 }
 return <><h3>책 한 권과 오늘의 잔</h3>
 {book?<label>책 고르기<select value={String(book.id)} onChange={e=>{
  setId(e.target.value);setIndex(recommend(books.find(b=>String(b.id)===e.target.value)));setNote('')
 }}>{books.map(b=><option value={b.id} key={b.id}>{b.title}</option>)}</select></label>:<p>서가에 책을 등록하면 음료를 추천해 드립니다.</p>}
 <div className="arts-drinks">{DRINKS.map((v,i)=><button key={v.name} onClick={()=>{setIndex(i);setNote('')}} aria-pressed={index===i}>
  <i style={{background:v.color}}/>{v.kind}{book&&i===suggested&&<small>추천</small>}</button>)}</div>
 <h3>{drink.name}</h3><p>{drink.garnish} · {drink.mood}</p>
 <div className="arts-options"><button className="primary" onClick={()=>book?serve(false):holdDrink(drink)}>한 잔 준비하기</button>
 {book&&<><button onClick={()=>serve(true)}>책과 함께 기록하기</button><button onClick={()=>read(book.id)}>책 읽기</button></>}
 <button onClick={()=>{holdDrink(null);saveArts({choice:null});setNote('테이블을 정리했습니다.')}}>정리하기</button></div>
 <p role="status">{note}</p>
 <details><summary>기존 북바 칵테일 메뉴</summary><BookBarMenu/></details></>
}
function Salon({d,start,seated,read,books}){
 const [note,setNote]=useState('')
 const [tableNotice,setTableNotice]=useState('')
 function placeTable(table){
  const [x,z]=TABLE_POSITIONS[table]
  if(playerNear(x,z,LOFT,1))return setTableNotice('지금 서 있는 자리입니다. 한 걸음 옆으로 이동해 주세요.')
  setTableNotice('')
  saveArts({table})
 }
 return <><h3>살롱의 음반</h3><Options values={PIECES} value={d.music} onChange={music=>saveArts({music,muted:false})}/>
 <h3>의상실</h3><Options values={CLOTHES} value={d.outfit} onChange={outfit=>saveArts({outfit})}/>
 <Options values={JEWELS} value={d.jewel} onChange={jewel=>saveArts({jewel})}/>
 <div className="arts-options"><button onClick={()=>{if(appendRecord('salon',PIECES[d.music],CLOTHES[d.outfit]+' · '+JEWELS[d.jewel]))setNote('오늘의 살롱을 기록했습니다.')}}>취향 기록에 남기기</button>
 <button onClick={()=>{holdDrink(DRINKS[1]);setNote('홍차를 준비했습니다. 소파에서 한 모금 마셔 보세요.')}}>홍차 준비</button>
 {!seated&&<button className="primary" onClick={()=>start('dance')}>한 곡 춤추기</button>}</div>
 <p role="status">{note}</p>
 {books.length>0&&<select aria-label="살롱에서 읽을 책" value="" onChange={e=>read(books.find(b=>String(b.id)===e.target.value).id)}>
 <option value="" disabled>살롱에서 읽을 책 고르기</option>{books.map(b=><option key={b.id} value={b.id}>{b.title}</option>)}</select>}
 <details><summary>테이블과 꽃병 배치</summary>
 <Options values={['소파 왼편','소파 오른편','남쪽 창가']} value={d.table} onChange={placeTable}/>
 {tableNotice&&<p role="status">{tableNotice}</p>}
 <Options values={['꽃병 가운데','오른쪽 가장자리','왼쪽 가장자리']} value={d.vase} onChange={vase=>saveArts({vase})}/></details></>
}
function Folios({d}){
 return <><p>책상의 위쪽과 옆, 여섯 자리에 사물을 띄울 수 있습니다.</p>
  {d.objects.map((v,i)=><label key={i}>{i%2?'높은 자리':'낮은 자리'} {Math.floor(i/2)+1}
   <select value={v} onChange={e=>{const objects=[...d.objects];objects[i]=Number(e.target.value);saveArts({objects})}}>
    {['비우기','펼친 책','황동 고리','유리 달','검은 주사위'].map((s,j)=><option key={s} value={j}>{s}</option>)}
   </select></label>)}</>
}
const guide={
 '살롱 곡선 계단':['붉은 융단을 따라 올라가면 살롱의 마루가 나옵니다.'],
 '유리 다리':['유리 아래로 정원을 내려다보며 온실과 중층 갤러리 사이를 건너 보세요.'],
 '아치 회랑':['아치 너머 서쪽은 살롱, 동쪽은 발레 연습실입니다.'],
 '스튜디오 복도':['서쪽의 발레 연습실과 동쪽의 운동실을 잇는 복도입니다.'],
 '실내 온실':['첫 화단에는 계절마다 다른 꽃이 피고, 밤이면 잎맥 사이에 별이 맺힙니다.','plant-flower-0','plant-herb-0','plant-tropical-0'],
 '온실 회랑':['아이보리색 기둥을 따라 동쪽으로 가면 전망 벤치와 유리 다리가 나옵니다.','art-4','art-5'],
 '북바':['대리석 카운터에서 책과 어울리는 음료를 골라 보세요.','pair'],
 '데뷔탕트 살롱':['북서쪽 옷장에서 옷을 고르고, 마루 한가운데에서 춤을 출 수 있습니다.','music','wardrobe','dance'],
 '발레 연습실':['거울 앞에서 네 동작을 연습합니다. 동쪽 복도는 운동실로 이어져요.','barre','scores'],
 '멀티 스포츠 스튜디오':['매트나 기구를 눌러 연습을 시작하세요. 암벽 앞에서는 두 코스 중 하나를 고를 수 있어요.','yoga','pilates','weights','stretch','climb'],
 '초현실주의 아틀리에':['어떤 문은 바닥의 작은 원 위에서만 보인다고 합니다.','clock','folio','frame','leave'],
 '그림 속 정원':['그림의 뒷면에는 들어온 곳으로 돌아가는 문이 있습니다.','back'],
 '중층 갤러리':['유리 다리 끝에서 남쪽으로 이어진 복도를 따라가면 발레실에 닿습니다.','art-6','art-7'],
}
function Guide({zone,d,walk,seated,open,go}){
 const [text,...ids]=guide[zone]||['북바 앞에 두 개의 작은 전시가 열렸습니다. 중앙 홀 남쪽 난간에 난 길은 살롱으로 이어집니다.','art-0','art-1','art-2','art-3']
 if(zone==='실내 온실'&&d.unlocked)ids.push('glass')
 return <><h3>{zone}</h3><p>{text}</p>
 {!seated&&ids.length>0&&<div className="arts-options">{ids.map(id=><button key={id} onClick={()=>walk(id)}>{station(id)?.label||({'plant-flower-0':'첫 화단','plant-herb-0':'허브 화분','plant-tropical-0':'열대 식물'})[id]}</button>)}</div>}
 {!seated&&WALK_LINKS[zone]&&<><h3>걸어서 둘러보기</h3><div className="arts-options">{WALK_LINKS[zone].map(id=>
  <button key={id} onClick={()=>go(walkDestination(id))}>{ROOMS[id]?.[0]||({conservatory:'실내 온실',arcade:'온실 회랑',grandStair:'중앙 홀 상부'})[id]}</button>
 )}</div></>}
 {zone==='북바'&&<button className="primary" onClick={()=>open('pair')}>북바 메뉴 펼치기</button>}
 {zone==='데뷔탕트 살롱'&&<button onClick={()=>open('music')}>살롱 음악과 의상</button>}
 {zone==='실내 온실'&&<div className="arts-options"><button onClick={()=>open('field')}>온실 도감</button>{!seated&&<button onClick={()=>go({x:0,z:-33,level:7.2})}>별문 옆으로 걸어 대온실 가기</button>}</div>}
 {zone==='실내 온실'&&d.unlocked&&<p className="arts-note">온실 북쪽 끝에 유리문이 나타났습니다.</p>}
 <div className="arts-options"><button onClick={()=>open('book')}>내 취향 기록</button><button onClick={()=>saveArts({muted:!d.muted})}>{d.muted?'공간 소리 켜기':'공간 소리 끄기'}</button></div>
 </>
}
export default function ArtsPanel({id,zone,season,time,weather,books,heldBook,read,close,jump,open,seated,third}){
 const d=useSyncExternalStore(subscribeArts,artsSnapshot,artsSnapshot)
 const spot=plantStops.find(p=>p.id===id),live=id==='live'
 const box=useRef()
 useEffect(()=>{box.current?.focus();if(box.current)box.current.scrollTop=0},[id])
 function start(kind,course){
  if(seated)return
  if(kind==='dance'&&d.music==='silence')saveArts({music:'waltz'})
  startPerformance(kind,course);third();open('live')
 }
 const walk=target=>{
  close()
  requestAnimationFrame(()=>window.dispatchEvent(new CustomEvent('arts-object',{detail:target})))
 }
 const go=point=>{
  close()
  requestAnimationFrame(()=>window.dispatchEvent(new CustomEvent('arts-walk',{detail:point})))
 }
 if(live)return <StudioSession close={close} rest={()=>{
  const [,,x,z]=ART_SEATS.find(s=>s[0]==='movement-seat')
  go({x,z:z-1.17,level:LOFT})
 }}/>
 const field=id==='field'||exhibits[id],gardenGuide=id==='guide'&&inGarden(zone)
 const title=field?(exhibits[id]?.name||'내 관찰 기록'):gardenGuide?'온실 도감':spot?'온실 관찰일지':id.startsWith('art-')?SLOTS[Number(id.slice(4))][1]:station(id)?.label||({guide:'취향 수첩',book:'내 취향 기록',table:'살롱의 작은 찻상'})[id]||zone
 return <div className="arts-curtain" onClick={e=>{if(e.target===e.currentTarget)close()}}>
 <section className="arts-panel" ref={box} role="dialog" aria-label={title} aria-modal="true" tabIndex={-1}><SheetHandle/>
  <header><div><small>{field||gardenGuide?'THE PECULIAR CONSERVATORY':'HOUSE OF ARTS & PLEASURES'}</small><h2>{title}</h2></div><button aria-label="취향 창 닫기" onClick={close}>×</button></header>
  {d.error&&<p role="alert">{d.error}</p>}
  {field?<FieldBook {...{id,d,open,time,weather,close,books,read,zone}} season={resolvedSeason(season)}/>:gardenGuide?<FieldGuide {...{d,zone,open,jump,go,seated,time}} season={resolvedSeason(season)}/>:id==='guide'?<Guide {...{zone,d,walk,seated,open,go}}/>:id==='book'?<Scrapbook/>:
   spot?<Specimen spot={spot} d={d} season={resolvedSeason(season)} time={time}/>:id.startsWith('art-')?<Picture d={d} i={Number(id.slice(4))} inspect/>:
   id==='pair'?<Pairing {...{books,d,heldBook,read}}/>:['music','wardrobe','dance','table'].includes(id)?<Salon {...{d,start,seated,read,books}}/>:
   id==='scores'?<><h3>연습실의 노트 · 발레의 어휘</h3><p>플리에는 무릎을 굽히는 동작, 탄뒤는 발끝을 바닥을 따라 길게 뻗는 동작입니다. 소테는 뛰어올랐다가 다시 내려앉는 동작입니다.</p>
    <h3>그림 속의 리듬</h3><p>황동 바의 수평선과 무용수의 기울어진 허리를 번갈아 바라보세요. 비어 있는 마루의 대각선이 다음 동작을 암시합니다.</p>
    {books.filter(b=>/발레|무용|예술|미술/.test(b.title+b.category)).map(b=><button key={b.id} onClick={()=>read(b.id)}>{b.title} 읽기</button>)}</>:
   id==='climb'?<><p>빛나는 홀드를 따라 왼쪽, 가운데, 오른쪽을 선택해 꼭대기까지 올라갑니다.</p>{COURSES.map((c,i)=><button key={i} onClick={()=>start('climb',i)}>{c.name} · {c.route.length}개 홀드</button>)}</>:
   EXERCISES[id]?<><p>{id==='barre'?'피아노에 맞춰 플리에, 탄뒤, 소테, 회전을 연습합니다. 버튼이 밝아질 때마다 탭하거나 스페이스를 누르세요.':'한 세트를 마치면 운동 달력에 자동으로 기록됩니다.'}</p><button className="primary" onClick={()=>start(id)}>{EXERCISES[id]} 시작</button></>:
   id==='glass'&&d.unlocked?<><p>유리 너머로 뒤집힌 달과 공중에 멈춘 책이 보입니다.</p><button className="primary" onClick={()=>{saveArts({visited:true});jump('atelier')}}>유리문 열고 들어가기</button></>:
   id==='leave'?<button onClick={()=>jump('glassReturn')}>온실로 돌아가기</button>:
   id==='frame'||id==='door'?<><p>그림의 수평선이 발끝까지 길어집니다.</p><button onClick={()=>{saveArts({inside:true});jump('canvas')}}>그림 속 정원으로</button></>:
   id==='back'?<button onClick={()=>jump('frameReturn')}>액자 밖으로 나오기</button>:
   id==='folio'?<Folios d={d}/>:id==='moon'?<><p>밤에만 열리는 작은 서랍에 달 한 조각이 있습니다.</p><button onClick={()=>{saveArts({objects:[3,...d.objects.slice(1)]});close()}}>공중 서가에 달 띄우기</button></>:
   <><p>시곗바늘의 방향에 따라 꽃잎 모양이 바뀝니다.</p><Options values={['물결','거꾸로 흐르는 시간','꽃 피우기']} value={d.clock} onChange={clock=>{saveArts({clock});close()}}/></>}
  {!['guide','book'].includes(id)&&<footer><button onClick={()=>open('guide')}>{inGarden(zone)?'온실 산책 안내':'취향 수첩'}</button><button onClick={close}>공간으로 돌아가기</button></footer>}
 </section></div>
}
