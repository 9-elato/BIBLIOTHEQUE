import {db} from './backend.js'
import {Brand,ManorSky,manorArt} from './ManorDoor.jsx'
import {qualityChoice,setQualityChoice} from './useGraphicsQuality.js'
import {lastVisit,HALL} from './arrival.js'
import {readArchive} from './libraryArchive.js'
import React,{lazy,Suspense,useCallback,useEffect,useRef,useState,useSyncExternalStore} from 'react'
import {CHARACTER_PROFILES,characterProfile} from './avatarCharacters.js'
import {transportFor,VEHICLES} from './transportLayout.js'
import {recordStorage,recordAccount} from './recordStorage.js'
import {BOOT_TASKS,bootProgress,storedJourney,chooseJourney} from './journeyState.js'
import {updateInterface,interfaceSnapshot,subscribeInterface,reducedMotion} from './interfacePreferences.js'
import InterfaceSettings from './InterfaceSettings.jsx'

const LaunchScene=lazy(()=>import('./LaunchScene.jsx'))

let enginePromise
const loadEngine=()=>enginePromise??=import('./main.jsx')
class LaunchBoundary extends React.Component{
 state={error:null}
 static getDerivedStateFromError(error){return {error}}
 componentDidCatch(error){this.props.onError(error)}
 render(){return this.state.error?null:this.props.children}
}

import {shelfWithEdits} from './personalShelf.js'
import {recentBook} from './recentBook.js'
function RecentBook({initialBooks}){
 let title
 try{
  const id=recentBook()
  if(id){
   const rows=recordAccount()?shelfWithEdits(initialBooks||[]):initialBooks?.length?initialBooks:JSON.parse(localStorage.getItem('virtual-library-v1')||'[]')
   title=rows.find(b=>String(b.id)===id)?.title
  }
 }catch{}
 return <small>{recordAccount()?'개인 서가 동기화':'이 브라우저에 저장'}{title?' · 최근 '+title.slice(0,26):''}</small>
}
export default function GameLaunch({session,startup,quick=false}){
 const [reading,setReading]=useState(quick),[scene,setScene]=useState(null)
 const [stage,setStage]=useState('boot'),[engine,setEngine]=useState(null),[tasks,setTasks]=useState([]),[error,setError]=useState(''),[saved,setSaved]=useState(null),[recordsReady,setRecordsReady]=useState(false),[character,setCharacter]=useState('ghost'),[preview,setPreview]=useState(''),[rotation,setRotation]=useState(0),[worldVisible,setWorldVisible]=useState(false),[slow,setSlow]=useState(false)
 const [initialBooks,setInitialBooks]=useState(null),[walk,setWalk]=useState('third'),[quality,setQuality]=useState(qualityChoice)
 const arrival=useRef(null)
 const [entryKey,setEntryKey]=useState(0)
 const heading=useRef(),intro=useRef(false),prefs=useSyncExternalStore(subscribeInterface,interfaceSnapshot,interfaceSnapshot)
 const mark=useCallback(id=>setTasks(old=>old.includes(id)?old:[...old,id]),[])
 const fail=useCallback(e=>setError(e?.message||String(e)),[])
 const worldFail=useCallback(e=>{
  const trip=arrival.current
  if(trip&&!trip.animate&&!trip.finished&&trip.spot!==HALL){
   trip.spot=HALL
   setWorldVisible(false)
   setEntryKey(key=>key+1)
  }else fail(e)
 },[fail])
 const characterReady=useCallback(id=>setPreview(id),[])
 const activeError=error||startup.error
 const done=[...tasks,...(engine&&scene?['engine']:[]),...(preview===character?['character']:[]),...(startup.ready&&recordsReady&&initialBooks?['records']:[])]
 const progress=bootProgress(done),profile=characterProfile(character)
 useEffect(()=>{
  let live=true
  loadEngine().then(module=>{if(live)setEngine(module)}).catch(e=>{if(live)fail(e)})
  return()=>{live=false}
 },[fail])
 useEffect(()=>{
  if(reading)return
  let live=true
  const img=new Image();img.src=matchMedia('(orientation: portrait)').matches?manorArt.portrait:manorArt.landscape
  img.decode().then(()=>{interfaceSnapshot();if(live)mark('presentation')}).catch(()=>{if(live)fail(Error('저택 배경 이미지를 불러오지 못했습니다.'))})
  import('./worldTools.js').then(module=>{if(live)setScene(module)}).catch(e=>{if(live)fail(e)})
  return()=>{live=false}
 },[reading,mark,fail])
 useEffect(()=>{
  if(!startup.ready)return
  let active=true
  async function prepare(){
   readArchive(recordStorage)
   setWalk(recordStorage.getItem('mll-walk-mode')==='first'?'first':'third')
   if(!db||session?.manor&&!session.manor.catalog){setInitialBooks([]);return}
   const {data,error}=await db.from('books').select('id,title,author,category,status,pages,color,year,rating,completed,publisher,translator,keywords').order('created_at',{ascending:true}).abortSignal(AbortSignal.timeout(20000))
   if(!active)return
   if(error)throw Error('기존 서가를 읽지 못했습니다. 연결을 확인하고 다시 시도해 주세요.')
   else setInitialBooks(data)
  }
  prepare().catch(e=>{if(active)fail(e)})
  return()=>{active=false}
 },[startup.ready,fail,session?.user?.id])
 useEffect(()=>{if(!startup.ready)return;try{const id=storedJourney(recordStorage);setSaved(id);setCharacter(id||'ghost');setRecordsReady(true)}catch{fail(Error('기기의 저장된 캐릭터를 읽을 수 없습니다. 브라우저 저장소 설정을 확인해 주세요.'))}},[startup.ready,fail])
 useEffect(()=>{if(!reading&&stage==='boot'&&progress===100&&!activeError){if(saved)enter(saved);else setStage('characters')}},[stage,progress,activeError,reading])
 useEffect(()=>{const id=requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}));return()=>cancelAnimationFrame(id)},[stage])
 useEffect(()=>{const lost=e=>fail(e.detail);window.addEventListener('library-launch-error',lost);return()=>window.removeEventListener('library-launch-error',lost)},[fail])
 useEffect(()=>{if(!['boot','entering'].includes(stage)||reading&&engine&&initialBooks&&recordsReady)return;setSlow(false);const timer=setTimeout(()=>setSlow(true),25000);return()=>clearTimeout(timer)},[stage,reading,engine,initialBooks,recordsReady])
 const enter=(id,hall=false)=>{
  try{
   chooseJourney(recordStorage,id);setSaved(id);setCharacter(id)
   intro.current=recordStorage.getItem('mll-journey-introduced')!=='true'
   recordStorage.setItem('mll-walk-mode',walk)
   setQualityChoice(quality)
   const animate=intro.current&&!hall&&!reducedMotion()&&!new URLSearchParams(location.search).has('share')
   arrival.current={animate,started:false,finished:false,spot:animate?[0,23,0,0]:intro.current||hall?HALL:lastVisit(recordStorage),end:()=>{
    if(intro.current)try{recordStorage.setItem('mll-journey-introduced','true')}catch(e){fail(e);return}
    arrival.current.finished=true;setStage('playing')
   }}
   scene.prepareWorldEntry();setWorldVisible(false);setStage('entering')
  }catch(e){fail(e)}
 }
 const worldReady=useCallback(()=>setWorldVisible(true),[])
 useEffect(()=>{
  if(stage!=='entering'||!worldVisible||activeError)return
  const run=arrival.current
  const timer=setTimeout(()=>{run.started=true;if(!run.animate)run.end()},reducedMotion()?0:450)
  // A stalled cinematic must never hold up an otherwise ready world.
  const skip=setTimeout(()=>{run.skip=true},13000)
  return()=>{clearTimeout(timer);clearTimeout(skip)}
 },[stage,worldVisible,activeError])
 const title=()=>{document.exitPointerLock?.();try{const id=storedJourney(recordStorage);setSaved(id);setCharacter(id||'ghost')}catch{}setWorldVisible(false);setStage('title')}
 const appMounted=['entering','playing'].includes(stage)&&engine
 const World=engine?.default
 if(reading&&!activeError){
  if(!World||!startup.ready||!recordsReady||!initialBooks)return <main className="game-launch manor-door"><ManorSky/><section className="manor-card" role="status">서가와 기록을 펼치고 있어요.{slow&&<button onClick={()=>location.reload()}>다시 불러오기</button>}</section></main>
  return <LaunchBoundary onError={fail}><World session={session} initialBooks={initialBooks} initialWelcome={false} onExplore={()=>setReading(false)}/></LaunchBoundary>
 }
 return <>
  {appMounted&&<div className={'journey-world '+(stage==='playing'?'journey-world-live':'')} inert={stage!=='playing'?true:undefined} aria-hidden={stage!=='playing'}><LaunchBoundary key={entryKey} onError={worldFail}><World session={session} scene={scene} arrival={arrival.current} initialBooks={initialBooks} launchBlocked={stage!=='playing'} onWorldReady={worldReady} onWorldError={worldFail} onReturnTitle={title} initialWelcome={intro.current}/></LaunchBoundary></div>}
  {stage==='entering'&&worldVisible&&arrival.current?.animate&&<button className="skip-arrival" onClick={()=>{arrival.current.skip=true}}>중앙 홀로 건너뛰기</button>}
  {(stage!=='playing'||activeError)&&<main className={'game-launch launch-'+stage+(worldVisible&&!activeError?' launch-departing':'')} style={{'--launch-font-scale':prefs.fontScale}} data-reduce-motion={reducedMotion()} aria-label="책 속의 세계로 입장">
   <ManorSky/>
   {['characters','settings'].includes(stage)&&<header className="launch-header"><span lang="fr">MA PETITE BIBLIOTHÈQUE</span></header>}
   <div className="launch-focus" ref={heading} tabIndex={-1} aria-label={{boot:'저택을 준비합니다',title:'메인 타이틀',characters:'캐릭터 전시장',settings:'설정',entering:'저택에 입장합니다'}[stage]}/>
   {['title','boot','entering'].includes(stage)&&<Brand/>}
   {stage==='title'&&<section data-saved={Boolean(saved)} className="launch-menu" aria-label="메인 메뉴"><RecentBook initialBooks={initialBooks}/>
    <button onClick={()=>{setRotation(0);setStage('characters')}}><span>NOUVEAU VOYAGE</span><small>{saved?'다른 캐릭터와 새 여정':'당신의 캐릭터를 만나기'}</small></button>
    <button disabled={!saved} onClick={()=>enter(saved)}><span>REPRENDRE</span><small>{saved?characterProfile(saved).name+'와 이어가기':'아직 시작한 여정이 없습니다'}</small></button>
    {saved&&<button onClick={()=>enter(saved,true)}>중앙 홀에서 시작</button>}
    <button onClick={()=>setStage('settings')}><span>RÉGLAGES</span><small>소리 · 화면 · 조작</small></button>
    {new URLSearchParams(window.location.search).has('share')&&<p>입장 후 공유받은 목록의 계정·공유 화면을 엽니다.</p>}
   </section>}
   {!reading&&engine&&!appMounted&&<div className={stage==='characters'?'launch-exhibit':'launch-preload'} aria-hidden={stage!=='characters'}><LaunchBoundary onError={fail}><Suspense fallback={<p className="launch-preview-wait">전시대를 준비합니다…</p>}><LaunchScene character={character} onTask={mark} onCharacterReady={characterReady} rotation={rotation} active={stage==='characters'} reduceMotion={reducedMotion()}/></Suspense></LaunchBoundary></div>}
   {stage==='characters'&&<section className="launch-cast">
    <div className="launch-cast-heading"><button className="launch-back" onClick={()=>setStage('title')}>← 타이틀</button><div><h2>이야기의 주인을 만나세요</h2></div></div>
    <div className="launch-character-info" aria-live="polite"><p>{profile.species}</p><h3>{profile.name}</h3><p>{profile.personality}</p><dl><dt>좋아하는 것</dt><dd>{profile.tastes.join(' · ')}</dd><dt>특징</dt><dd>{profile.feature}</dd><dt>이동 방식</dt><dd>{VEHICLES[transportFor(character)].label}{transportFor(character)==='motorcycle'?' · 대형 레트로 오토바이':''}</dd></dl>
     <div className="launch-rotate"><button onClick={()=>setRotation(v=>v+Math.PI/4)} aria-label="캐릭터 왼쪽으로 회전">↶</button><span>드래그하여 둘러보기</span><button onClick={()=>setRotation(v=>v-Math.PI/4)} aria-label="캐릭터 오른쪽으로 회전">↷</button></div>
     {preview!==character&&<p role="status">{profile.name}의 모델을 준비하고 있습니다…</p>}
    </div>
    <div className="launch-cast-grid" role="group" aria-label="함께할 캐릭터">
     {CHARACTER_PROFILES.map(p=><button key={p.id} aria-pressed={p.id===character} onClick={()=>{setCharacter(p.id);setRotation(0)}}><img src={import.meta.env.BASE_URL+'characters/'+p.id+'.png'} alt="" width="80" height="88"/><strong>{p.name}</strong><small>{p.species}</small></button>)}
    </div>
    <div className="prepare-options">
     <label>시점<select value={walk} onChange={e=>setWalk(e.target.value)}><option value="third">3인칭</option><option value="first">1인칭</option></select></label>
     <label>그래픽<select value={quality} onChange={e=>setQuality(e.target.value)}><option value="auto">자동</option><option value="mobile">가볍게</option><option value="desktop">정밀하게</option></select></label>
     <label>환경음<input aria-label="환경음 음량" type="range" min="0" max="1" step=".05" value={prefs.effectsVolume} onChange={e=>updateInterface({effectsVolume:+e.target.value})}/></label>
     <label>음악<input aria-label="음악 음량" type="range" min="0" max="1" step=".05" value={prefs.musicVolume} onChange={e=>updateInterface({musicVolume:+e.target.value})}/></label></div>
    <div className="launch-confirm"><p>캐릭터를 바꾸어도 책과 영화, 개인 기록은 그대로 남습니다.</p><button disabled={preview!==character||!!activeError} onClick={()=>enter(character)}>이 캐릭터로 입장하기 <span aria-hidden="true">→</span></button></div>
   </section>}
   {stage==='settings'&&<section className="launch-settings-panel"><button className="launch-back" onClick={()=>setStage('title')}>← 타이틀</button><h2>저택에 머무는 방식</h2><InterfaceSettings/><div className="launch-control-guide"><h3>이동과 시야</h3><p>PC: WASD·방향키로 이동 / 바닥 클릭으로 자동 이동 / 마우스 드래그로 시야 회전 / E 상호작용 / F 정면 보기</p><p>모바일: 왼쪽 방향키 또는 바닥 탭으로 이동 / 화면 드래그로 시야 회전 / 오른쪽 동작 버튼</p><p>환경음은 입장 후 처음 조작할 때 활성화됩니다. 세부 조작과 캐릭터 변경은 게임 안의 설정에서도 가능합니다.</p></div></section>}
   {stage==='boot'&&<section className="launch-loading" aria-label="실제 준비 상태"><p role="status">{BOOT_TASKS.find(t=>!done.includes(t.id))?.label||'정문을 열 준비가 되었습니다'}</p><div className="launch-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="필수 준비 항목 완료율"><i style={{width:progress+'%'}}/></div><div className="launch-progress-caption"><span>{BOOT_TASKS.filter(t=>done.includes(t.id)).length} / {BOOT_TASKS.length} 준비 완료</span><strong>{progress}%</strong></div><details><summary>준비 항목 보기</summary><ul>{BOOT_TASKS.map(t=><li key={t.id}>{done.includes(t.id)?'✓':'○'} {t.label}</li>)}</ul><p>오디오는 입장 후 활성화하며, 실내·전시 소품은 필요할 때 준비합니다. 완료율은 파일 용량이 아닌 준비 항목 기준입니다.</p></details></section>}
   {stage==='entering'&&<section className="launch-loading" role="status"><p>{worldVisible?'당신을 위한 문이 열립니다.':'정원과 첫 장면의 리소스를 준비하고 있습니다…'}</p><p>{intro.current?'중앙 홀로 안내합니다.':'마지막으로 머문 자리를 확인합니다.'}</p></section>}

   {startup.warning&&<p className="launch-warning" role="status">{startup.warning}</p>}
   {slow&&!activeError&&<div className="launch-slow" role="status">연결이나 기기에 따라 준비가 오래 걸릴 수 있습니다. 기록은 보존됩니다. <button onClick={()=>window.location.reload()}>다시 불러오기</button></div>}
   {activeError&&<section className="launch-error" role="alert"><h2>여정을 준비하지 못했습니다</h2><p>{activeError}</p><p>저장된 기록은 삭제되지 않습니다.</p><button onClick={()=>startup.error?startup.retry():window.location.reload()}>다시 시도</button></section>}
  </main>}
 </>
}
