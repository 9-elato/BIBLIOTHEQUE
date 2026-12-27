import {FLIGHT_REALMS} from './discoveries.js'
import {SheetHandle} from '../mobile/SheetHandle.jsx'
import React,{useEffect,useRef,useState} from 'react'
import {TIME_CHOICES} from '../natureMood.js'
import {resolvedSeason,WEATHER_CHOICES} from '../seasonPalette.js'
import {drinkRecipe,holdDrink} from '../cafeDrink.js'
import {SEATS} from '../seating.js'
import {atticCentre,MANOR_STOPS,REALMS,stopById} from './atlas.js'
import {collect,saveDream,TREASURES,lockHint,destinations,knowsCastle} from './discoveries.js'
import {useDream} from './DreamControls.jsx'
import Observation from './Observation.jsx'

const chapters={
 '마법의 식물':'잎의 뒷면에서 가장 작은 기공을 찾는다. 밤사이 모인 빛이 이슬이 되어 떨어지기 전에.',
 '용의 언어':'두 번 짧게, 한 번 길게. 먼 계곡의 용은 안부를 물을 때 별을 이렇게 깜박인다.',
 '별자리 항해':'남색 책을 펼쳐 놓고 눈을 감으면 다음 장이 발아래로 펼쳐진다. 책은 문이기도 하다.',
 '구름 건축':'하늘다리의 돌은 발자국을 기억한다. 한 번 건넌 뒤에는 다락의 블랙홀에서도 구름 정원으로 갈 수 있다.',
 '오래된 주문':'잊어버린 이름은 은박 종이 사이에 끼워 놓는다. 언젠가 그 주인이 책장을 넘길 때까지.'
}
const terraceIds=['fieldScope','dial','tea','starDoor'],tentIds=['atlas','starDoor']
const title={retry:'길을 준비하지 못했습니다',guide:'별길 수첩',note:'다락의 일기'}
const hints={
 tower:'“계단에 오르기 전, 탁자에 펼쳐 둔 일지를 한 장 읽어 보겠니?”',
 lab:'연금술사의 잉크는 붉은 꽃잎과 푸른 이슬을 만나면 보랏빛 새벽으로 변한다.',
 summit:'북쪽에 문이 하나 있다. 검은 고리 안으로 잉크가 빨려 들어간다.',
 bridge:'구름 너머에 성의 깃발이 펄럭인다. 다리 중간에서 꽃향기가 난다.',
 castle:'작은 용이 돌계단 쪽을 바라본다. 금속이 햇빛에 반짝인다.',
 rock:'비늘 한 조각을 따라 다리 끝까지 가면 그 주인을 만날 수 있을까?',
 valley:'잠들었던 수호자가 눈을 뜬다. 발톱 옆 작은 보물함에는 비늘 모양 홈이 있다.'
}
function clue(realm,s,zone){
 if(realm==='tower'&&s.found.includes('journal'))return '일지의 잉크가 손끝에 묻었다. 나선계단을 올라 관측실 북쪽 문을 찾아보자.'
 if(realm==='castle'&&s.found.includes('key'))return '열쇠가 미세하게 떨린다. 성을 지나 다리 끝에서 물소리가 들린다.'
 if(realm==='valley'&&s.found.includes('feather'))return '수호자 라이트퓨리이 고개를 든다. 등에 올라 계곡을 돌아볼까?'
 if(realm)return hints[realm]||REALMS[realm].description
 if(zone==='별빛 텐트 통로')return '벽에 걸린 지도가 희미하게 떨린다. 반대편 검은 소용돌이로 바람이 지나간다.'
 if(zone==='별빛 테라스')return '소파에 앉아 하늘을 올려다보거나 작은 망원경을 옮겨 별을 찾아보자.'
 if(knowsCastle(s))return '서쪽 지붕 정원에서 벤치를 지나 끝까지 걸어가자. 담쟁이 아래 검은 고리를 따라 빛이 흐른다.'
 if(s.found.includes('star'))return '서쪽 지붕 정원의 황동 망원경으로 서쪽 하늘을 확대해 보자.'
 return '맑은 밤 다락 데이베드에 누워 천창을 바라보자. 평소에는 보이지 않던 별이 반짝일지도 모른다.'
}
function WalkGuide({realm,zone,walk,seated}){
 const map=REALMS[realm],roof=zone==='서쪽 지붕 정원',tent=zone==='별빛 텐트 통로',terrace=zone==='별빛 테라스'
 const scope=stopById(null,'roofScope')
 const here=map?.stops||MANOR_STOPS.filter(p=>roof?p.level===7.8:tent?tentIds.includes(p.id):terrace?terraceIds.includes(p.id):p.level===10.6&&!terraceIds.includes(p.id)&&p.id!=='atlas')
 const seats=map?map.seats||[]:SEATS.filter(p=>roof?p.id.startsWith('roof-'):tent?false:terrace?p.id.startsWith('terrace-'):p.id.startsWith('attic-'))
 if(seated)return <p>일어나면 주변의 물건까지 걸어갈 수 있습니다.</p>
 return <>
 <h3>근처로 걸어가기</h3>
 <p className="dream-sub">도착하면 화면의 동작 버튼이나 E를 누르세요.</p>
 <div className="dream-grid">
 {seats.map(p=><button key={p.id} onClick={()=>walk({...p.entry,level:p.level,lookAt:p.anchor})}>{p.label}{p.id.startsWith('roof-reading-')?(p.id.endsWith('0')?' · 서쪽':' · 동쪽'):''}</button>)}
 {here.map(p=><button key={p.id} onClick={()=>walk({...p.at,level:p.level,lookAt:p})}>{p.name}</button>)}
 {!map&&!tent&&!terrace&&<button onClick={()=>walk(roof?{x:atticCentre,z:-.4,level:10.6}:{...scope.at,level:scope.level,lookAt:scope})}>{roof?'계단으로 다락 침대까지':'계단으로 지붕 망원경까지'}</button>}
 {!map&&!roof&&<button onClick={()=>walk({x:atticCentre,z:tent?4.34:8,level:10.6})}>{tent?'다락방으로':'텐트 통로로'}</button>}
 </div>
 {!map&&<p className="dream-sub">다락 계단 중간에서 북쪽으로 내려가면 서쪽 지붕 정원입니다. 지도 3층에서도 이동할 수 있습니다.</p>}
 </>
}
function Climate({state,realm}){
 return <>{(['paris','cuba'].includes(realm)?[[realm,REALMS[realm].name]]:[['fantasy','탑과 판타지 세계'],['cosmic','우주의 서재와 행성']]).map(([key,name])=><fieldset key={key}><legend>{name}</legend>
 <div className="dream-grid">
 {[['time','시간',TIME_CHOICES],['weather','날씨',WEATHER_CHOICES]].map(([field,label,options])=><label key={field}>{label}
 <select value={state.climate[key][field]} onChange={e=>saveDream({climate:{...state.climate,[key]:{...state.climate[key],[field]:e.target.value}}})}>
 <option value="inherit">도서관과 같게</option>
 {options.map(([v,n])=><option key={v} value={v}>{n.split(' · ')[0]}</option>)}
 </select></label>)}
 </div></fieldset>)}
 <p>다락방과 지붕 정원, 유리 돔은 도서관 설정을 따릅니다. 계절은 모든 공간에서 이어집니다.</p></>
}
function Notes({s,edit}){
 const [draft,write]=useState(s.note),[saved,done]=useState(false)
 if(!edit)return <p style={{whiteSpace:'pre-wrap'}}>{s.note||'다락의 책상 의자에 앉으면 이곳에 일기를 남길 수 있습니다.'}</p>
 return <><textarea aria-label="다락의 일기" value={draft} maxLength={1600} placeholder="오늘 처음 본 별에 이름을 붙인다면…" onChange={e=>{write(e.target.value);done(false)}}/>
 <button onClick={()=>done(saveDream({note:draft}))}>{saved?'저장했습니다':'일기 저장'}</button></>
}
function Records({s,display=false}){
 return <>{display&&<p>진열장에 올릴 기념품을 여섯 개까지 골라 주세요.　{s.display.length} / 6</p>}
 {!s.found.length&&<p>처음 발견한 별과 물건이 이곳에 기록됩니다.</p>}
 {s.found.map(k=>{
 const [name,line]=TREASURES[k],shown=s.display.includes(k)
 return <article key={k}><strong>✧ {name}</strong><p>{line}</p>
 {display&&<button aria-pressed={shown} disabled={s.display.length>=6&&!shown} onClick={()=>saveDream({display:shown?s.display.filter(x=>x!==k):[...s.display,k]})}>{shown?'진열장에서 내리기':'진열하기'}</button>}</article>
 })}
 {!display&&<><h3>다락의 일기</h3><Notes s={s}/></>}</>
}
function Atlas({s}){
 return <><p>다시 돌아올 길을 잊지 않도록 발자국이 닿은 곳만 잉크로 남겼다.</p>
 <ol><li>상상의 다락방</li>{s.visited.map(k=><li key={k}>{REALMS[k].name}</li>)}</ol>
 <p>{s.bridge?'구름 정원으로 가는 블랙홀이 열려 있습니다.':'아직 보이지 않는 길이 별빛 속에 잠들어 있습니다.'}</p></>
}
function AirGuide({realm}){
 return <p>현재 {REALMS[realm]?.name} · {FLIGHT_REALMS.filter(id=>id!==realm).map(id=>REALMS[id].name).join(' / ')}. 자동 비행은 섬 입구에 착륙합니다. 자유 비행은 빈 땅을 찾거나 출발점으로 돌아올 수 있어요. 저택 상공으로 건너가면 귀환 지점은 정원입니다.</p>
}
function OrbitStudy({realm,s}){
 const [n,set]=useState(0)
 const [label,choices,goal,answer]={
  luna:['화성 기지의 태양 전지판을 햇빛에 맞추세요. 목표 각도 45°',['0°','15°','30°','45°','60°'],3,'감자 온실에 전력이 들어왔다'],
  rings:['아르테미스의 두 기압계를 맞추세요. 돔 안쪽은 26 kPa',['18','22','26','30','34'].map(k=>k+' kPa'),2,'기압이 같아져 연결 통로가 열렸다'],
  storm:['에리드의 메아리를 따라 5번의 맥동을 맞추세요.',['1회','2회','3회','4회','5회'],4,'암석 사이에서 같은 울림이 되돌아왔다']
 }[realm]
 return <section><label>{label}<input type="range" min="0" max="4" value={n} aria-valuetext={choices[n]} onChange={e=>set(+e.target.value)}/></label>
 <output>{choices[n]}</output>
 <svg viewBox="0 0 180 46" width="180" style={{display:'block',margin:'0 auto'}} aria-hidden="true">
 {[goal,n].map((v,i)=><g key={i} stroke={i?'#81522e':'#b5a48e'} fill="none" strokeWidth={i?2:4}>
 {realm==='luna'?<path transform={'rotate('+(-v*15)+' 90 40)'} d="M86 34h52v6H86z M98 34v6m12-6v6m12-6v6"/>:
 realm==='rings'?<path d={'M30 '+(38-8*v)+'h120'}/>:<polyline points={Array.from({length:151},(_,x)=>(15+x)+','+(23+15*Math.sin(x*(v+1)*Math.PI/75))).join(' ')}/>}
 </g>)}</svg>
 <button disabled={n!==goal} onClick={()=>saveDream({observations:{...s.observations,[realm]:answer}})}>관측 기록하기</button>
 {s.observations?.[realm]&&<p>{s.observations[realm]} · 기록됨</p>}</section>
}
function Guide({s,...props}){
 const [tab,select]=useState('길잡이')
 return <><div className="dream-tags">{['길잡이','발견 기록','발자취','시간과 날씨'].map(k=><button key={k} aria-pressed={tab===k} onClick={()=>select(k)}>{k}</button>)}</div>
 {tab==='길잡이'?<><p className="dream-clue">{clue(props.realm,s,props.zone)}</p>{s.firstPath&&<small>첫 단서 · {s.firstPath}</small>}
 {knowsCastle(s)&&!s.found.includes('star')&&<><label><input type="checkbox" checked={!!s.starReminder} onChange={e=>saveDream({starReminder:e.target.checked})}/>놓친 밤 장면 안내</label>{s.starReminder&&<p>다락 침대에서 맑은 밤까지 잠든 뒤 천창을 바라보세요.</p>}</>}
 {Object.entries(s.observations||{}).map(([k,v])=><p key={k}>{REALMS[k].name} · {v}</p>)}
 {s.found.includes('feather')&&FLIGHT_REALMS.includes(props.realm)&&<AirGuide realm={props.realm}/>}
 {!props.seated&&s.found.includes('feather')&&FLIGHT_REALMS.includes(props.realm)&&<button className="dream-gold" onClick={props.fly}>용을 불러 비행하기</button>}<WalkGuide {...props}/></>:tab==='시간과 날씨'?<Climate state={s} realm={props.realm}/>:tab==='발자취'?<Atlas s={s}/>:<Records s={s}/>}</>
}
function Alchemy(){
 const [mix,add]=useState([]),success=mix.includes(0)&&mix.includes(1)
 return <><p>가장 이른 새벽의 색을 만들자. 푸른 이슬에 무슨 빛을 더할까?</p>
 <div className="dream-tags">{['푸른 이슬','붉은 꽃잎','금빛 씨앗'].map((k,i)=><button key={k} aria-pressed={mix.includes(i)} onClick={()=>add(mix.includes(i)?mix.filter(x=>x!==i):[...mix.slice(-1),i])}>{k}</button>)}</div>
 {mix.length===2&&(success?<button onClick={()=>collect('elixir')}>보랏빛 새벽 담기</button>:<p>햇빛이 너무 들어갔다. 다른 재료를 골라 보자.</p>)}</>
}
function LocalStory({p,s,season,read,walk,fly}){
 const [page,open]=useState('용의 언어'),[msg,tell]=useState('')
 const {kind,id}=p
 if(kind==='planter')return <p>잎사귀를 살짝 문지르자 레몬밤 향이 난다. 잎맥 사이에 숨어 있는 작은 글씨를 옮겨 적어 보자.</p>
 if(kind==='plate')return <><p>여섯 별 아래 ‘용의 꼬리를 성문에 맞출 것’이라고 새겨져 있다.</p>
 {knowsCastle(s)?<strong>별자리판이 서쪽의 문과 나란히 빛난다.</strong>:s.found.includes('chart')?<button onClick={()=>collect('castle','별자리판')}>용자리 관측도를 별자리판과 포개기</button>:<p>금빛 책등 뒤에 숨긴 관측도를 찾거나 황동 망원경에서 용자리를 그려 보자.</p>}</>
 if(kind==='scope')return <Observation state={s} id={id}/>
 if(kind==='orb')return s.orb?<Observation orb state={s}/>:<><p>유리 안에서 먼 구름이 흐릅니다.</p><button onClick={()=>saveDream({orb:true})}>구슬을 문질러 보기</button></>
 if(id==='folio')return s.shelf?<p>책장이 안쪽으로 돌아가며 유리 돔으로 가는 좁은 길이 드러났다.</p>:<button onClick={()=>saveDream({shelf:true})}>금빛 책등 당기기</button>
 if(kind==='case')return <Records s={s} display/>
 if(kind==='atlas')return <Atlas s={s}/>
 if(kind==='starDoor')return <button onClick={()=>walk({x:atticCentre,z:11.77,level:10.6})}>테라스로 나가기</button>
 if(kind==='wizard')return <><p>“아, 그 반짝임을 따라왔구나. 오래전 헤어진 친구가 아직도 신호를 보내는 모양이야.”</p>
 <button onClick={()=>tell(s.found.includes('journal')?'“위층 작업실을 지나 관측실 북쪽 문을 열어 보렴. 다리가 나타날 거야.”':'“가운데 있는 내 일지를 읽어 보렴. 잉크가 손끝에 묻어야 꼭대기 문이 열린단다.”')}>가장 높은 방에 대해 묻기</button>
 <button onClick={()=>tell('“떠 있는 남색 책을 열면 우주의 서재야. 읽고 돌아올 자리에 책갈피를 남겨 줄게.”')}>떠 있는 책에 대해 묻기</button><p>{msg}</p></>
 if(kind==='alchemy')return <Alchemy/>
 if(kind==='hatchling')return <><p>작은 용이 손끝에 코를 비빈다.</p><button onClick={()=>tell(id==='young'?'“라이트퓨리은 오래전부터 저 동굴에서 섬을 지켰어. 먼저 이름을 물어봐.”':'“돌계단 위 열쇠를 챙겨. 꽃의 섬과 천문대를 지나 검은 바위로 오면 내 집이 보여.”')}>루미에게 길 묻기</button><p>{msg}</p></>
 if(kind==='dragon')return <>
 <p>“밤마다 천창에 작은 불빛을 보냈지. 언젠가 누군가 먼 길을 따라와 친구의 소식을 들려줄 거라고 믿었거든.”</p>
 {s.found.includes('feather')&&<><p>“이솔과 나는 흩어진 섬들을 별빛으로 이었단다. 저기 날아오는 건 내 오랜 벗이야. 등에 올라 우리가 지켜 온 길을 돌아보겠니?”</p>
 <AirGuide realm="valley"/><button onClick={fly}>용의 등에 올라 섬으로 비행하기</button></>}
 </>
 if(kind==='chest')return s.found.includes('key')?<p>성에서 가져온 열쇠가 꼭 들어맞는다.</p>:<p>비늘 모양 자물쇠다. 공중성 계단에서 열쇠를 찾아보자.</p>
 if(kind==='books'||id==='drifter')return <><div className="dream-tags">{Object.keys(chapters).map(k=><button key={k} aria-pressed={page===k} onClick={()=>open(k)}>{k}</button>)}</div><p className="dream-clue">{chapters[page]}</p></>
 if(kind==='book')return <p>한 장 넘길 때마다 손끝에서 별가루가 쏟아진다. 마지막 장에는 검푸른 창이 그려져 있다.</p>
 if(kind==='orrery'||kind==='spring'){
 const [key,label]=id==='shutter'?['openDome','돔']:id==='dial'?['roofLight','테라스 난간등']:id==='spring'?['fountain','분수']:['spin','천체 모형']
 return <button onClick={()=>saveDream({[key]:s[key]===false})}>{label} {id==='shutter'?(s[key]?'닫기':'열기'):s[key]===false?'켜기':'끄기'}</button>
 }
 if(kind==='table'||kind==='tea'){
 const [tea,dessert]=({spring:['벚꽃 홍차','딸기 타르트'],summer:['복숭아 아이스티','레몬 마들렌'],autumn:['밤 홍차','무화과 스콘'],winter:['핫초콜릿','생강 쿠키']})[resolvedSeason(season)]||['별꽃 홍차','버터 쿠키']
 return <>{kind==='table'&&<button onClick={read}>읽을 책 고르기</button>}<button onClick={()=>{holdDrink(drinkRecipe({name:tea},tea.includes('아이스')?'iced':'hot'));tell(tea+' 잔을 들었습니다. 자리에 앉아 한 모금 마셔 보세요.')}}>{tea} 따르기</button><button onClick={()=>tell(dessert+' 한 입. 은은한 단맛이 남는다.')}>{dessert} 맛보기</button><p>{msg}</p></>
 }
 if(kind==='stone')return <p>이미 발을 디딘 섬의 문양만 빛난다. 새로운 섬으로는 다리를 따라 걸어가자.</p>
 if(kind==='journal')return <p>‘오늘도 용의 안부를 받았다. 꼭대기 문을 여는 데에는 이 일지의 잉크 한 방울이면 충분하다.’</p>
 if(kind==='window')return <p>창에 손끝을 대니 세 개의 궤도 위로 책갈피가 열린다.</p>
 return null
}
import StoryActions,{hasStory} from './StoryActions.jsx'
export default function DreamPanel({ride,id,teleport,zone,season,seated,enter,close,read,fly}){
 const s=useDream(),{realm,origin}=teleport
 const p=stopById(realm,id),hint=lockHint(id,s),token=id==='chest'&&s.found.includes('key')?'compass':p?.token
 const buttons=destinations(realm,id,origin,s)
 const root=useRef()
 useEffect(()=>{root.current.focus()},[])
 function walk(goal){
  close()
  requestAnimationFrame(()=>window.dispatchEvent(new CustomEvent('dream-walk',{detail:goal})))
 }
 return <div className="dream-curtain" onClick={e=>{if(e.currentTarget===e.target)close()}}>
 <section className="dream-panel" ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="dream-title"><SheetHandle/>
 <header><div><small>✧　{REALMS[realm]?.name||zone}</small><h2 id="dream-title">{p?.name||title[id]}</h2></div><button aria-label="별길 창 닫기" onClick={close}>×</button></header>
 {id==='retry'&&<p>현재 위치에 그대로 있습니다. 연결 상태를 확인한 뒤 문이나 계단을 다시 선택해 주세요.</p>}
 {id==='guide'?<Guide {...{realm,s,zone,seated,walk,fly}}/>:id==='note'?<Notes s={s} edit/>:hasStory(id)?<StoryActions id={id} ride={ride}/>:p&&<LocalStory {...{p,s,season,read,walk,fly}}/>}
 {id==='sample'&&['luna','rings','storm'].includes(realm)&&<OrbitStudy realm={realm} s={s}/>}
 {hint&&<p className="dream-clue">{hint}</p>}
 {token&&(s.found.includes(token)?<p className="dream-clue">✧ {TREASURES[token][0]}<br/>{TREASURES[token][1]}</p>:<button className="dream-gold" onClick={()=>collect(token)}>{id==='keeper'?'수호자의 이름 묻기':id==='chest'?'열쇠로 열기':id==='journal'?'일지에 손을 얹고 읽기':TREASURES[token][0]+' 기록하기'}</button>)}
 {buttons.map(to=><button className="dream-gold" key={to} onClick={()=>enter(id,to)}>{REALMS[to]?.name||{folio:'다락 책장',ivyDoor:'서쪽 지붕 정원',starDoor:'별빛 테라스',literaryShelf:'문학과 여행 서가',snowWardrobe:'탈의실'}[to]}　→</button>)}
 {s.unsaved&&<p role="alert">기록을 저장하지 못했습니다. 현재 방문 중에는 기록이 유지됩니다.</p>}
 </section></div>
}
