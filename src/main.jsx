import {SheetHandle,compactScreen} from './mobile/SheetHandle.jsx'
import {completionLabel} from './completionDate.js'
import {checkNames} from './workGroups.js'
import {shelfWithEdits,writeShelfEdit} from './personalShelf.js'
import {RecordSaveStatus} from './AccountSync.jsx'
import ManorSettings from './ManorSettings.jsx'
import {saveVolume} from './workGroups.js'
import {coveredByDefault} from './blanketStyles.js'
import {useArtsSound} from './arts/useArtsSound.js'
import BetweenPanel,{JournalTrigger} from './between/BetweenPanel.jsx'
import {useManorSound} from './between/useManorSound.js'
import {loadJournal} from './between/journal.js'

import {loadArts,saveArts,recommend,DRINKS} from './arts/collection.js'
import {drinkSnapshot,holdDrink} from './cafeDrink.js'
import {inGarden} from './conservatory/plan.js'
import {artsZone} from './arts/plan.js'
import {ATTIC_ZONES} from './dream/atlas.js'
import DreamPanel from './dream/DreamPanel.jsx'
import ShoreControls,{startShore} from './ShoreControls.jsx'
import InventoryPanel from './InventoryPanel.jsx'
import {DreamBed,DreamSeat,FlightControls,useDreamPassage} from './dream/DreamControls.jsx'
import BookDetailTabs from './BookDetailTabs.jsx'
import {bookSpinePixels} from './bookAppearance.js'
import LibraryShelf from './LibraryShelf.jsx'
import BookLiteraryArchive from './BookLiteraryArchive.jsx'
import useLibraryArchive from './useLibraryArchive.js'
import {discussionLink} from './libraryArchive.js'
import {bookView,currentSession,saveReadingEntry,statusLabel,yearSummary,readingSessionRows} from './readingArchive.js'
import {readingChanges,readingFields} from './recordWorkflow.js'
import useAnalysisService from './useAnalysisService.js'
import './readingArchive.css'
import {spineSource} from './bookMetadata.js'

import PlacePassport,{PassportNotice} from './PlacePassport.jsx'
import {stampPassport} from './passport.js'
import {passportTitle} from './passportCatalog.js'
import BookImageFields from './BookImageFields.jsx'
import './siteIdentity.js'
import BookAladinLink from './BookAladinLink.jsx'
import NavigationControls from './NavigationControls.jsx'
import MovementControls from './MovementControls.jsx'
import CameraControls from './CameraControls.jsx'
import CameraSettings from './CameraSettings.jsx'
import useCameraMode from './useCameraMode.js'
import {specialCameraMode,observerMode} from './cameraPreferences.js'

import './transport.css'
import {isThermalSeat,isSpaSeat} from './spaRest.js'
import WhisperJournal from './WhisperJournal.jsx'
import {groveZones} from './whisperGarden.js'
import ForestSpaPanel,{SpaRestControls} from './ForestSpaPanel.jsx'
import {loadSpa} from './forestSpaState.js'
import SpaRestView from './SpaRestView.jsx'
import {SPA_ZONES,SPA_ROOMS} from './forestSpaLayout.js'
import {TIME_CHOICES} from './natureMood.js'
import CharacterPicker from './CharacterPicker.jsx'
import {savedCharacter} from './avatarCharacters.js'
import PanelMover from './PanelMover.jsx'
import MovableHud from './MovableHud.jsx'
import WinterControls,{WinterSnack} from './WinterControls.jsx'
import {createWinterPlay,winterSeat} from './winterPlay.js'
import BookBarRestControls from './BookBarRestControls.jsx'
import RainRestControls from './RainRestControls.jsx'
import PrivateRestControls from './PrivateRestControls.jsx'
import QuietActivityPanel from './QuietActivityPanel.jsx'
import SpringRestPanel from './SpringRestPanel.jsx'
import {byFilm} from './filmAlley/places.js'
import {shopAt} from './filmAlley/shopPlan.js'
import ShopMap from './filmAlley/ShopMap.jsx'
import FilmPanel,{FilmTrigger,TicketNotice,RideOffer} from './filmAlley/FilmPanel.jsx'
import AlleyShopPanel from './AlleyShopPanel.jsx'
import CandyFactoryPanel from './CandyFactoryPanel.jsx'
import SettingsTabs from './SettingsTabs'
import SeasonSettings from './SeasonSettings.jsx'
import {rememberHomeSeason} from './homeSeason.js'
import {readEnvironment,ENVIRONMENT_KEY} from './seasonPalette.js'
import AccountSettings from './AccountSettings'
import ShareAccess from './ShareAccess.jsx'
import MovieJournal from './MovieJournal.jsx'
import {readPrivateBookNotes,publicBook,withPrivateBookNotes,savePrivateBookNotes} from './privateBookNotes'
import ShortcutGuide from './ShortcutGuide'
import {shortcutAction} from './shortcuts'
import {useSyncExternalStore as useTemperatureStore} from 'react'
import {thermalSnapshot,subscribeTemperatures} from './thermalDoors.js'
function RoomTemperature({room}){
 const degrees=useTemperatureStore(subscribeTemperatures,thermalSnapshot)
 return <> · {degrees[room.id]??room.temperature}°C</>
}
import {FirstReading} from './ReadingReaction.jsx'
import './actionShelf.css'
import CinemaActions from './CinemaActions.jsx'
import {missingRequestedBooks,requestedCuration,BOOK_IMPORT_KEY} from './requestedBooks'
import LegacyBookImport from './LegacyBookImport'
import {SyncStatus} from './AccountSync'
import {recordAccount,recordStorage} from './recordStorage.js'
import CafePanel from './CafePanel'
import {DEFAULT_CAFE} from './cafeData'
import {qualityChoice,setQualityChoice} from './useGraphicsQuality'
import {STAR_RATINGS,validateBook} from './bookMetadata'
import CinemaControls from './CinemaControls'
import {localDateKey} from './activityRecords'
import LibraryActivity from './LibraryActivity'
import ReadingRecord from './ReadingRecord.jsx'
import RecordPlayer,{RecordShelf} from './RecordPlayer'
import FurnitureTour from './FurnitureTourPanel'

import useReadingTime from './useReadingTime'

import React,{useState,useEffect,useMemo,useRef} from 'react'
import {db} from './backend.js'

import {Maximize2,Minimize2,Star,BookOpen,Plane,Users,Settings,Sun,CloudRain,Moon,Search,X,Plus,Check,Copy,ArrowLeft,BarChart3,MessageCircle,Save,Trash2,ExternalLink,Eye,DoorOpen,Home,Library,Lock,Map} from 'lucide-react'
import {PocketShelf,currentBook,rememberBook} from './mobile/PocketShelf.jsx'
import DisplayOptions from './mobile/DisplayOptions.jsx'

import SceneBoundary from './SceneBoundary'
import {DREAM_MAP} from './worldMapLayout.js'
import WorldMap,{floorForZone} from './WorldMap'
import useBookPlacements from './useBookPlacements'
import BookPlacementEditor from './BookPlacementEditor'
import {CoverImage} from './CoverImage.jsx'
import {normalizeCoverUrl} from './coverUrl'
import {firstEmptySlot,TABLES} from './placements'
import {DEMO_BOOKS,CATEGORIES,STATUSES} from './data'
import {genreOf,shelfGenres,makeStacks} from './layout'
import './style.css'
import './miniatureUi.css'
import './responsiveInterface.css'
import './cameraControls.css'
import './viewportSafety.css'
import './recordExperience.css'
import './inkPaper.css'
import './notebook.css'
import './mobile/pocket.css'
import './controls.css'
import '@fontsource/nanum-myeongjo/korean-400.css'
import '@fontsource/nanum-myeongjo/korean-700.css'
import './journal.css'
import NotebookSpread from './NotebookSpread.jsx'
import BookEditor from './BookEditor.jsx'
import SoundCaption from './SoundCaption.jsx'
import ResponsiveInterface from './ResponsiveInterface.jsx'
import InterfaceSettings from './InterfaceSettings.jsx'
const OWNER=import.meta.env.VITE_OWNER_UID
const KEY='virtual-library-v1'
const CHAR_KEY='mll-character'
const AREAS=[['estate','저택 정원'],['main','중앙 홀'],['corridor','북쪽 복도'],['lounge','벽난로 라운지'],['stacks','서가'],['stairs','중앙 계단'],['mezzanine','2층 갤러리'],['conservatory','실내 온실'],['reading','북바'],['salon','2.5층 살롱'],['attic','다락방']]
function read(){try{const books=JSON.parse(recordStorage.getItem(KEY))||DEMO_BOOKS;if(db)return books;const flags=JSON.parse(recordStorage.getItem(BOOK_IMPORT_KEY)||'{}');if(flags.books20261126)return books;const next=[...books,...missingRequestedBooks(books)];recordStorage.setItem(KEY,JSON.stringify(next));recordStorage.setItem(BOOK_IMPORT_KEY,JSON.stringify({...flags,books20261126:true}));return next}catch{return DEMO_BOOKS}}
export default function App({session,arrival,initialBooks,launchBlocked=false,onWorldReady,onWorldError,onReturnTitle,initialWelcome=true,onExplore,scene}){
 const {ArchiveScene,PerformancePanel,Experiences,ArtsPanel,BookHoverInfo,TransportControls,playerNear}=scene||{}
 const archive=useLibraryArchive()
 const pin=session?.manor
 const catalogOwner=!!(db&&!pin&&session?.user?.id&&session.user.id===OWNER)
 const [publicMode,setPublicMode]=useState(false)
 const publisher=catalogOwner&&publicMode
 const personal=!!(pin||db&&!publisher)
 const sourceBooks=useRef(initialBooks||[])
 const [cafeNotice,setCafeNotice]=useState(null);const [cafeConfig,setCafeConfig]=useState(()=>{try{return {...DEFAULT_CAFE,...JSON.parse(recordStorage.getItem('mll-book-cafe')||'{}')}}catch{return DEFAULT_CAFE}});const saveCafe=value=>{try{recordStorage.setItem('mll-book-cafe',JSON.stringify(value));setCafeConfig(value)}catch{alert('북카페 설정을 저장하지 못했습니다.');return false}};const [pickedBlanket,setPickedBlanket]=useState(false),[chair,setChair]=useState(null),[overrideCover,setCover]=useState(null)
 const blanket=isThermalSeat(chair?.id)?false:chair?(overrideCover??(pickedBlanket||coveredByDefault(chair.id))):pickedBlanket
 const toggleBlanket=()=>{if(isThermalSeat(chair?.id))return;if(!blanket)stampPassport('blanket');if(chair)setCover(!blanket);else setPickedBlanket(!blanket)}
 const [settled,setSettled]=useState(false)
 const [canWade,setCanWade]=useState(false)
 const cinemaReturnMode=useRef(null)
 const switchCinemaView=next=>{
  if(!cinemaReturnMode.current)cinemaReturnMode.current=mode
  setMode(next)
 }
 const changeSeat=(status,seat,ready,wade)=>{
  setCanWade(!!wade);setSettled(!!ready);setSeatStatus(status);setChair(seat)
  if(!seat){
   setCover(null)
   if(cinemaReturnMode.current){setMode(cinemaReturnMode.current);cinemaReturnMode.current=null}
  }
 }
 const mapPlayer=useRef({x:0,z:23,level:0,yaw:0})
 const [shore,setShore]=useState(null)
 const startRide=kind=>{stopJoy();setShore(startShore(kind));setMode('third');setExperience('shore')}
 const rideWorm=index=>{window.dispatchEvent(new CustomEvent('film-cue',{detail:'mount'}));startRide('worm-'+index)}
 const [experience,setExperience]=useState(null);const [registrationStatus,setRegistrationStatus]=useState('읽고 싶음');const [bookRows,setBooks]=useState(()=>personal?shelfWithEdits(sourceBooks.current):db?initialBooks||[]:read()),[privateNotes,setPrivateNotes]=useState(()=>{try{return readPrivateBookNotes()}catch{return {}}}),[booksReady,setBooksReady]=useState(!db||!!initialBooks),[selected,setSelected]=useState(null),[heldBook,setHeldBook]=useState(null),[panel,setPanel]=useState(()=>new URLSearchParams(window.location.search).has('share')?'settings':''),[editing,setEditing]=useState(false),[adding,setAdding]=useState(false),[search,setSearch]=useState(''),[category,setCategory]=useState('전체'),[mode,setMode]=useCameraMode(),[cameraMenuOpen,setCameraMenuOpen]=useState(false),[weather,setWeather]=useState(()=>readEnvironment(recordStorage).weather),[time,setTime]=useState(()=>readEnvironment(recordStorage).time),[zone,setZone]=useState('저택 정원'),[seatStatus,setSeatStatus]=useState(''),[shelfGenre,setShelfGenre]=useState(null),[interactHint,setInteractHint]=useState(''),[interactAction,setInteractAction]=useState(null),[teleport,setTeleport]=useState(()=>({room:'estate',seq:0,spot:arrival?.spot})),[joy,setJoy]=useState({x:0,y:0}),[copyDone,setCopyDone]=useState(false),[mobile,setMobile]=useState(false),[character,setCharacter]=useState(()=>savedCharacter(recordStorage.getItem(CHAR_KEY))),[showRooms,setShowRooms]=useState(false),[showWelcome,setShowWelcome]=useState(()=>initialWelcome&&recordStorage.getItem('mll-welcome-open')!=='false'),[mapOpen,setMapOpen]=useState(false),[mapFloor,setMapFloor]=useState(0),[season,setSeason]=useState(()=>readEnvironment(recordStorage).season),[recordSelection,setRecordSelection]=useState(null),[recordTracks,setRecordTracks]=useState([]),[noteText,setNoteText]=useState(()=>recordStorage.getItem('mll-world-note')||'');const canEditShelf=!archive.error;const books=useMemo(()=>(db&&session?.user?bookRows.map(b=>withPrivateBookNotes(b,privateNotes)):bookRows).map(b=>bookView(b,archive.data.books[b.id])),[bookRows,privateNotes,session?.user?.id,archive.data.books]);const current=books.find(b=>b.id===selected);const matches=useMemo(()=>books.filter(b=>(category==='전체'||b.category===category)&&(!shelfGenre||genreOf(b.category)===shelfGenre)&&(`${b.title} ${b.author} ${b.notes||''} ${b.translator||''} ${b.publisher||''} ${b.keywords||''}`).toLowerCase().includes(search.toLowerCase())),[books,category,search,shelfGenre]);const completed=books.filter(b=>b.status==='완독');const avg=completed.filter(b=>b.rating).reduce((s,b)=>s+Number(b.rating),0)/Math.max(1,completed.filter(b=>b.rating).length);const stopJoy=()=>setJoy({x:0,y:0});
 useEffect(()=>{try{recordStorage.setItem(ENVIRONMENT_KEY,JSON.stringify({season,weather,time}))}catch{}},[season,weather,time]);
 useEffect(()=>{const refresh=()=>{try{if(personal)setBooks(shelfWithEdits(sourceBooks.current));setPrivateNotes(readPrivateBookNotes());setCafeConfig({...DEFAULT_CAFE,...JSON.parse(recordStorage.getItem('mll-book-cafe')||'{}')});setNoteText(recordStorage.getItem('mll-world-note')||'');setCharacter(recordStorage.getItem(CHAR_KEY)||'ghost')}catch{}};window.addEventListener('library-records-updated',refresh);return()=>window.removeEventListener('library-records-updated',refresh)},[personal])
 useEffect(()=>{if(!booksReady||!canEditShelf)return;setCafeConfig(old=>{const next=requestedCuration(old,books);if(next!==old){try{recordStorage.setItem('mll-book-cafe',JSON.stringify(next))}catch{return old}}return next})},[books,booksReady,canEditShelf])
 const initialWrites=useRef(new Set());
 const placementState=useBookPlacements(books,{scope:import.meta.env.VITE_SUPABASE_URL||'local',ready:booksReady,owner:canEditShelf});
 const genres=useMemo(()=>shelfGenres(archive.data.shelfPlan,placementState.placements),[archive.data.shelfPlan,placementState.placements])
 const [maximized,setMaximized]=useState(false)
 const [placementNotice,setPlacementNotice]=useState('');
 const place=(id,target)=>{
   const result=placementState.move(id,target)
   if(!result.error&&heldBook===id)setHeldBook(null)
   if(!result.error&&target.kind==='table'&&target.tableId==='reading'){
    const book=books.find(b=>b.id===id)
    if(book)saveArts({choice:{title:book.title,book:String(id),drink:recommend(book)}})
   }
   setPlacementNotice(result.error||'책을 새 자리에 놓았습니다.');return result
 };
 const placeNearby=target=>{
   const count=target.kind==='table'?TABLES.find(t=>t.id===target.tableId).slots:24;
   const spot=firstEmptySlot(placementState.placements,target,count,heldBook);
   if(!spot){setPlacementNotice('빈 자리가 없습니다. 다른 책장이나 테이블을 선택해 주세요.');return}
   place(heldBook,spot);
 };

 useEffect(()=>{if(initialWrites.current.has(CHAR_KEY)){if(recordStorage.getItem(CHAR_KEY)!==character)recordStorage.setItem(CHAR_KEY,character)}else initialWrites.current.add(CHAR_KEY)},[character]);useEffect(()=>{if(initialWrites.current.has('mll-world-note')){if(recordStorage.getItem('mll-world-note')!==noteText)recordStorage.setItem('mll-world-note',noteText)}else initialWrites.current.add('mll-world-note')},[noteText]);useEffect(()=>{if(launchBlocked||!db||pin&&!pin.catalog)return;let active=true;const fetch=async()=>{const {data,error}=await db.from('books').select('*').order('created_at',{ascending:true});if(active&&!error&&data){sourceBooks.current=data;if(personal){setBooks(shelfWithEdits(data));setBooksReady(true);return}if(publisher){const flags=JSON.parse(recordStorage.getItem(BOOK_IMPORT_KEY)||'{}');if(!flags.books20261126){const missing=missingRequestedBooks(data).map(b=>({...b,completed:null}));if(missing.length){const saved=await db.from('books').upsert(missing,{onConflict:'id',ignoreDuplicates:true});if(saved.error){console.warn('Requested books import pending');setBooks(data);setBooksReady(true);return}data.push(...missing)}recordStorage.setItem(BOOK_IMPORT_KEY,JSON.stringify({...flags,books20261126:true}))}}setBooks(data);setBooksReady(true)};};fetch();const timer=setInterval(()=>{if(document.visibilityState==='visible')fetch()},15000);window.addEventListener('focus',fetch);return()=>{active=false;clearInterval(timer);window.removeEventListener('focus',fetch)}},[launchBlocked,publisher])
 const analysis=useAnalysisService(db,session,archive,books)
 const account=recordAccount()
 const winterPlay=useMemo(createWinterPlay,[account])
 function saveReading(book,base,edits){
  if(!canEditShelf||account!==recordAccount())return false
  let written=false,completion
  const ok=archive.update(a=>{
   const entry=a.books[book.id]||{},previous=bookView(book,entry)
   const values=readingFields(previous,entry)
   const {updates,conflicts}=readingChanges(values,base,edits)
   if(conflicts.length)return a
   const {progress,before,question,after,free,started,entries,...fields}={...values,...updates}
   const next={...previous,...fields}
   const saved=saveReadingEntry(entry,previous,next,{progress,before,question,after,free,started,entries,updatedAt:new Date().toISOString()})
   written=true;completion=[previous,next,saved]
   return saveVolume(a,book.id,saved,entry.volume)
  })
  if(ok&&completion)analysis.complete(...completion)
  return ok&&written
 }
 async function saveBook({link,...book}){if(!canEditShelf)return false
 const previous=books.find(b=>b.id===book.id),isNew=!previous
 let registered
 if(personal){
  try{
   if(session?.user)savePrivateBookNotes(book)
   setBooks(writeShelfEdit(sourceBooks.current,book.id,session?.user?{...publicBook(book),status:book.status}:book))
  }catch(e){alert('기록을 저장하지 못했습니다. 편집한 내용을 확인해 주세요. '+e.message);return false}
 }else if(publisher){try{savePrivateBookNotes(book)}catch(e){alert('개인 감상 저장 실패: '+e.message);return false}const {error}=await db.from('books').upsert(publicBook(book));if(error){alert('저장 실패: '+error.message);return false;}const {data}=await db.from('books').select('*').order('created_at',{ascending:true});if(data)setBooks(data);else setBooks(rows=>[...rows.filter(b=>b.id!==book.id),publicBook(book)])}else {const next=isNew?[...books,book]:books.map(x=>x.id===book.id?book:x);try{recordStorage.setItem(KEY,JSON.stringify(next))}catch{alert('브라우저 저장 공간이 부족합니다. 책등 이미지 크기를 줄이거나 불필요한 이미지를 제거해 주세요.');return false}setBooks(next);}if(!archive.update(a=>{
  const entry=saveReadingEntry(a.books[book.id],previous,book)
  // The registration form already wrote these fields to the original book store.
  delete entry.journal.notes;delete entry.journal.quote;delete entry.journal.rating
  registered=entry
  const peers=link?Object.entries(a.books).filter(([id,e])=>id!==book.id&&e.volume?.id===link.id).map(([,e])=>e):[]
  return saveVolume(a,book.id,link?checkNames(entry,peers,message=>window.confirm(message)):entry,link)
 }))return false;analysis.complete(previous,book,registered);setSelected(book.id);setAdding(false);setEditing(false);document.querySelector('.drawer')?.scrollTo(0,0);setPlacementNotice(isNew?'서가에 새 책을 꽂았습니다.':'수정한 기록을 저장했습니다.');return true}
 async function deleteBook(id){if(!canEditShelf)return false;if(personal)writeShelfEdit(sourceBooks.current,id,null);else if(publisher){const {error}=await db.from('books').delete().eq('id',id);if(error){alert(error.message);return false}}const remaining=books.filter(x=>x.id!==id);if(!db&&!personal){try{recordStorage.setItem(KEY,JSON.stringify(remaining))}catch{alert('삭제 결과를 저장하지 못했습니다. 다시 시도해 주세요.');return false}}archive.update(a=>saveVolume(a,id,null,null));setBooks(remaining);if(heldBook===id)setHeldBook(null);setSelected(null);setEditing(false);return true}
 const close=()=>{setSelected(null);setAdding(false);setEditing(false);setPanel('')};async function copyText(t){try{await navigator.clipboard.writeText(t);setCopyDone(true);setTimeout(()=>setCopyDone(false),1800)}catch{window.prompt('아래 내용을 복사해 주세요',t)}}
 const [recordMenuOpen,setRecordMenuOpen]=useState(false);
 const thermalRoom=SPA_ROOMS.find(r=>r.name===zone)
 const realm=teleport.realm,dreaming=!!realm||ATTIC_ZONES.includes(zone)
 const dream=useDreamPassage({teleport,experience,setTeleport,setExperience,setMode,stopJoy})
 useArtsSound(zone,weather,Boolean(recordSelection))
 useManorSound(zone,season,time,!!seatStatus,Boolean(recordSelection))
 const shelfScroll=useRef(0)
 const [activity,setActivity]=useState('reading'),[origin,setOrigin]=useState(null)
 const tower=useMemo(()=>yearSummary(books.flatMap(b=>readingSessionRows(b,archive.data.books[b.id])),String(new Date().getFullYear())).tower.map(r=>r.book),[books,archive.data.books])
 const returnShelf=()=>{setAdding(false);setEditing(false);setSelected(null);setPlacementNotice('');setPanel(panel==='pocket'?(onExplore?'':'pocket'):panel==='activities'?'activities':'books');requestAnimationFrame(()=>{const el=document.querySelector('.drawer');if(el)el.scrollTop=shelfScroll.current})}
 const leaveBookList=()=>{setPlacementNotice('');const drawer=document.querySelector('.drawer');shelfScroll.current=drawer?.scrollTop||0;drawer?.scrollTo(0,0)}
 const openFromShelf=(id,target)=>{leaveBookList();setOrigin(target?.tab?target:null);setSelected(id)}
 const [suggestedBook,setSuggestedBook]=useState(null)
 const registerBook=(status,suggestion=null)=>{leaveBookList();setOrigin(null);setRegistrationStatus(status);setSuggestedBook(suggestion);setAdding(true)}
 useEffect(()=>{if(editing||adding||selected)document.querySelector('.drawer')?.scrollTo(0,0)},[editing,adding,selected])
 const page=(p,section='reading')=>{setOrigin(null);if(p==='activities')setActivity(section);stopJoy();setRecordMenuOpen(false);setMapOpen(false);setShelfGenre(null);setPanel(p);setSelected(null);setAdding(false);setEditing(false);setMobile(false)}
 const jump=p=>{
  setMapOpen(false);close()
  if(p.startsWith('dream:'))return dream.revisit(p.slice(6))
  dream.cancel();stopJoy();setExperience(null)
  setTeleport(t=>({room:p,seq:t.seq+1}))
  if(specialCameraMode(mode))setMode('restore')
 }
 const openGenre=id=>{page('books');setShelfGenre(id);setCategory('전체');setSearch('')}
 useEffect(()=>{
  const day=e=>{setExperience(null);page('activities','day:'+e.detail)}
  window.addEventListener('library-open-day',day)
  return()=>window.removeEventListener('library-open-day',day)
 },[])
 const menu=[['activities','개인 기록'],['passport','공간 여행 수첩'],['movies','영화 기록'],['music','음악 플레이'],['inventory','소지품']]
 const performInteract=()=>{if(interactAction==='seat'){/* seat state is controlled in 3D scene */}window.dispatchEvent(new CustomEvent('library-interact'))};
 const chooseSeason=value=>{rememberHomeSeason(value);setSeason(value)}
 const isOverlay=Boolean(selected||adding||panel)
 const currentShop=shopAt(zone)
 const pocket=panel==='pocket'
 const [writing,write]=useState(false)
 function openPocket(id,record){
  page('pocket');write(record);openFromShelf(id)
 }
 function quickNote(){
  const book=currentBook(books,archive.data)
  if(book)openPocket(book.id,true)
  else{page('pocket');registerBook('읽는 중')}
 }
 const quickShelf=<PocketShelf books={books} archive={archive.data} open={openPocket} editable={canEditShelf}
  add={()=>{page('pocket');write(true);registerBook('읽는 중')}} page={page} explore={onExplore}/>
 useEffect(()=>{if(current&&!editing)rememberBook(current.id)},[current?.id,editing])
 const canExpand=Boolean(current||adding||editing||['books','activities','movies'].includes(panel))
 const notebook=maximized&&canExpand
 const editorTitle=adding?(suggestedBook?'추천 도서 등록':registrationStatus==='완독'?'읽은 책 등록':panel==='activities'&&registrationStatus==='읽고 싶음'?'희망 도서 주문 등록':'새 책 등록'):'독서 기록 수정'
 const drawerTitle=editing||adding?editorTitle:current?'독서 기록':panel==='settings'?'설정':pocket||panel==='books'?'서가':panel==='movies'?'영화 기록':panel==='activities'?'개인 기록':panel?.startsWith('cafe')?'북카페':'도서관'
 const readerActions=current&&!editing&&<div className="reader-actions">
  {!(onExplore&&pocket)&&<button type="button" className="shelf-return" aria-label={panel==='activities'?'개인 기록으로':'서가로 돌아가기'} onClick={returnShelf}><ArrowLeft size={15} aria-hidden="true"/>{panel==='activities'?'개인 기록':'서가'}</button>}
  <button type="button" aria-label="책·기록 수정" title="책·기록 수정" disabled={!canEditShelf} onClick={()=>setEditing(true)}>수정</button>
 </div>
 useEffect(()=>{if(!isOverlay||!canExpand)setMaximized(false)},[isOverlay,canExpand])
 const togglePlan=()=>{stopJoy();setRecordMenuOpen(false);if(!mapOpen)setMapFloor(realm?DREAM_MAP:floorForZone(zone));setMapOpen(v=>!v)};
 useEffect(()=>{const key=e=>{if(launchBlocked)return;const action=shortcutAction(e);if(onExplore&&action!=='close')return;if(action==='close'){if(experience){setExperience(null);return}if(mapOpen){setMapOpen(false);return}if(specialCameraMode(mode)&&!isOverlay&&!recordMenuOpen){e.preventDefault();setMode('restore');return}if(!editing&&!adding){setSelected(null);setPanel('');setRecordMenuOpen(false)}}else if(['camera','freeCamera','inspect'].includes(action)&&!isOverlay&&!mapOpen&&!recordMenuOpen&&(!experience||['tea','meditation'].includes(experience))){e.preventDefault();stopJoy();setMode(action==='camera'?'toggle':action==='freeCamera'?'toggle-free':mode==='inspect'?'restore':'inspect')}else if(action==='map'&&!isOverlay&&!experience){e.preventDefault();togglePlan()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[launchBlocked,isOverlay,experience,mapOpen,editing,adding,zone,mode,recordMenuOpen]);
 const readingTimes=useReadingTime(heldBook,Boolean(heldBook&&(/독서 중|누워 읽기/.test(seatStatus))&&!isOverlay&&!mapOpen&&(!experience||experience==='reader')));
 useEffect(()=>{const front=()=>setMode('third');window.addEventListener('library-third-person',front);return()=>window.removeEventListener('library-third-person',front)},[]);
 const selectRecord=(index,automatic=false)=>setRecordSelection(previous=>({index,seq:automatic?previous?.seq??0:(previous?.seq??0)+1}));
 useEffect(()=>{const sync=()=>{loadSpa(recordStorage);loadArts(recordStorage);loadJournal(recordStorage)};sync();window.addEventListener('library-records-updated',sync);return()=>window.removeEventListener('library-records-updated',sync)},[]);
 const readHeldBook=id=>{setSelected(id);setPanel('');setEditing(false);setAdding(false)};
 useEffect(()=>{const open=()=>onExplore?page('movies'):setExperience('movie-journal');window.addEventListener('movie-journal-open',open);return()=>window.removeEventListener('movie-journal-open',open)},[]);
 useEffect(()=>{if(current&&!editing)stampPassport('browse:reader')},[current?.id,editing])
 useEffect(()=>{const kind=experience||((panel==='cafe-sign'&&(cafeNotice?.goodsZone||cafeNotice?.goodsName))?'goods':panel==='movies'?'movie-journal':panel);const id='browse:'+kind;if(passportTitle(id))stampPassport(id)},[experience,panel,cafeNotice]);
 const [bookSort,setBookSort]=useState('added');const sortedMatches=useMemo(()=>[...matches].sort((a,b)=>bookSort==='title'?a.title.localeCompare(b.title,'ko'):bookSort==='rating'?(+b.rating||0)-(+a.rating||0):0),[matches,bookSort]);
 useEffect(()=>{if(!placementNotice)return;const timer=setTimeout(()=>setPlacementNotice(''),6500);return()=>clearTimeout(timer)},[placementNotice]);
 useEffect(()=>{if(launchBlocked||!showWelcome)return;const timer=setTimeout(()=>setShowWelcome(false),12000);return()=>clearTimeout(timer)},[launchBlocked,showWelcome]);
 return <div className={showRooms?'app rooms-visible':'app'} data-direct={onExplore?'true':undefined} data-dreaming={dreaming} data-camera-observer={observerMode(mode)} data-ui-open={isOverlay||mapOpen||recordMenuOpen||Boolean(experience)}>{dream.transition}<ResponsiveInterface/><SoundCaption/>
 {settled&&isSpaSeat(chair)&&!seatStatus.includes('탕 안에서 이동 중')&&!onExplore&&!isOverlay&&!mapOpen&&!experience&&!recordMenuOpen&&!cameraMenuOpen&&<SpaRestView key={seatStatus}/>}
 <RecordPlayer selection={recordSelection} onSelect={selectRecord} onTracks={setRecordTracks} onStop={()=>setRecordSelection(null)} onOpenShelf={()=>page('music')}/>
 {onExplore?<main className="direct-reading" inert={isOverlay||undefined}>{quickShelf}{archive.error&&<p role="alert">{archive.error}</p>}</main>:<>
 <div className="world"><SceneBoundary onError={onWorldError}><ArchiveScene winterPlay={winterPlay} mapPlayer={mapPlayer} genres={genres} shore={experience==='shore'?shore:null} arrival={arrival} dragonFlight={experience==='dream:flight'&&(dream.flight||(dream.pilot?{pilot:dream.pilot}:true))} onWorldReady={onWorldReady} onWorldError={onWorldError} cafeConfig={cafeConfig} blanket={blanket} onBlanket={toggleBlanket} onMusic={index=>{page('music');if(Number.isInteger(index))selectRecord(index)}} onExperience={kind=>{stopJoy();if(kind?.startsWith?.('shore:'))return startRide(kind.slice(6));if(kind?.type==='cafe-sign'||['cafe','cafe-mail','cafe-menu','cafe-books','cafe-posters'].includes(kind)){setCafeNotice(kind?.type==='cafe-sign'?kind:null);setPanel(kind?.type==='cafe-sign'?'cafe-sign':kind);setSelected(null);setAdding(false);setEditing(false)}else setExperience(kind)}} books={books} decorations={archive.data.decorations} placements={placementState.placements} canPlace={canEditShelf&&booksReady} onPlaceNearby={placeNearby} heldBook={heldBook} onPick={id=>{window.dispatchEvent(new Event('library-hand-action'));stampPassport('book:pick');setSelected(id);setPanel('')}} mode={mode} weather={weather} time={time} blocked={isOverlay||mapOpen||recordMenuOpen||launchBlocked||cameraMenuOpen||(Boolean(experience)&&!['tea','meditation'].includes(experience))} joy={joy} onZone={setZone} onSeatStatus={changeSeat} teleport={teleport} onDoor={jump} onRead={readHeldBook} character={character} season={season} onOpenNotes={section=>page('activities',section)} tower={tower} onGenre={openGenre} onInteraction={(label,action)=>{setInteractHint(label||'');setInteractAction(action||null)}}/></SceneBoundary></div><div className="warm-vignette"/><PerformancePanel onTravel={jump}/><FurnitureTour/><PassportNotice/><TicketNotice/><BookHoverInfo/>{zone===byFilm.sirocco.name&&<RideOffer ride={rideWorm} action={!experience&&!isOverlay&&!mapOpen&&interactAction}/>}
 <header className="site-header" aria-label="저택 환경 설정과 지도">
   <div className="top-tools">
    <button type="button" className="gear-button shelf-shortcut" onClick={()=>page(matchMedia(compactScreen).matches?'pocket':'books')}>서가</button>
    <button type="button" className="gear-button note-shortcut" aria-label="기록 메뉴" aria-expanded={recordMenuOpen} aria-controls="record-menu-items" onClick={()=>{setMapOpen(false);setRecordMenuOpen(v=>!v)}}>기록</button>
     <button className="gear-button map-trigger" onClick={togglePlan} aria-label="지도 열기" title="지도"><Map size={18}/></button>

     <button className="gear-button" onClick={()=>page('settings')} aria-label="환경 설정 열기" title="환경 설정"><Settings size={18}/></button>
   </div>
   <nav id="record-menu-items" className="record-popover floating" data-movable-panel aria-label="기록 메뉴" hidden={!recordMenuOpen}>
    {recordMenuOpen&&<>
     <SheetHandle initial={.48}/>
     <div className="pocket-menu-head"><strong>기록 메뉴</strong><button type="button" aria-label="메뉴 닫기" onClick={()=>setRecordMenuOpen(false)}><X size={17}/></button></div>
     <PanelMover name="기록 메뉴 창" compact foldable={false}/>
     {canEditShelf&&<button onClick={quickNote}>감상 바로 쓰기</button>}
     {menu.map(([id,name])=><button key={id} onClick={()=>page(id)}>{name}</button>)}
    </>}
   </nav>
 </header>
 {currentShop&&!launchBlocked&&!mapOpen&&!isOverlay&&!dreaming&&!recordMenuOpen&&!cameraMenuOpen&&(!experience||experience==='shop-map')&&<ShopMap key={currentShop.id} shop={currentShop} player={mapPlayer} expanded={experience==='shop-map'} show={()=>{stopJoy();setExperience('shop-map')}} close={()=>setExperience(null)}/>}
 <div className="arrival-tools">
  {showWelcome&&!currentShop&&zone!==byFilm.sirocco.name&&<div className="welcome floating">
   <p className="welcome-touch">바닥을 눌러 걷고 화면을 밀어 둘러보세요.</p>
   <p className="welcome-desk">WASD로 걷고 마우스로 둘러보세요.<br/>문이나 가구 앞에서 E를 누르세요.</p>
   <button type="button" aria-label="안내 닫기" onClick={()=>setShowWelcome(false)}><X size={16}/></button>
  </div>}
  {!experience&&!isOverlay&&!mapOpen&&!dreaming&&<JournalTrigger zone={zone} onClick={()=>{stopJoy();setExperience('between:guide')}}/>}{artsZone(zone)&&!experience&&!isOverlay&&!mapOpen&&<button className="factory-guide-trigger arts-trigger" onClick={()=>{stopJoy();setExperience('arts:guide')}}>{inGarden(zone)?'온실 도감':'취향 수첩'}</button>}{dreaming&&!experience&&!isOverlay&&!mapOpen&&<button className="factory-guide-trigger dream-open" onClick={()=>{stopJoy();setExperience('dream:guide')}}>별길 수첩</button>}{SPA_ZONES.includes(zone)&&<button className="factory-guide-trigger" onClick={()=>{stopJoy();setExperience('forest-spa-settings')}}>숲 온천 설정</button>}{!experience&&!isOverlay&&!mapOpen&&!dreaming&&<FilmTrigger zone={zone} open={id=>{stopJoy();setExperience(id)}}/>}{!experience&&!isOverlay&&!mapOpen&&zone===byFilm.bonbon.name&&<button className="factory-guide-trigger" onClick={()=>{stopJoy();setExperience('candy-factory-welcome')}}>과자 공장 안내</button>}</div>
 {showRooms&&<div className="room-nav"><nav className="room-signs" aria-label="방 바로 이동">{AREAS.map(([id,name])=><button key={id} onClick={()=>jump(id)}>{name}</button>)}</nav></div>}
 {mapOpen&&<WorldMap season={season} weather={weather} floor={mapFloor} onFloor={setMapFloor} zone={zone} onTravel={jump} onClose={togglePlan} stackLayout={makeStacks(books,placementState.placements,{},genres)}/>}

 <MovementControls disabled={isOverlay||mapOpen||recordMenuOpen||cameraMenuOpen||Boolean(experience&&!['tea','meditation'].includes(experience))||specialCameraMode(mode)||Boolean(seatStatus&&!canWade)} onChange={setJoy}/>
 <CameraControls mode={mode} onMode={next=>{stopJoy();setMode(next)}} hidden={isOverlay||mapOpen||recordMenuOpen||Boolean(experience&&!['tea','meditation'].includes(experience))} seated={!!seatStatus} onMenuChange={setCameraMenuOpen} onBook={id=>{stopJoy();setSelected(id);setPanel('')}}/>
 {experience!=='shore'&&<div className="room-badge">{zone}{thermalRoom&&<RoomTemperature room={thermalRoom}/>}</div>}<div className="context-actions"><WinterControls play={winterPlay} hidden={isOverlay||mapOpen||recordMenuOpen||cameraMenuOpen||Boolean(experience)||mode==='overview'}/><TransportControls hidden={isOverlay||mapOpen||recordMenuOpen||Boolean(experience)||mode==='overview'}/>{interactHint&&!chair?.recliner&&!(isSpaSeat(chair)&&interactAction==='stand')&&<div className="interaction-hint" data-winter={interactAction==='winter'||undefined}><button onClick={performInteract} aria-label="현재 위치에서 상호작용"><kbd>E</kbd>{interactHint}</button></div>}</div>
 {heldBook&&<div className="holding-hud" data-movable-panel><PanelMover name="들고 있는 책 창" compact foldable={false}/><FirstReading key={character+'/'+heldBook} id={heldBook} character={character}/>{'📖 '+(books.find(b=>b.id===heldBook)?.title||'책')} {heldBook&&<button onClick={()=>readHeldBook(heldBook)}>읽기</button>}<button onClick={()=>{setHeldBook(null)}}>책 돌려놓기</button></div>}
 {!current&&(placementState.error||placementNotice)&&<div className="placement-notice" role="status" data-movable-panel><PanelMover name="배치 안내 창" compact foldable={false}/>{placementState.error||placementNotice}{!placementState.error&&<button aria-label="배치 알림 닫기" onClick={()=>setPlacementNotice('')}>×</button>}</div>}
 <NavigationControls hidden={isOverlay||mapOpen||recordMenuOpen||Boolean(experience)}/>
 <CinemaControls/>
 {seatStatus&&chair?.recliner&&!isOverlay&&!mapOpen&&!experience&&!recordMenuOpen&&<CinemaActions seat={chair} status={seatStatus} stand={performInteract} view={mode} setView={switchCinemaView}/>}
 {seatStatus&&!chair?.recliner&&<div className="seat-status" data-spa={isSpaSeat(chair)||undefined} data-bathing={chair?.bathing||undefined} role="status"><PanelMover name="좌석 동작 창" compact/>{seatStatus}{!isOverlay&&!experience&&<>{seatStatus.includes('살롱')&&!seatStatus.includes('온실')&&<button onClick={()=>{if(!drinkSnapshot())holdDrink(DRINKS[1]);window.dispatchEvent(new Event('dream-sip'))}}>차 한 모금</button>}{dreaming&&<DreamSeat status={seatStatus} open={setExperience}/>}{settled&&season==='winter'&&winterSeat(chair)&&!/누워|눕는/.test(seatStatus)&&<WinterSnack play={winterPlay} blanket={blanket} cover={toggleBlanket}/>}<SpaRestControls status={seatStatus} seat={chair} character={character}/><PrivateRestControls/>{(seatStatus.includes('북바 곡선 소파')||/북카페 (창가 1인 소파|벽난로 좌식|프라이빗 소파)/.test(seatStatus))&&<BookBarRestControls status={seatStatus} cafe={!seatStatus.includes('북바 곡선 소파')}/>}<RainRestControls status={seatStatus}/></>}<button onClick={performInteract} disabled={isOverlay||Boolean(experience)}><kbd>E</kbd> {chair?.bathing?'물에서 나오기':'일어나기'}</button>{seatStatus.includes('바다 마루')&&!/앉는 중|일어나는 중/.test(seatStatus)&&<>{['tea','meditation'].map(kind=><button key={kind} onClick={()=>window.dispatchEvent(new CustomEvent('veranda-start',{detail:kind}))}>{kind==='tea'?'차 마시기':'명상하기'}</button>)}</>}{/잔디 동산|테라스 소파/.test(seatStatus)&&!/앉는 중|일어나는 중/.test(seatStatus)&&<button onClick={()=>window.dispatchEvent(new Event("library-meadow-sky"))}>하늘 / 캐릭터 보기 · H</button>}{seatStatus.includes('다락 데이베드')&&!/앉는 중|일어나는 중/.test(seatStatus)&&<DreamBed status={seatStatus} time={time} weather={weather} onTime={setTime} onWeather={setWeather} setMode={setMode}/>}{seatStatus.includes('다락 데이베드')&&!/앉는 중|일어나는 중/.test(seatStatus)&&<button onClick={()=>{setMode('first');window.dispatchEvent(new CustomEvent('library-seat-pose',{detail:'cinema'}));window.dispatchEvent(new Event('library-cinema-open'))}}>누워 영화 보기</button>}{!chair?.bathing&&!seatStatus.includes('극장 리클라이너')&&!seatStatus.includes('북바 곡선 소파')&&heldBook&&<button onClick={()=>readHeldBook(heldBook)}><kbd>Q</kbd> 책 크게 보기</button>}{!chair?.bathing&&!seatStatus.includes('극장 리클라이너')&&!seatStatus.includes('북바 곡선 소파')&&!heldBook&&<button onClick={()=>page('books')}>{isSpaSeat(chair)?'책 고르기':'앉아서 읽을 책 고르기'}</button>}</div>}
 {!isThermalSeat(chair?.id)&&!chair?.recliner&&!chair?.bathing&&(blanket||chair)&&<MovableHud className="blanket-action" name="담요 안내 창"><button onClick={toggleBlanket}><kbd>B</kbd> {blanket?"담요 내려놓기":"담요 덮기"}</button></MovableHud>}
 </>}
 {groveZones.slice(1).includes(zone)&&<WhisperJournal key={pin?.id||session?.user?.id||'guest'}
  owner={pin?'manor:'+pin.id:session?.user?.id?'user:'+session.user.id:'guest'} box={pin?.garden}
  station={experience?.startsWith?.('whisper:')?experience.slice(8):null} close={()=>setExperience(null)}/>}
 {experience==='shop-map'||experience?.startsWith?.('whisper:')?null:experience?.startsWith?.('film:')?<FilmPanel ride={rideWorm} key={experience} station={experience.slice(5)} time={time} open={setExperience} close={()=>setExperience(null)}/>:experience==='shore'?<ShoreControls state={shore} change={setShore} leave={spot=>{if(Array.isArray(spot))setTeleport(t=>({room:'sirocco',seq:t.seq+1,spot}));setExperience(null)}}/>:experience?.startsWith?.('between:')?<BetweenPanel playerNear={playerNear} key={experience} id={experience.slice(8)} zone={zone} time={time} weather={weather} books={books} read={id=>{setHeldBook(id);setExperience(null);readHeldBook(id)}} jump={jump} open={setExperience} close={()=>setExperience(null)} records={()=>{setExperience(null);page('activities')}}/>:experience==='bookbar'||experience?.startsWith?.('arts:')?<ArtsPanel weather={weather} id={experience==='bookbar'?'pair':experience.slice(5)} zone={zone} season={season} time={time} books={books} heldBook={heldBook} read={id=>{setHeldBook(id);setExperience(null);readHeldBook(id)}} close={()=>setExperience(null)} jump={jump} open={id=>setExperience('arts:'+id)} seated={!!seatStatus} third={()=>setMode('third')}/>:experience==='dream:flight'?<FlightControls realm={realm} dream={dream} land={()=>setExperience(null)}/>:experience?.startsWith?.('dream:')?<DreamPanel ride={startRide} key={experience} id={experience.slice(6)} fly={()=>{setMode('third');setExperience('dream:flight')}} teleport={teleport} zone={zone} season={season} seated={!!seatStatus} enter={dream.enter} close={()=>setExperience(null)} read={()=>{setExperience(null);page('books')}}/>:experience?.startsWith?.('forest-spa-')?<ForestSpaPanel enter={dream.enter} character={character} station={experience.slice(11)} season={season} weather={weather} time={time} onSeason={chooseSeason} onWeather={setWeather} onTime={setTime} books={books} onRead={id=>{setHeldBook(id);setExperience(null);readHeldBook(id)}} onClose={()=>setExperience(null)}/>:experience?.startsWith?.('candy-factory-')?<CandyFactoryPanel station={experience.slice(14)} season={season} time={time} onClose={()=>setExperience(null)}/>:experience?.startsWith?.('alley-')?<AlleyShopPanel id={experience.slice(6)} onClose={()=>setExperience(null)}/>:experience?.startsWith?.('quiet-spring')?<SpringRestPanel kind={experience} onClose={()=>setExperience(null)}/>:experience?.startsWith?.('quiet-')?<QuietActivityPanel kind={experience} weather={weather} onClose={()=>setExperience(null)}/>:experience&&<Experiences book={books.find(b=>b.id===heldBook)} kind={experience} onClose={()=>setExperience(null)}/>}
 {isOverlay&&<div className="drawer-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><aside className="drawer" data-notebook={notebook||undefined} data-panel-kind={adding||editing?'editor':current?'reader':panel} role="dialog" aria-modal="true" aria-label="서가 기록"><SheetHandle initial={.88}/><div className="drawer-tools">
 {!notebook&&<span className="sheet-title">{drawerTitle}</span>}
 <PanelMover name="서가·북카페 창" label={drawerTitle}/>
 {notebook&&<span className="notebook-title">{drawerTitle}</span>}
 {readerActions}
 {canExpand&&<button type="button" className="drawer-resize" aria-label={notebook?'원래 크기로 돌아가기':'공책 최대화'} title={notebook?'원래 크기로 돌아가기':'공책 최대화'} onClick={e=>{
  const drawer=e.currentTarget.closest('.drawer')
  setMaximized(!maximized)
  drawer.scrollTo(0,0)
 }}>{notebook?<Minimize2 size={18}/>:<Maximize2 size={18}/>}</button>}
 <button aria-label="기록 닫기" className="drawer-close" onClick={close}><X size={20}/></button>
 </div>
 {pocket&&!onExplore&&<div hidden={Boolean(current)||adding}>{quickShelf}</div>}
 {panel==='books'&&<div hidden={Boolean(current)||adding}><LibraryShelf genres={genres} books={books} placements={placementState.placements} archive={archive.data} onArchive={archive.update} onPlacements={placementState.replace} onSelect={openFromShelf} onAdd={()=>registerBook('읽고 싶음')} owner={canEditShelf} initialGenre={shelfGenre}/></div>}{archive.error&&isOverlay&&<p role="alert">{archive.error}</p>}
 {current&&!editing&&<><div className="reader-summary"><h2>{current.title}</h2><span>{[current.author,current.category].filter(Boolean).join(' · ')}</span>{(placementState.error||placementNotice)&&<small role="status">{placementState.error||placementNotice}</small>}<RecordSaveStatus/></div><BookDetailTabs key={current.id} bookId={current.id} initialTab={pocket?(writing?'record':'history'):origin?.tab||(panel==='activities'?'record':undefined)}>{(tab,writeNote)=><>

 <div className="record-info" hidden={tab!=='info'}>

  <NotebookSpread labels={['책과 표지','작품 정보']}>
   <div>
    <div className="book-preview-pair"><div className="detail-book" style={{background:current.color}}>{current.cover?<CoverImage url={current.cover} title={current.title}/>:<><h3>{current.title}</h3><p>{current.author}</p></>}</div><div className="book-preview-spine" style={{'--book-color':current.color||'#536354','--book-width':`${bookSpinePixels(current.pages)}px`}}>{spineSource(current.spine)?<img src={spineSource(current.spine)} alt={current.title+' 책등'}/>:current.title}</div></div>
    <div className="stats-tile">{statusLabel(current.status)} · {current.rating?`★ ${current.rating}/5`:'별점 없음'}{current.status==='완독'?` · ${current.completed?completionLabel(current.completed):'완독일 미정'}`:''}</div>
    <div className="editor-buttons book-tools">{!onExplore&&<button onClick={()=>{setHeldBook(current.id);close()}}><BookOpen size={15}/>책 들고 돌아가기</button>}{heldBook===current.id&&<button onClick={()=>setHeldBook(null)}><Library size={15}/>책 돌려놓기</button>}<a className="button" href={discussionLink(current)} target="_blank" rel="noopener noreferrer">독서 토론 <ExternalLink size={14}/></a></div><button className="book-favorite" disabled={!canEditShelf} aria-pressed={Boolean(archive.data.books[current.id]?.favorite)} onClick={()=>archive.update(a=>({...a,books:{...a.books,[current.id]:{...a.books[current.id],favorite:!a.books[current.id]?.favorite}}}))}><Star size={14}/>{archive.data.books[current.id]?.favorite?'아끼는 책 전시에서 빼기':'아끼는 책으로 전시'}</button>
   </div>
   <div>
    <div className="book-extra">{[
     ['원제',current.originalTitle],['ISBN',current.isbn],['판본',current.edition],['최초 출간',current.firstYear],
     ['국가',current.country],['원어',current.language],['장르',current.genre],['역자',current.translator],
     ['출판사',current.publisher],['페이지 수',current.pages?`${current.pages}쪽`:null],['키워드',current.keywords],
     ['소장 판본 출판 연도',current.publicationYear],['독서 상태',statusLabel(current.status)],['완독 날짜',current.status==='완독'?completionLabel(current.completed):''],
     ['분류',current.category]
    ].filter(([,value])=>value).map(([label,value])=><div key={label}><b>{label}</b><span>{value}</span></div>)}</div>
    {placementState.error&&<p className="help-text">{placementState.error}</p>}
    {canEditShelf&&<BookPlacementEditor books={books} genres={genres} key={current.id} book={current} placements={placementState.placements} onPlace={place}/>}
    <p className="help-text">독서 시간 {Math.floor((readingTimes[current.id]||0)/60)}분 {Math.floor((readingTimes[current.id]||0)%60)}초</p>
    <BookAladinLink book={current} editable={canEditShelf}/>
   </div>
  </NotebookSpread>
 </div>
 {tab==='record'&&<ReadingRecord focus={origin} expanded={notebook} key={current.id} book={current} entry={archive.data.books[current.id]} editable={canEditShelf} onSave={(base,edits)=>saveReading(current,base,edits)}/>}
 {['analysis','history'].includes(tab)&&<BookLiteraryArchive aiAccess={analysis} expanded={notebook} library={books} archive={archive.data} focus={origin} view={tab} key={tab+current.id} book={current} entry={archive.data.books[current.id]} editable={canEditShelf} writeNote={field=>{setOrigin({tab:'record',field});writeNote()}} onSave={entry=>archive.update(a=>{
  const existing=a.books[current.id]||{}
  const updated={...existing,...entry,sessionId:existing.sessionId,favorite:existing.favorite,journal:existing.journal,meta:{...existing.meta,...entry.meta,status:current.status}}
  if(tab==='history'){
   const active=currentSession(current,existing)
   if(active){
    const row=entry.history.find(h=>h.id===active.id)
    if(!row){
     updated.sessionId=null
     updated.journal={notes:'',quote:'',rating:0}
     updated.meta={...updated.meta,status:'읽고 싶음',completed:''}
    }else if(row.status==='완독')updated.meta.completed=row.end||''
   }
  }
  const peers=Object.entries(a.books).filter(([id,e])=>id!==current.id&&e.volume?.id===existing.volume?.id).map(([,e])=>e)
  return saveVolume(a,current.id,existing.volume?checkNames(updated,peers,message=>window.confirm(message)):updated,existing.volume)
 })}/>}
 </>}</BookDetailTabs></>}
 {(adding||editing)&&<>{publisher&&<p className="eyebrow">공개 서재 관리 · 책 정보가 공개됩니다</p>}<BookEditor suggestion={adding?suggestedBook:null} onShelf={onExplore&&pocket&&!editing?undefined:returnShelf} fromActivity={panel==='activities'} archive={archive.data} library={books} initialStatus={registrationStatus} key={adding?'new-'+registrationStatus:current?.id} book={editing?current:null} onSave={saveBook} onDelete={deleteBook} onCancel={()=>{setEditing(false);setAdding(false);if(!current&&panel!=='activities')returnShelf()}}/></>}
 {['cafe','cafe-mail','cafe-menu','cafe-books','cafe-posters','cafe-sign'].includes(panel)&&<CafePanel character={character} onClose={()=>setPanel('')} key={panel} notice={cafeNotice} initialSection={{'cafe-mail':'mail','cafe-menu':'menu','cafe-books':'books','cafe-posters':'posters'}[panel]||'invitation'} config={cafeConfig} books={books} owner={!db||catalogOwner||!!pin} onSave={saveCafe}/>}
 {panel==='inventory'&&<InventoryPanel book={books.find(b=>b.id===heldBook)} read={()=>readHeldBook(heldBook)} putBack={()=>setHeldBook(null)}
   shelf={()=>page('books')} passport={()=>page('passport')} {...{blanket,toggleBlanket,chair}} fly={variant=>{close();dream.start(true,variant)}}/>}
 {panel==='passport'&&<PlacePassport/>}
 {panel==='settings'&&<><SettingsTabs initialSection={new URLSearchParams(window.location.search).has('share')?'share':undefined} sections={[
 {id:'space',label:'공간 연출',content:<><h3>그래픽 품질</h3><select aria-label="그래픽 품질" defaultValue={qualityChoice()} onChange={e=>setQualityChoice(e.target.value)}><option value="auto">기기 자동 감지</option><option value="desktop">PC · 정밀</option><option value="mobile">모바일 · 가벼움</option></select><h3>시간대</h3><div className="choice-row">{TIME_CHOICES.map(([v,n])=><button key={v} className={time===v?'chosen':''} onClick={()=>setTime(v)}>{n}</button>)}</div>
<SeasonSettings season={season} weather={weather} onSeason={chooseSeason} onWeather={setWeather}/>

</>},
 {id:'controls',label:'조작·캐릭터',content:<><h3>화면 표시</h3><DisplayOptions/><div className="choice-row"><button aria-pressed={showRooms} onClick={()=>setShowRooms(v=>!v)}>방 이동 버튼 표시</button><button aria-pressed={showWelcome} onClick={()=>{setShowWelcome(true);setWelcomeOpen(true);close()}}>저택 안내 다시 보기</button></div>
<InterfaceSettings/>{onReturnTitle&&<button type="button" onClick={onReturnTitle}>타이틀 화면으로 돌아가기</button>}<CharacterPicker character={character} onChange={setCharacter}/>
<CameraSettings/><h3>이동 시점</h3><div className="choice-row">{[['first','1인칭'],['third','3인칭']].map(([v,n])=><button key={v} className={mode===v?'chosen':''} onClick={()=>{setMapOpen(false);setMode(v)}}>{n}</button>)}</div><p className="help-text">시간과 날씨는 가상 서재의 연출입니다. 방 이동은 우측 상단 지도를 이용하세요.</p><ShortcutGuide/></>},
 {id:'share',label:'계정·공유',content:<>
 {(pin||!session?.user)&&<ManorSettings manor={pin} db={db}/>}
 {!pin&&db&&<details open={Boolean(session?.user)}><summary>기존 이메일 계정</summary>
  <AccountSettings db={db} session={session} owner={catalogOwner}/>
  {catalogOwner&&<button onClick={()=>{
   if(!publisher&&!confirm('공개 서재 관리로 전환할까요? 이 모드에서는 책 정보가 방문자에게도 공개됩니다. 개인 감상은 계속 비공개입니다.'))return
   setSelected(null);setHeldBook(null);setEditing(false);setAdding(false)
   setBooks(publisher?shelfWithEdits(sourceBooks.current):sourceBooks.current)
   setPublicMode(!publisher)
  }}>{publisher?'개인 서가로 돌아가기':'공개 서재 관리로 전환'}</button>}
 </details>}
 <details open={new URLSearchParams(location.search).has('share')}><summary>공유받은 서가 열기{session?.user&&(!pin||pin.linked)?' · 내 목록 공유':''}</summary>
  <ShareAccess db={db} session={session} books={books}/>
 </details>
 {!pin&&<><SyncStatus/>{publisher&&<LegacyBookImport db={db} owner={publisher} onImported={()=>window.dispatchEvent(new Event('focus'))}/>}</>}<button onClick={()=>copyText(window.location.href)}><Copy size={15}/>{copyDone?'링크가 복사되었습니다':'친구 초대 링크 복사'}</button></>}
 ]}/></>}

 {panel==='music'&&<RecordShelf selection={recordSelection} onSelect={selectRecord} tracks={recordTracks}/>}
 {panel==='activities'&&<div hidden={Boolean(current)||adding}><LibraryActivity analysis={analysis} initial={activity} key={activity} books={books} archive={archive.data} onArchive={archive.update} owner={canEditShelf} legacyNote={noteText} onRegister={()=>registerBook('완독')} onOrder={suggestion=>registerBook('읽고 싶음',suggestion)} onBook={openFromShelf} onCatalog={()=>page('books')} onMusic={()=>page('music')} onMovies={()=>page('movies')}/></div>}
 {panel==='movies'&&<MovieJournal/>}
 {panel==='travel'&&<><p className="eyebrow">LITTLE MOMENTS</p><h2>{({movies:'영화 기록',travel:'여행 기록'})[panel]}</h2><div className="placeholder"><span>{({movies:'🎞️',travel:'✈️'})[panel]}</span><h3>이 방의 기록을 준비하고 있어요.</h3><p>메뉴는 연결되어 있으며, 실제 기록 저장과 음악 재생 기능은 다음 개발 단계에서 구현합니다.</p></div></>}
 </aside></div>}
 </div>}
