import BetweenWorld,{noticeGround} from './between/BetweenWorld.jsx'
import {byId,present,originOf} from './between/plan.js'
import {journal} from './between/journal.js'
import {artsZone,station,LOFT,TABLE_POSITIONS} from './arts/plan.js'

import {inGarden} from './conservatory/plan.js'
import {exhibits,available} from './conservatory/catalog.js'

import {plantStops,artsSnapshot} from './arts/collection.js'
import {performanceSnapshot,subscribePerformance,stagePose} from './arts/performance.js'
import Costume from './arts/Costume.jsx'
import {HALL,arrivalStep} from './arrival.js'
import {subscribeDream,dreamSnapshot,dreamClimate} from './dream/discoveries.js'
import {REALMS,nearbyDreamStop,stopById} from './dream/atlas.js'
import {seatRider} from './dream/guardianMotion.js'
import {visibleRaycastMeshes} from './visibleRaycast.js'
import WorldEntryReady from './WorldEntryReady.jsx'
import {createFlightCollision} from './flightCollision.js'
import {useTransportAudio} from './useTransportAudio.js'
import {advanceTavern,openTavernDoor} from './tavernState.js'
import {stampPassport} from './passport.js'
import {TransportStation,RidingTransport} from './LibraryTransport.jsx'
import {VEHICLES,transportFor,nearStation} from './transportLayout.js'
import {boardTransport,dismountTransport,advanceTransport,rideHeight,transportAction} from './transportMotion.js'
import {publishTransport,canBoardTransport,transportHud,parkTransport} from './transportState.js'
import {completedSeatActivities} from './passportProgress.js'
import {walkSnapshot,setWalkFeedback} from './walkFeedback.js'
import {RainCorridor,HerbTeaCorner} from './QuietSpaces.jsx'
import {useRainCorridorAudio} from './rainCorridorAudio.js'
import {quietActionAt} from './quietLayout.js'
import {quietMotion} from './quietActivities.js'
import {spaVisitSnapshot,updateSpaVisit,endSpaRest,leaveSpa} from './forestSpaState.js'
import {startSpaRest,isSpaSeat,sipAtSpa,advanceSpaSip,spaPosture} from './spaRest.js'
import {SPA_ZONES,spaBathAt,spaActionAt} from './forestSpaLayout.js'
import {SPRING_POOL} from './basementLayout.js'
import {advanceThermalDoors,makeThermalDoors,thermalDoorBlocks} from './thermalDoors.js'
import {waterPosition,advanceSpaWater,requestSpaReturn} from './forestSpaMotion.js'
import {groveTarget,groveY,groveZones,gate as groveGate} from './whisperGarden.js'
import useForestSpaAudio from './useForestSpaAudio.js'
import {beginSpringVisit,leaveSpringVisit,springDryProgress,SPRING_CUP_SHELF} from './springRest.js'
import {setPrivateSeat,privateSnapshot,privateSeatMotion} from './privateRest.js'
import {isDrinkRestSeat,isCafeDrinkSeat,createBookBarRest,applyBookBarAction,requestBookBarStand,advanceBookBarRest,bookBarCanStand,bookBarRestLabel} from './bookBarRest.js'
import {drinkSnapshot,collectDrink} from './cafeDrink.js'
import {clickFloorTarget} from './clickFloorTarget.js'
import {createCameraGestures} from './cameraGestures.js'
import {cameraSettings,observerMode,publishCameraView} from './cameraPreferences.js'
import useWorldCamera from './useWorldCamera.js'
import FirstPersonArms from './FirstPersonArms.jsx'
import {SeasonContext} from './SeasonContext.js'
import WinterGarden from './WinterGarden.jsx'
import {advanceWinter,createWinterPlay,WINTER_TREE} from './winterPlay.js'
import {resolvedSeason,seasonEvent,hasSnowCover} from './seasonPalette.js'
import {SeasonalOutdoors,SeasonalInteriors} from './SeasonalDetails.jsx'
import {setInteractionWorld} from './interactionReach.js'
import {shortcutAllowed,shortcutAction} from './shortcuts'
import {applyCinemaAction,advanceCinemaSnack,returnCinemaSnack,cinemaSeatMotion,cinemaBodyRecline} from './cinemaActions.js'
import {readCinemaKit} from './cinemaKitState'
import {recordStorage} from './recordStorage'
import CinemaKit from './CinemaKit'
import {cinemaCurtain} from './cafeExpansion'
import {findClickPathAsync,enteringCafe} from './clickNavigation'
import BookCafe from './BookCafe'
import useCandyFactoryAudio from './useCandyFactoryAudio.js'
import VillageAlley from './VillageAlley.jsx'
import {entry,filmZone,approachPitch as streetPitch} from './filmAlley/places.js'
import {collectTicket} from './filmAlley/records.js'
import {visitAt,factoryRoom,factoryArrival,alleyZone,alleyPortalTransition,alleyFloorLift} from './villageLayout.js'
import {cafeEntranceBlocks} from './cafeEntrance.js'
import {studyGardenDoorBlocks} from './studyGardenDoor.js'
import VegetationSun from './VegetationSun'
import {useEnvironmentAudio} from './environmentAudio'

import {ManorClouds} from './VoyageNature.jsx'
import DriftingClouds from './DriftingClouds'
import {sceneLighting} from './natureMood'
import WetTrail from './WetTrail.jsx'
import {createWetTrail,clearWetTrail,leaveWater,advanceTrail} from './wetTrail.js'
import Basement from './Basement'
import {EastMeadow} from './EastMeadow'
import EstateLandscape from './EstateLandscape'
import SeaVeranda from './SeaVeranda'
import {tourEnabled} from './FurnitureTourPanel'
import {createFurnitureTour,advanceFurnitureTour} from './furnitureTour'
import StaticBatch from './StaticBatch'
import SceneBudget from './SceneBudget'
import {profiling,FrameProfiler} from './PerformancePanel'
import LoungeBlanket from './LoungeBlanket'
import {toggleGlassDoor} from './greenhouseLayout'
import StudyRoom from './StudyRoom'
import {toggleStudyDoor} from './studyLayout'
import {movementVector,facingForMovement,frontViewYaw,behindViewYaw} from './cameraMovement'
import {ATTIC_EXPANSION} from './atticLayout'
import PaperSpirits from './PaperSpirits'
import AtmosphereDetails from './AtmosphereDetails'
import TallStacks from './TallStacks'
import Greenhouse from './Greenhouse'
import FacadeModel from './FacadeModel'
import InteractiveProps from './InteractiveProps'
import {makeLadders,advanceLadders,toggleLadder,boardLadder,advanceRider} from './ladderSystem'
import React,{lazy,Suspense,useEffect,useMemo,useRef,useState} from 'react'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {OrthographicCamera} from '@react-three/drei'
import * as THREE from 'three'
import Weather from './Weather'
import SecretDetails from './SecretDetails'
import {WORLD_HEIGHT_SCALE} from './worldScale'
import {bookBarFloorLift} from './readingLoungeLayout.js'
import AvatarModels from './AvatarModels'
import GroundFloor from './GroundFloor'
import WorldAdditions from './WorldAdditions'
import InteriorDetails from './InteriorDetails'
import Mezzanine from './Mezzanine'
import {candyFactoryAccess} from './candyFactoryState.js'
import {SEA_ZONES,isSeaSide,isOceanSeat} from './seaWalk.js'
import {movePlayer,floorName,walkHeight} from './navigation'
import {makeStacks,ROOM_SPOTS,zoneAt} from './layout'
import {interactionAt} from './interactions'
import {createHintScheduler} from './interactionScheduler'
import {startInteractionTrace} from './interactionMetrics'
import {toggleVerandaDoor} from './doorMotion'
import PlacedBooks from './PlacedBooks'
import LibraryDetails from './LibraryDetails'
import MainRoomDetails from './MainRoomDetails'
import {HallDetails} from './RoomDetails'
import {SEATS,startSitting,startStanding,advanceSeating} from './seating'

const MOVE=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
const ConservatoryWing=lazy(()=>import('./conservatory/Wing.jsx'))
const Expedition=lazy(()=>import('./dream/Expedition.jsx'))
const WormRide=lazy(()=>import('./filmAlley/WormRide.jsx'))
const ChocolateVoyage=lazy(()=>import('./ChocolateVoyage.jsx'))
const ShoreRetreat=lazy(()=>import('./ShoreRetreat.jsx'))
const EstateFlight=lazy(()=>import('./dream/DragonFlight.jsx'))
const WhisperGarden=lazy(()=>import('./WhisperGarden.jsx'))
const DreamStage=lazy(()=>import('./dream/DreamStage.jsx'))
import ArtsWing from './arts/ArtsWing.jsx'
const AtticDiscoveries=lazy(()=>import('./dream/AtticDiscoveries.jsx'))
const AtticGLB=lazy(()=>import('./AtticGLB'))
function approachPitch(x,z,mode){
 if(mode==='third'&&visitAt(x,z)==='bonbon')return Math.abs(x-factoryRoom.x)<13?-.14:-.405
 return streetPitch(x,z,mode)
}
function WalkControl({winterPlay,mapPlayer,shore,flying,saddle,showCoast,showFactory,trail,arrival,season,thermalDoors,time,weather,gardenDoor,cafeDoor,entranceDoor,playerPosition,verandaDoor,blanket,onBlanket,glassDoor,studyDoor,onMusic,ladders,onExperience,onCloseSecret,mode,blocked,joy,books,onZone,teleport,character,heldBook,layout,entranceOpen,gateReady,gateOpening,onKey,onInteraction,onToggleEntrance,onOpenNotes,onGenre,onTravel,onRead,canPlace,onPlaceNearby,onSeatStatus}) {
  const realm=teleport?.realm
  const winter=useMemo(()=>winterPlay??createWinterPlay(),[winterPlay])
  const snowy=hasSnowCover(season,weather)
  const {gl,scene,camera,invalidate,size}=useThree()
  const clearArea=useRef(null)
  const ray=useMemo(()=>new THREE.Raycaster(),[])
  const cameraYaw=useRef(0)
  const avatar=useRef()
  const moving=useRef(false)
  const visitedSecret=useRef(false)
  const pose=useRef({amount:0})
  const privateLean=useRef(0)
  const flightCollision=useMemo(()=>createFlightCollision(scene),[scene]);const transportInput=useRef({vertical:0,boost:0});
  const transportTick=useRef(0)
  const lastSeatStatus=useRef('')
  const inSpa=useRef(false)
  useEffect(()=>()=>{if(inSpa.current)leaveSpa()},[])
  const currentZone=useRef(''),filmVisit=useRef(null)
  const lastHint=useRef('')
  const hintScheduler=useMemo(()=>createHintScheduler(),[])
  const state=useRef({x:0,z:23,level:0,yaw:0,bodyYaw:0,pitch:0,keys:new Set(),pointer:null,lx:0,ly:0,seated:null})
  const autoWalk=useRef(null),tap=useRef(null),destination=useRef()
  const touch=useRef(new Map())
  const zoom=useRef(1)
  const tour=useRef(null)
  const status=useRef({}),input=useRef(null)
  const visitStop=id=>{
    if(byId[id]?.shore)return status.current.onExperience('shore:'+id)
    if(id!=='skim')return status.current.onExperience('between:'+id)
    const s=state.current
    s.yaw=0;s.bodyYaw=0;s.pitch=.22;s.manualOrbit=false
    window.dispatchEvent(new Event('sea-skip'))
  }
  const cameraDriver=useWorldCamera({mode,blocked,player:state,avatar,pose,moving,zoom,cameraYaw,clearArea,character,input})
  useEffect(()=>{autoWalk.current=null;state.current.keys.clear();input.current?.reset()},[mode])
  state.current.character=character
  useTransportAudio(state)
  useEffect(()=>{
    if(!tourEnabled)return
    const publish=()=>window.dispatchEvent(new CustomEvent('library-tour-status',{detail:{running:Boolean(tour.current?.running),label:tour.current?.label,results:[...(tour.current?.results||[])]}}))
    const stop=()=>{if(tour.current?.running){Object.assign(state.current,tour.current.saved,{seated:null});state.current.keys.clear();tour.current.running=false;publish()}}
    const start=e=>{if(status.current.blocked||status.current.mode!=='third'||state.current.seated)return;stop();tour.current=createFurnitureTour(state.current,e.detail==='bed',status.current.world);publish()}
    const key=e=>{if(MOVE.includes(e.code)||e.code==='Escape')stop()}
    window.addEventListener('library-tour-start',start);window.addEventListener('library-tour-stop',stop);window.addEventListener('keydown',key)
    const timer=setInterval(publish,500)
    return()=>{clearInterval(timer);window.removeEventListener('library-tour-start',start);window.removeEventListener('library-tour-stop',stop);window.removeEventListener('keydown',key)}
  },[])
  const remembered=useRef(null),checkpoint=useRef(0)
  useEffect(()=>{
    const save=()=>{
     if(remembered.current&&recordStorage.getItem('mll-last-visit')!==remembered.current){
      try{recordStorage.setItem('mll-last-visit',remembered.current)}catch{window.dispatchEvent(new CustomEvent('library-launch-error',{detail:'마지막 위치를 저장하지 못했습니다.'}))}
     }
    }
    const timer=setInterval(save,5000)
    window.addEventListener('pagehide',save)
    document.addEventListener('visibilitychange',save)
    return()=>{clearInterval(timer);window.removeEventListener('pagehide',save);document.removeEventListener('visibilitychange',save);save()}
  },[])
  const bookcases=useMemo(()=>layout.sections.flatMap(section=>section.cases.map(c=>({x:c.x,z:c.z,genre:section.genre.id,slot:(c.number-1)*24}))),[layout])
  status.current={joy,blanket,onMusic,onExperience,onBlanket,gateOpening,blocked,mode,onKey,gateReady,onToggleEntrance,onOpenNotes,onGenre,entranceOpen,onTravel,onRead,bookcases,heldBook,canPlace,onPlaceNearby,world:{realm,time,weather,season,snowman:snowy?winter.man:null,thermalDoors,end:layout.end,gateReady,entranceOpen,entranceDoor,ladders,studyDoor,glassDoor,verandaDoor,cafeDoor,gardenDoor}}
  useEffect(()=>{
    if(trail)clearWetTrail(trail)
    const room=teleport?.room||teleport
    if(room==='secret'||room==='candySecret'&&!candyFactoryAccess.secret)return
    const spot=teleport?.spot||ROOM_SPOTS[room]
    if(spot) {
      let [x,z,level,yaw,bodyYaw]=spot
      if(teleport.seq===0&&arrival&&!arrival.animate){
        const y=walkHeight(x,z,level,status.current.world)
        if(y===null||Math.abs(y-level)>.06)[x,z,level,yaw,bodyYaw]=HALL
      }
      const s=state.current
      if(s.ride&&s.ride.kind!=='hover')parkTransport(s.ride.kind,{x:s.ride.x,z:s.ride.z,level:s.ride.ground,yaw:s.ride.yaw});s.ride=null;publishTransport({riding:false,message:''})
      Object.assign(s,{x,z,level,yaw,bodyYaw:bodyYaw??-yaw,pitch:realm==='bridge'?-.38:(realm||((room==='veranda'||level>=7&&z< -30.3)&&status.current.mode==='third'))?-.22:approachPitch(x,z,status.current.mode),manualOrbit:false,cameraSnap:true,skyGaze:false,cinema:false})
      if(winter.man&&Math.hypot(x-winter.man.x,z-winter.man.z)<1)winter.man=null
      winter.close()
      cameraYaw.current=yaw;hintScheduler.invalidate();s.lastCafePoint=null
      autoWalk.current=null;s.keys.clear();s.seated=null;s.verandaPending=null;s.ritual=null;if(s.ladder)s.ladder.item.occupied=false;s.ladder=null;pose.current={amount:0}
    }
  },[teleport])
  useEffect(()=>{
    const s=state.current
    if(s.level===0&&Math.abs(s.z)<7&&s.x>layout.end-.95){s.x=layout.end-1.2;s.z=0}
  },[layout.end])
  useEffect(()=>{
    const s=state.current
    const canvas=gl.domElement
    const brakeTransport=()=>{if(s.ride)transportAction(s,'brake');s.keys.clear();autoWalk.current=null}
    const toggleTransport=()=>{
      if(status.current.world.realm||status.current.blocked||status.current.mode==='overview'||tour.current?.running||!s.ride&&!canBoardTransport(s))return
      const wasRiding=!!s.ride,ok=wasRiding?dismountTransport(s,status.current.world):boardTransport(s,status.current.world)
      autoWalk.current=null;s.keys.clear();hintScheduler.invalidate()
      publishTransport({riding:!!s.ride,kind:s.ride?.kind||transportFor(s.character),message:ok?'':wasRiding?'내릴 빈자리가 없습니다. 주변 공간을 비워주세요.':'작은 정거장 앞의 빈 공간에서 탑승해주세요.'})
      if(ok&&!wasRiding){s.skyGaze=false;s.ritual=null;window.dispatchEvent(new Event('library-third-person'))}
    }
    const transportCommand=e=>{if(!status.current.blocked&&!observerMode(status.current.mode))transportAction(s,e.detail)};
    const transportHold=e=>{if(!status.current.blocked)Object.assign(transportInput.current,e.detail)};
    const cinemaAction=e=>{if(status.current.blocked||tour.current?.running)return;let kit;try{kit=readCinemaKit(recordStorage.getItem('mll-cinema-kit'))}catch{kit={}};applyCinemaAction(s.seated,e.detail,kit)}
    const bookbarAction=e=>{if(!status.current.blocked&&!tour.current?.running)applyBookBarAction(s.seated,e.detail,drinkSnapshot())}
    const interact=()=>{
      const ui=status.current
      if(ui.blocked||ui.mode==='overview'||observerMode(ui.mode)||tour.current?.running)return
      const trace=profiling?startInteractionTrace({now:()=>performance.now(),requestFrame:callback=>requestAnimationFrame(callback),visible:()=>document.visibilityState==='visible',publish:detail=>window.dispatchEvent(new CustomEvent('library-interaction-result',{detail}))},{x:s.x,z:s.z,level:s.level}):null
      try{
      autoWalk.current=null;const action=interactionAt(s,ui,true)
      trace?.resolved(action?.type)
      hintScheduler.invalidate()
      if(!action)return
      if(action.type!=='wait')s.handAction=performance.now()
      s.keys.clear()
      if(action.type==='winter')winter.request('toggle')
      else if(action.type==='transport')toggleTransport()
      else if(action.type==='scentRoom')ui.onExperience('scent-'+action.kind)
      else if(action.type==='dream')ui.onExperience('dream:'+action.station)
      else if(action.type==='between')visitStop(action.station)
      else if(action.type==='arts')ui.onExperience('arts:'+action.station)
      else if(action.type==='telescope')ui.onExperience('telescope')
      else if(action.type==='whisper')visitGrove(action.station)
      else if(action.type==='forestSpa')ui.onExperience('forest-spa-'+action.station)
      else if(action.type==='quiet')ui.onExperience(action.kind)
      else if(action.type==='place')ui.onPlaceNearby?.(action.target)
      else if(action.type==='stand'){s.skyGaze=false;s.cinema=false;s.verandaPending=null;if(s.seated?.spaDrink?.coaster&&s.seated.spaDrink.stage!=='parked'){s.seated.waitForCup=true}else if(requestSpaReturn(s.seated,true)){}else if(requestBookBarStand(s.seated)){}else if(s.seated?.snack){s.seated.pendingStand=true;s.seated.snack=returnCinemaSnack(s.seated.snack)}else s.seated=startStanding(s.seated,ui.world);if(s.ritual){s.ritual=null;ui.onExperience(null)}}
      else if(action.type==='seat'){const sitting=action.sitting||startSitting(s,action.seat,ui.world);if(sitting){if(action.seat.bathing)beginSpringVisit();s.skyGaze=false;s.seated=sitting;if(action.seat.recliner)s.manualOrbit=false;if(cameraSettings().autoLifestyle){s.walkingCamera={yaw:s.yaw,pitch:s.pitch,zoom:zoom.current};s.yaw=isOceanSeat(action.seat)?0:-action.seat.turn-.4;s.pitch=0}}}
      else if(action.type==='door'){
        // Do not swing the door through a visitor standing in its sweep.
        if(ui.entranceOpen&&s.z>10.1&&s.z<12.05&&Math.abs(s.x)<1.8)return
        ui.onToggleEntrance?.(!ui.entranceOpen)
      }
      else if(action.type==='gardenWater')window.dispatchEvent(new Event('greenhouse-water-toggle'))
      else if(action.type==='glassDoor')toggleGlassDoor(ui.world.glassDoor,s)
      else if(action.type==='studyDoor')toggleStudyDoor(ui.world.studyDoor,s)
      else if(action.type==='studyLamp')window.dispatchEvent(new Event('study-lamp-toggle'))
      else if(action.type==='verandaDoor')toggleVerandaDoor(ui.world.verandaDoor,s)
      else if(action.type==='music')ui.onMusic?.()
      else if(action.type==='ladder')boardLadder(s,action.ladder,(x,z)=>walkHeight(x,z,0,ui.world)===0,(a,b)=>{const p=movePlayer(a,b.x-a.x,b.z-a.z,ui.world);return Math.hypot(p.x-b.x,p.z-b.z)<.01})
      else if(action.type==='ladderExit'){s.ladder.phase='descending';s.ladder.blocked=false}
      else if(action.type==='bookbar')ui.onExperience('bookbar')
      else if(action.type==='board')ui.onExperience(action.type)
      else if(action.type==='cinemaCurtain')cinemaCurtain.open=true
      else if(action.type==='tavernDoor')openTavernDoor()
      else if(action.type==='filmGate'){
       Object.assign(s,action.gate.kind==='candy'?factoryArrival(ui.mode):entry(action.gate));s.pitch=approachPitch(s.x,s.z,ui.mode);cameraYaw.current=s.yaw;s.cameraSnap=true;s.manualOrbit=false;s.keys.clear()
      }
      else if(action.type==='film')ui.onExperience('film:'+action.station)
      else if(action.type==='alleyShop')ui.onExperience('alley-'+action.shopId)
      else if(action.type==='candyFactory')ui.onExperience(action.station==='cruise'?'shore:chocolate':'candy-factory-'+action.station)
      else if(action.type==='cafeExhibition')ui.onExperience({type:'cafe-sign',exhibition:true,goodsZone:action.goodsZone})
      else if(action.type==='cafePrivate')ui.onExperience({type:'cafe-sign',privateBooking:true,roomId:action.roomId})
      else if(action.type==='cafePantry')ui.onExperience('private-pantry')
      else if(action.type==='cinemaLobby')ui.onExperience({type:'cafe-sign',cinemaLobby:true})
      else if(action.type==='cafeMail')ui.onExperience('cafe-mail')
      else if(action.type==='cafeMenu')ui.onExperience('cafe-menu')
      else if(action.type==='cafePickup'){if(!collectDrink())ui.onExperience({type:'cafe-sign',text:'음료 수령\n주문대의 작은 메뉴판에서 음료를 골라주세요. 준비된 잔을 이곳에서 받을 수 있어요.'})}
      else if(action.type==='cafeMagazine')ui.onExperience('cafe-posters')
      else if(action.type==='cafeBooks')ui.onExperience('cafe-books')
      else if(action.type==='cafeGoods')ui.onExperience({type:'cafe-sign',goodsZone:true})
      else if(action.type==='cafe')ui.onExperience('cafe')
      else if(action.type==='minigame')ui.onExperience(action.game)
      else if(action.type==='blanket')ui.onBlanket()
      else if(action.type==='key')ui.onKey?.()
      else if(action.type==='notes')ui.onOpenNotes?.(action.section)
      else if(action.type==='shelf')ui.onGenre?.(action.genre)
      else if(action.type==='travel')ui.onTravel?.(action.to)
      else if(action.type==='read')ui.onRead?.(ui.heldBook)
      }finally{trace?.finish()}
    }
    const cancelWalk=()=>{if(s.ride?.kind==='bicycle')brakeTransport();autoWalk.current=null;tap.current=null;setWalkFeedback('idle')}
    const alignCamera=()=>{
      if(status.current.blocked||status.current.mode==='overview'||tour.current?.running)return
      const facing=status.current.mode==='first'&&!s.seated?-s.yaw:s.bodyYaw
      s.bodyYaw=facing;s.yaw=behindViewYaw(facing);s.pitch=0;s.skyGaze=false;s.cinema=false;s.manualOrbit=false
      s.pointer=null;tap.current=null;touch.current.clear();input.current?.reset();cameraDriver.align();zoom.current=1
      window.dispatchEvent(new Event('library-third-person'))
    }
    const keyDown=e=>{
      const ui=status.current
      const descentKey=s.ride?.kind==='hover'&&[...MOVE,'ControlLeft','ControlRight','Space','ShiftLeft','ShiftRight'].includes(e.code)&&!e.metaKey&&!e.altKey&&!e.target?.closest?.('input,textarea,select,[contenteditable]')
      if(ui.blocked||ui.mode==='overview'||observerMode(ui.mode)||(!shortcutAllowed(e)&&!descentKey))return
      const command=shortcutAction(e)
      if(s.ride&&['KeyF','Space','ControlLeft','ControlRight'].includes(e.code)){e.preventDefault();if(e.code==='KeyF'&&!e.repeat)transportAction(s,'special');if(e.code==='Space'&&s.ride.kind==='bicycle')transportAction(s,'brake');if(e.code==='Space'&&s.ride.kind==='skateboard'&&!e.repeat)transportAction(s,'jump');if(s.ride.kind==='hover')s.keys.add(e.code);return}
      if(e.code==='Space'&&winter.open&&winter.action?.kind==='ready'){e.preventDefault();winter.request('throw');return}
      if(command==='close'){winter.close();brakeTransport();s.pointer=null;return}
      if(s.ride&&['read','blanket','posture','popcorn','cola','sky'].includes(command))return
      if(command==='read'&&ui.heldBook&&!s.seated?.seat.recliner){e.preventDefault();ui.onRead?.(ui.heldBook)}
      if(command==='blanket'&&(s.seated?.phase==='seated'||ui.blanket)&&!s.seated?.seat.recliner&&!s.seated?.seat.bathing){e.preventDefault();ui.onBlanket?.()}
      if(command==='posture'&&s.seated?.phase==='seated'&&(s.seated.seat.canLie||s.seated.seat.id==='spring-court-bench')){e.preventDefault();spaCommand({detail:'posture'})}
      if(command==='posture'&&s.seated?.phase==='seated'&&s.seated.seat.id==='attic-daybed'){e.preventDefault();posture({detail:s.seated.posture==='lying'?'sitting':'lying'})}
      if(MOVE.includes(e.code)||e.code==='ShiftLeft'||e.code==='ShiftRight'){e.preventDefault();autoWalk.current=null;s.keys.add(e.code)}
      if(command==='sky'&&s.seated?.seat.id==='attic-daybed'&&s.seated.posture==='lying')s.skyGaze=!s.skyGaze
      if(command==='sky'&&['meadow-rest','terrace-sofa'].includes(s.seated?.seat.id)){s.skyGaze=!s.skyGaze;if(s.skyGaze&&s.seated.seat.id==='terrace-sofa')stampPassport('terrace:sky')}
      if(['posture','popcorn','cola'].includes(command)&&s.seated?.seat.recliner){e.preventDefault();cinemaAction({detail:{posture:'recline',popcorn:'popcorn',cola:'cola'}[command]})}
      if(['posture','cola','sky'].includes(command)&&isDrinkRestSeat(s.seated?.seat.id)){e.preventDefault();bookbarAction({detail:{posture:'rest',cola:'sip',sky:'glass'}[command]})}
      if(command==='interact'){e.preventDefault();interact()}
      if(command==='align'){e.preventDefault();alignCamera()}
      if(command==='front'&&!tour.current?.running){
        e.preventDefault()
        const facing=ui.mode==='first'&&!s.seated?-s.yaw:s.bodyYaw
        s.bodyYaw=facing;s.yaw=frontViewYaw(facing);s.pitch=-.05;s.manualOrbit=true
        s.keys.clear();s.pointer=null
        window.dispatchEvent(new Event('library-third-person'))
      }
    }
    const keyUp=e=>s.keys.delete(e.code)
    const reset=()=>{transportInput.current={vertical:0,boost:0};brakeTransport();tap.current=null;s.pointer=null;touch.current.clear();input.current?.reset()}
    const walkTo=goal=>{
      const request={planning:true,goal};autoWalk.current=request;setWalkFeedback('planning')
      findClickPathAsync({x:s.x,z:s.z,level:s.level},goal,status.current.world,()=>autoWalk.current===request).then(path=>{
        if(autoWalk.current!==request)return
        autoWalk.current=path;setWalkFeedback(path?.length?'moving':path?'arrived':'unreachable',null)
      }).catch(()=>{if(autoWalk.current===request){autoWalk.current=null;setWalkFeedback('unreachable')}})
    }
    winter.walk=walkTo
    const manorClick=e=>{
      const ui=status.current,p=byId[e.detail]
      if(ui.blocked||s.ride||s.seated||s.ladder||ui.world.realm||observerMode(ui.mode)||ui.mode==='overview'||!present(p,ui.world,journal().found))return
      if(Math.abs(s.level-p.level)>.15&&!(s.z>32&&p.z>32)&&!(p.coastal&&s.level<=0&&isSeaSide(s.x,s.z)))return
      if(['tea','drawer','notes'].includes(p.id)&&!ui.gateReady)return
      s.keys.clear();autoWalk.current=null
      const goal={x:p.x,z:p.z,level:p.level,lookAt:{x:p.tx,z:p.tz},between:p.id}
      if(Math.hypot(s.x-p.x,s.z-p.z)<p.range)visitStop(p.id)
      else walkTo(goal)
    }
    window.addEventListener('between-object',manorClick)
    const artsClick=e=>{
      const ui=status.current,id=e.detail,d=artsSnapshot()
      if(ui.blocked||s.ride||s.seated||s.ladder||ui.world.realm||observerMode(ui.mode)||ui.mode==='overview'||(id==='glass'&&!d.unlocked))return
      const [tx,tz]=TABLE_POSITIONS[d.table]
      const field=exhibits[id]
      if(field&&(!available(field,ui.world.time)||s.z> -29))return
      const target=field||station(id)||plantStops.find(p=>p.id===id)||(id==='table'?{x:tx+.99,z:tz,level:LOFT}:null)
      if(!target||Math.abs(s.level-target.level)>.13)return
      const distance=Math.hypot(s.x-target.x,s.z-target.z)
      if(id==='door'&&distance>1.28)return
      s.keys.clear();autoWalk.current=null
      if(distance<(target.k?2.6:1.42)){ui.onExperience('arts:'+id);return}
      let point=field?.at||target
      if(target.k){
        const angle=Math.atan2(s.z-target.z,s.x-target.x)
        point=Array.from({length:12},(_,i)=>angle+Math.ceil(i/2)*(i%2?-1:1)*Math.PI/6)
          .map(a=>({x:target.x+1.12*Math.cos(a),z:target.z+1.12*Math.sin(a),level:target.level}))
          .find(p=>walkHeight(p.x,p.z,p.level,ui.world)!==null)
      }
      if(point)walkTo({...point,lookAt:target,exhibit:id})
    }
    window.addEventListener('arts-object',artsClick)
    const dreamClick=e=>{
      const ui=status.current
      if(ui.blocked||s.ride||s.seated||s.ladder||observerMode(ui.mode)||ui.mode==='overview')return
      const station=stopById(ui.world.realm,e.detail)
      if(!station||Math.abs(station.level-s.level)>.12)return
      s.keys.clear();autoWalk.current=null
      if(nearbyDreamStop(s,ui.world.realm,e.detail))ui.onExperience('dream:'+station.id)
      else walkTo({...station.at,level:station.level,lookAt:station})
    }
    const guidedWalk=e=>{
      if(s.seated||s.ladder||s.ride||tour.current?.running)return
      const goal=e.detail
      if(!goal)return
      const viaLanding=!status.current.world.realm&&[7.8,10.6].includes(s.level)&&[7.8,10.6].includes(goal.level)
      const artsLink=e.type==='arts-walk'&&!status.current.world.realm&&artsZone(floorName(s.x,s.z,s.level))&&artsZone(floorName(goal.x,goal.z,goal.level))
      if(!artsLink&&!viaLanding&&Math.abs(s.level-goal.level)>.15)return
      s.keys.clear();walkTo(goal)
    }
    const dreamDrink=()=>{
      if(s.seated?.phase==='seated'&&s.level>=7.8&&s.seated.posture!=='lying'&&drinkSnapshot())
        s.seated.spaDrink={...createBookBarRest(true),stage:'sipping'}
    }
    window.addEventListener('dream-object',dreamClick)
    window.addEventListener('dream-walk',guidedWalk)
    window.addEventListener('arts-walk',guidedWalk)
    window.addEventListener('dream-sip',dreamDrink)
    const floorTap=e=>{
      if(cameraDriver.pick(e)||document.pointerLockElement===canvas||observerMode(status.current.mode)||status.current.blocked||s.seated||s.ladder||tour.current?.running||s.keys.size||Math.hypot(status.current.joy?.x||0,status.current.joy?.y||0)>.1)return
      const rect=canvas.getBoundingClientRect()
      ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);ray.near=0;ray.far=240
      const goal=clickFloorTarget(ray.intersectObjects(visibleRaycastMeshes(scene),false),status.current.world,s)
      if(!goal)return
      if(s.ride){dismountTransport(s,status.current.world);setWalkFeedback('idle');return}
      walkTo(goal)
    }
    input.current=createCameraGestures({canvas,enabled:()=>!status.current.blocked&&status.current.mode!=='overview',mode:()=>status.current.mode,settings:cameraSettings,orbit:cameraDriver.rotate,zoom:cameraDriver.zoom,tap:floorTap,locked:()=>document.pointerLockElement===canvas})
    const {down,move,up,wheel}=input.current
    const suppressClick=e=>{if(observerMode(status.current.mode)||input.current.suppressClick()){e.preventDefault();e.stopImmediatePropagation()}}
    const contextMenu=e=>e.preventDefault()
    const visibility=()=>{if(document.hidden)reset()}
    const adjust=e=>{if(status.current.blocked)return;if(e.detail.zoom)cameraDriver.zoom(e.detail.zoom);else cameraDriver.rotate(e.detail)}
    const lock=()=>{if(status.current.blocked||observerMode(status.current.mode))return;if(document.pointerLockElement===canvas)document.exitPointerLock?.();else if(canvas.requestPointerLock)Promise.resolve(canvas.requestPointerLock()).catch(()=>publishCameraView({notice:'마우스 고정을 사용할 수 없어 드래그로 둘러볼 수 있습니다.'}))}
    const lockChanged=()=>{reset();publishCameraView({pointerLocked:document.pointerLockElement===canvas})}
    const handAction=()=>{s.handAction=performance.now()}
    let gestureScale=1
    const gestureStart=e=>{if(!status.current.blocked){e.preventDefault();gestureScale=1}}
    const gestureChange=e=>{if(status.current.blocked)return;e.preventDefault();if(!input.current.dragging()){cameraDriver.zoom(e.scale/gestureScale);gestureScale=e.scale}}
    const skyView=()=>{if(['meadow-rest','terrace-sofa'].includes(s.seated?.seat.id)){s.skyGaze=!s.skyGaze;if(s.skyGaze&&s.seated.seat.id==='terrace-sofa')stampPassport('terrace:sky')}}
    const verandaStart=e=>{
      if(!['tea','meditation'].includes(e.detail)||status.current.blocked)return
      if(s.seated?.phase==='seated'&&s.seated.seat.id.startsWith('veranda-')){s.ritual={kind:e.detail};status.current.onExperience(e.detail);return}
      if(s.seated)return
      const choices=SEATS.filter(seat=>seat.id.startsWith('veranda-')).sort((a,b)=>Math.hypot(s.x-a.entry.x,s.z-a.entry.z)-Math.hypot(s.x-b.entry.x,s.z-b.entry.z))
      for(const seat of choices){const sitting=startSitting(s,seat,status.current.world);if(sitting){autoWalk.current=null;s.keys.clear();s.seated=sitting;s.yaw=0;s.pitch=0;s.verandaPending=e.detail;return}}
      window.dispatchEvent(new CustomEvent('veranda-message',{detail:'방석 앞에 가까이 다가가 앉은 뒤 시작해주세요.'}))
    }
    const ritualState=e=>{if(s.seated?.seat.id.startsWith('veranda-'))s.ritual=e.detail}
    const quietOpen=e=>{if(status.current.blocked||s.ladder)return;if(s.seated){if(s.seated.seat.id==='rain-alcove-bench'&&s.seated.phase==='seated'&&e.detail==='quiet-rain')status.current.onExperience('quiet-rain');return;}const a=quietActionAt(s);if(a?.kind===e.detail){autoWalk.current=null;s.keys.clear();status.current.onExperience(a.kind)}}
    function visitGrove(id){
     const ui=status.current
     if(ui.blocked||ui.world.realm||s.seated||s.ladder||s.ride||observerMode(ui.mode)||ui.mode==='overview')return
     const station=groveTarget(id,s)
     if(!station)return
     s.keys.clear();autoWalk.current=null
     if(Math.hypot(s.x-station.x,s.z-station.z)>station.range){
      walkTo({x:station.at[0],z:station.at[1],level:groveY,lookAt:station,whisper:id})
     }else if(id==='gate'){
      ui.world.thermalDoors.bamboo=Math.max(.01,ui.world.thermalDoors.bamboo||0)
      walkTo({x:groveGate.x,z:groveGate.z+(s.z<groveGate.z?1.88:-1.88),level:groveY})
     }else{
      s.yaw=Math.atan2(station.x-s.x,s.z-station.z)
      s.bodyYaw=-s.yaw;s.manualOrbit=false
      ui.onExperience('whisper:'+id)
     }
    }
    const groveClick=e=>visitGrove(e.detail)
    window.addEventListener('whisper-visit',groveClick)
    const spaOpen=e=>{if(status.current.blocked||s.ladder||s.seated)return;const a=spaActionAt(s);if(a?.station===e.detail){autoWalk.current=null;s.keys.clear();status.current.onExperience('forest-spa-'+a.station)}}
    const spaCommand=e=>{
      const command=e.detail;if(s.level> -5||s.ladder||tour.current?.running)return
      if(s.seated&&['posture','sitting','reclined','lying'].includes(command)){
        const next=command==='posture'?(s.seated.posture==='lying'?'sitting':'lying'):command
        if(spaPosture(s.seated,next))updateSpaVisit({posture:next,pack:false})
        return
      }
      if(command==='sip'){sipAtSpa(s.seated,drinkSnapshot());return}
      if(command==='rest'){requestSpaReturn(s.seated);return}
      const station=spaActionAt(s)?.station
      if(command==='mirror'&&station==='dressing'){
        s.bodyYaw=-Math.PI/2;s.yaw=Math.PI/2;s.pitch=0;s.cameraSnap=true
        updateSpaVisit({mirror:true})
        window.dispatchEvent(new Event('library-third-person'))
        return
      }
      const bath=spaBathAt(station),moving=['swim','walk','float'].includes(command)
      if(!bath||s.seated||(moving?station!=='pool':!['soak','edge'].includes(command)))return

      const seat=command==='edge'?{...bath,id:'spa-'+station+'-edge',label:bath.label+' 가장자리',bathing:false,height:.23,anchor:bath.rim?{x:bath.rim.x,z:bath.rim.z}:{x:SPRING_POOL.x+SPRING_POOL.rx+.08,z:SPRING_POOL.z}}:bath
      const sitting=startSitting(s,seat,status.current.world);if(!sitting)return
      if(moving)sitting.spaWater={mode:command,elapsed:0}
      s.seated=sitting;s.keys.clear();autoWalk.current=null;s.skyGaze=false;if(station!=='pool'){s.yaw=Math.PI-bath.turn;s.pitch=0}if(seat.bathing)beginSpringVisit()
    }
    window.addEventListener('forest-spa-open',spaOpen)
    window.addEventListener('forest-spa-action',spaCommand)
    window.addEventListener('quiet-open',quietOpen)
    const openBookBar=()=>{if(!status.current.blocked)status.current.onExperience('bookbar')}
    window.addEventListener('bookbar-open',openBookBar)
    window.addEventListener('bookbar-rest',bookbarAction)
    window.addEventListener('veranda-start',verandaStart)
    window.addEventListener('veranda-ritual-state',ritualState)
    window.addEventListener('library-meadow-sky',skyView)
    const posture=e=>{if(s.seated?.phase==='seated'&&s.seated.seat.id==='attic-daybed'){s.seated={...s.seated,posture:['lying','reading','cinema'].includes(e.detail)?'lying':'sitting'};s.cinema=e.detail==='cinema';s.skyGaze=e.detail==='lying';s.yaw=e.detail==='lying'?0:-s.seated.seat.turn-.4;s.pitch=0}}
    window.addEventListener('library-seat-pose',posture)
    window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp)
    window.addEventListener('blur',reset)
    window.addEventListener('library-cinema-action',cinemaAction)
    window.addEventListener('library-interact',interact)
    window.addEventListener('library-transport-action',transportCommand);window.addEventListener('library-transport-input',transportHold)
    window.addEventListener('library-transport-toggle',toggleTransport)
    window.addEventListener('library-transport-brake',brakeTransport)
    window.addEventListener('library-cancel-walk',cancelWalk)
    window.addEventListener('library-align-camera',alignCamera)
    canvas.addEventListener('pointerdown',down)
    canvas.addEventListener('lostpointercapture',up)
    canvas.addEventListener('click',suppressClick,true)
    canvas.addEventListener('contextmenu',contextMenu)
    document.addEventListener('visibilitychange',visibility)
    document.addEventListener('pointerlockchange',lockChanged)
    window.addEventListener('library-camera-adjust',adjust)
    window.addEventListener('library-pointer-lock',lock)
    window.addEventListener('library-hand-action',handAction)
    canvas.addEventListener('wheel',wheel,{passive:false})
    canvas.addEventListener('gesturestart',gestureStart,{passive:false})
    canvas.addEventListener('gesturechange',gestureChange,{passive:false})
    window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)
    return ()=>{
      winter.walk=null
      window.removeEventListener('dream-object',dreamClick)
      window.removeEventListener('between-object',manorClick)
      window.removeEventListener('arts-object',artsClick)
      window.removeEventListener('dream-walk',guidedWalk)
      window.removeEventListener('arts-walk',guidedWalk)
      window.removeEventListener('dream-sip',dreamDrink)
      window.removeEventListener('whisper-visit',groveClick)
      window.removeEventListener('forest-spa-open',spaOpen)
      window.removeEventListener('forest-spa-action',spaCommand)
      window.removeEventListener('quiet-open',quietOpen)
      setPrivateSeat(null,false);privateSeatMotion.clear()
      window.removeEventListener('bookbar-open',openBookBar)
      window.removeEventListener('bookbar-rest',bookbarAction)
      window.removeEventListener('veranda-start',verandaStart)
      window.removeEventListener('veranda-ritual-state',ritualState)
      window.removeEventListener('library-seat-pose',posture)
      window.removeEventListener('library-meadow-sky',skyView)
      window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp)
      window.removeEventListener('blur',reset)
      window.removeEventListener('library-cinema-action',cinemaAction)
      cinemaSeatMotion.clear()
      window.removeEventListener('library-interact',interact)
      window.removeEventListener('library-transport-action',transportCommand);window.removeEventListener('library-transport-input',transportHold)
      window.removeEventListener('library-transport-toggle',toggleTransport)
      window.removeEventListener('library-transport-brake',brakeTransport)
      publishTransport({riding:false,available:false,message:''})
      window.removeEventListener('library-cancel-walk',cancelWalk)
      window.removeEventListener('library-align-camera',alignCamera)
      setWalkFeedback('idle')
      input.current?.reset()
      if(document.pointerLockElement===canvas)document.exitPointerLock?.()
      canvas.removeEventListener('pointerdown',down)
      canvas.removeEventListener('lostpointercapture',up)
      canvas.removeEventListener('click',suppressClick,true)
      canvas.removeEventListener('contextmenu',contextMenu)
      document.removeEventListener('visibilitychange',visibility)
      document.removeEventListener('pointerlockchange',lockChanged)
      window.removeEventListener('library-camera-adjust',adjust)
      window.removeEventListener('library-pointer-lock',lock)
      window.removeEventListener('library-hand-action',handAction)
      canvas.removeEventListener('wheel',wheel)
      canvas.removeEventListener('gesturestart',gestureStart)
      canvas.removeEventListener('gesturechange',gestureChange)
      window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up)
    }
  },[gl,camera,scene,winter])
  useEffect(()=>{
    if(blocked){transportInput.current={vertical:0,boost:0};autoWalk.current=null;state.current.keys.clear();state.current.pointer=null;touch.current.clear();input.current?.reset()}
  },[blocked])
  useFrame(({camera},dt)=>{
    const s=state.current,portalBefore={x:s.x,z:s.z,level:s.level}
    if(arrival?.animate&&!arrival.finished){
     const frame=arrivalStep(arrival,arrival.started?dt:0,entranceDoor)
     if(frame.open&&!entranceOpen)onToggleEntrance(true)
     const z=arrival.skip?HALL[1]:frame.z
     s.x=0;s.z=z;s.level=0;s.yaw=0;s.bodyYaw=0
     avatar.current.position.set(0,0,z);avatar.current.rotation.set(0,0,0);avatar.current.visible=true
     moving.current=arrival.started&&arrival.previous!==z
     arrival.previous=z
     Object.assign(playerPosition.current,{x:0,z,level:0})
     camera.position.set(...frame.camera);camera.lookAt(...frame.target)
     if(frame.finished||arrival.skip){
      s.cameraSnap=true;moving.current=false;arrival.finished=true;onZone('중앙 홀');arrival.end()
     }
     invalidate();return
    }
    advanceTavern(dt,s)
    const keys=s.keys
    const active=mode!=='overview'&&!observerMode(mode)
    const direction=(positive,negative)=>Number(positive.some(key=>keys.has(key)))-Number(negative.some(key=>keys.has(key)))
    const front=active&&!blocked?direction(['KeyW','ArrowUp'],['KeyS','ArrowDown'])+(joy.y||0):0
    const side=active&&!blocked?direction(['KeyD','ArrowRight'],['KeyA','ArrowLeft'])+(joy.x||0):0
    if(s.ride?.kind==='hover')flightCollision.refresh(dt);const world={realm,time,weather,season,snowman:snowy?winter.man:null,thermalDoors,flightClear:flightCollision.clear,end:layout.end,gateReady,entranceOpen,entranceDoor,ladders,studyDoor,glassDoor,verandaDoor,cafeDoor,gardenDoor}
    advanceThermalDoors(thermalDoors,s,dt)
    if(s.ride&&s.ride.character!==character)dismountTransport(s,world)
    if(s.ride){const vec=movementVector(s.yaw,front,side),input=s.ride.kind==='hover'?{...vec,vertical:Number(keys.has('Space'))-Number(keys.has('ControlLeft')||keys.has('ControlRight'))+(transportInput.current.vertical||0)}:{throttle:Math.max(0,front),brake:front<-.05,steer:side};input.boost=keys.has('ShiftLeft')||keys.has('ShiftRight')||transportInput.current.boost;advanceTransport(s,input,dt,world,blocked||!active);if(s.ride?.distance>=8&&!s.ride.stamped){s.ride.stamped=true;stampPassport('transport:'+s.ride.kind)}}
    transportTick.current+=dt
    if(transportTick.current>.2){transportTick.current=0;publishTransport({...transportHud(s),available:!realm&&active&&!blocked&&canBoardTransport(s),message:''})}
    if(tour.current?.running&&!blocked&&active){
      advanceFurnitureTour(tour.current,s,world,dt)
      if(!tour.current.running&&!tour.current.preservePosition)Object.assign(s,tour.current.saved,{seated:null})
    }
    advanceLadders(ladders,dt,s)
    if(s.ladder)advanceRider(s,active?dt:0,front,side,(x,z)=>walkHeight(x,z,0,world)===0)
    if(s.level===0&&Math.abs(s.x)<7&&s.z<-15.5)visitedSecret.current=true
    if(visitedSecret.current&&s.x<7.65&&s.z>-13.1&&!tour.current?.running){visitedSecret.current=false;onCloseSecret()}
    const len=s.ride||s.seated||s.ladder||tour.current?.running?0:Math.hypot(front,side)
    const viewYaw=s.yaw+(s.seated&&mode==='first'?Math.PI:0)
    const sin=Math.sin(viewYaw),cos=Math.cos(viewYaw)
    moving.current=s.ride?.phase==='approaching'||Boolean(s.ladder&&(Math.abs(front)+Math.abs(side)>.1||s.ladder.phase!=='climbing'))||len>.1||(tour.current?.running&&tour.current.phase==='approach')
    if(len>.1) {
      const step=((realm||s.level>=7.8||s.z>32||isSeaSide(s.x,s.z))&&(keys.has('ShiftLeft')||keys.has('ShiftRight')||Math.hypot(joy.x||0,joy.y||0)>.9)?6.4:3.6)*Math.min(dt,.05),direction=movementVector(viewYaw,front,side)
      const beforeX=s.x,beforeZ=s.z
      Object.assign(s,movePlayer(s,direction.x*step,direction.z*step,world))
      moving.current=Math.hypot(s.x-beforeX,s.z-beforeZ)>.0001
      s.bodyYaw=facingForMovement(s.bodyYaw,s.x-beforeX,s.z-beforeZ,dt)
    }
    if(front||side||blocked||s.ride||s.seated||s.ladder||!active)autoWalk.current=null
    if(autoWalk.current?.length){const goal=autoWalk.current[0],d=Math.hypot(goal.x-s.x,goal.z-s.z);if(d<.08){
      if(goal.lookAt){s.yaw=Math.atan2(goal.lookAt.x-s.x,s.z-goal.lookAt.z);s.bodyYaw=-s.yaw;s.manualOrbit=false}
      autoWalk.current.shift()
      if(goal.between&&present(byId[goal.between],world,journal().found))visitStop(goal.between)
      if(goal.exhibit)onExperience('arts:'+goal.exhibit)
      if(goal.whisper)window.dispatchEvent(new CustomEvent('whisper-visit',{detail:goal.whisper}))
    }else{const step=Math.min(d,3.6*Math.min(dt,realm?.13:.05)),before={x:s.x,z:s.z,level:s.level};Object.assign(s,movePlayer(s,(goal.x-s.x)/d*step,(goal.z-s.z)/d*step,world));if(Math.hypot(s.x-before.x,s.z-before.z)<step*.5){if(!((s.level< -5&&thermalDoorBlocks(thermalDoors,before.x+(goal.x-before.x)/d*step,before.z+(goal.z-before.z)/d*step))||(cafeDoor.open&&cafeDoor.amount<1&&cafeEntranceBlocks(before.x+(goal.x-before.x)/d*step,before.z+(goal.z-before.z)/d*step,cafeDoor))||(gardenDoor.open&&gardenDoor.amount<1&&studyGardenDoorBlocks(before.x+(goal.x-before.x)/d*step,before.z+(goal.z-before.z)/d*step,gardenDoor)))){autoWalk.current=null;setWalkFeedback('blocked')}}else{moving.current=true;s.bodyYaw=facingForMovement(s.bodyYaw,s.x-before.x,s.z-before.z,dt)}}}
    if(!realm&&!s.ride&&!blocked){const transfer=alleyPortalTransition(portalBefore,s,mode);if(transfer){const {trail,...position}=transfer;Object.assign(s,position);if(trail)cameraYaw.current+=Math.PI
     else if(transfer.yaw!==undefined){s.pitch=approachPitch(s.x,s.z,mode);cameraYaw.current=s.yaw;s.manualOrbit=false}
     autoWalk.current=null;s.lastCafePoint=null;s.cameraSnap=true;setWalkFeedback('idle')}}
    if(s.lastCafePoint&&enteringCafe(s.lastCafePoint,s))window.dispatchEvent(new Event('cafe-door-bell'))
    s.lastCafePoint={x:s.x,z:s.z,level:s.level}
    const route=autoWalk.current
    if(Array.isArray(route)){
      if(route.length)setWalkFeedback('moving')
      else{autoWalk.current=null;setWalkFeedback('arrived')}
    }else if(!route&&['moving','planning'].includes(walkSnapshot().phase))setWalkFeedback('idle')
    if(destination.current){
      const goal=route?.planning?route.goal:route?.length?route[route.length-1]:null
      destination.current.visible=Boolean(goal)
      if(goal){destination.current.position.set(goal.x,(goal.level+bookBarFloorLift(goal.x,goal.z,goal.level)+alleyFloorLift(goal.x,goal.z))*WORLD_HEIGHT_SCALE+.035,goal.z);destination.current.material.color.set(route.planning?'#dcccad':'#a9e8c7')}
    }
    const action=hintScheduler.next(dt,active&&!blocked,()=>interactionAt(s,status.current))
    const hint=active&&!blocked?(action?.label||''):''
    const hintKey=hint+'|'+(action?.type||'')
    if(hintKey!==lastHint.current){lastHint.current=hintKey;onInteraction?.(hint,action?.type||null)}
    const underground=s.level< -5&&s.x<600&&!isSeaSide(s.x,s.z)
    if(inSpa.current&&!underground)leaveSpa()
    inSpa.current=underground
    if(spaVisitSnapshot().mirror&&Math.hypot(s.x-15.9,s.z+1.69)>1.24)updateSpaVisit({mirror:false})
    const resting=spaVisitSnapshot().rest
    if(resting&&resting.id!==s.seated?.seat.id)endSpaRest()
    let visualY=s.level
    if(s.seated){
      if(s.seated.character!==character)s.seated={...s.seated,character}
      const oldSeat=s.seated
      if(isSpaSeat(oldSeat.seat)&&resting?.id!==oldSeat.seat.id){
        updateSpaVisit({character,rest:startSpaRest(oldSeat,drinkSnapshot()),posture:oldSeat.posture,pack:false})
      }
      const placing=oldSeat.phase==='entering'&&oldSeat.spaDrink?.coaster&&oldSeat.spaDrink.stage==='placing'
      const result=advanceSeating(oldSeat,active&&!placing?dt:0,world)
      const spaResult=advanceSpaWater(result.seating,result.pose,active&&!blocked?dt:0,oldSeat.seat.bathing?movementVector(cameraYaw.current,front,side):null);result.pose=spaResult.pose
      if(oldSeat.seat.bathing){waterPosition.x=result.pose.x;waterPosition.z=result.pose.z}
      if(spaResult.exit)result.seating=startStanding(result.seating,world)
      if(result.seating&&isDrinkRestSeat(oldSeat.seat.id)){
        result.seating.bookbar=advanceBookBarRest(oldSeat.bookbar||createBookBarRest(isCafeDrinkSeat(oldSeat.seat.id)),dt,result.seating.phase==='seated',!!drinkSnapshot())
        if(bookBarCanStand(result.seating.bookbar)&&result.seating.phase==='seated'){
          result.seating=startStanding(result.seating,world)
          if(result.seating.exitBlocked)result.seating.bookbar.leaving=false
        }
        result.pose.recline+=result.seating.bookbar.lean
      }
      if(result.seating){result.seating.snack=result.seating.phase==='seated'?advanceCinemaSnack(oldSeat.snack,dt):null}
      if(result.seating&&oldSeat.spaDrink){
        const cup=oldSeat.spaDrink
        result.seating.spaDrink=cup.coaster?advanceSpaSip(cup,active&&!blocked?dt*(placing?1.75:1):0):advanceBookBarRest(cup,dt,result.seating.phase==='seated',!!drinkSnapshot())
        const parked=result.seating.spaDrink.stage==='parked'
        if(parked&&result.seating.waitForCup){
          result.seating=startStanding({...result.seating,waitForCup:false},world)
        }
        if(cup.coaster&&resting&&parked!==resting.parked)updateSpaVisit({rest:{...resting,parked}})
      }
      completedSeatActivities(oldSeat,result.seating,!!drinkSnapshot()).forEach(id=>stampPassport(id))
      pose.current={...result.pose,seatId:oldSeat.seat.id,bookbar:result.seating?.bookbar,spaDrink:result.seating?.spaDrink,cinema:Boolean(oldSeat.seat.recliner),snack:result.seating?.snack,ritual:s.ritual}
      if(oldSeat.seat.recliner)pose.current.recline=cinemaBodyRecline(result.pose.recline||0,result.seating?.snack)
      moving.current=moving.current||Boolean(result.pose.walking)
      s.x=result.pose.x;s.z=result.pose.z;visualY=result.pose.y
      avatar.current.rotation.y=result.pose.rotation
      s.seated=result.seating
      if(!s.seated&&oldSeat.seat.bathing){
       leaveSpringVisit()
       // The avatar faces local -Z. Print yaw follows the travel vector (+Z).
       if(trail)leaveWater(trail,s.x,s.z,result.pose.rotation+Math.PI,character)
      }
      if(s.seated?.pendingStand&&!s.seated.snack)s.seated=startStanding({...s.seated,pendingStand:false},world)
      if(s.verandaPending&&s.seated?.phase==='seated'){const kind=s.verandaPending;s.verandaPending=null;s.ritual={kind};status.current.onExperience(kind)}
      s.bodyYaw=result.pose.rotation
      if(!s.seated){s.keys.clear()}
    }else{
      const vehicle=s.ride&&VEHICLES[s.ride.kind]
      pose.current={amount:((vehicle?.seat||0)+(s.ride?.landing||0)*.4)*(s.ride?.mount??1),transport:s.ride?.phase==='approaching'?null:s.ride?.kind,transportDistance:s.ride?.distance||0,transportSpeed:s.ride?.speed||0,climbing:Boolean(s.ladder)}
      if(vehicle)visualY+=(vehicle.lift-(s.ride.bodyDrop||0))*(s.ride.mount??1)+(s.ride.jump?.height||0)+(s.ride.float||0)+(s.ride.vibration||0)
      if(quietMotion.kind==='quiet-spring-tea')s.bodyYaw=facingForMovement(s.bodyYaw,SPRING_CUP_SHELF.cup[0]-s.x,SPRING_CUP_SHELF.cup[2]-s.z,dt)
      avatar.current.rotation.y=s.ride&&s.ride.phase!=='approaching'?s.ride.yaw:mode==='first'?-s.yaw:s.bodyYaw
    }
    const privateId=s.seated?.seat.id.startsWith('cafe-private-')?s.seated.seat.id:null
    setPrivateSeat(privateId,s.seated?.phase==='seated')
    privateSeatMotion.clear();if(privateId)privateSeatMotion.set(privateId,pose.current.amount)
    const previousPrivateLean=privateLean.current
    privateLean.current=THREE.MathUtils.damp(privateLean.current,privateId&&s.seated.phase==='seated'&&privateSnapshot().relaxed?1:0,7,dt)
    if(privateId&&previousPrivateLean<.95&&privateLean.current>=.95)stampPassport('private:rest')
    if(!active||blocked||shore||flying||tour.current?.running){
     if(winter.open||winter.command||winter.action)winter.close()
    }else if(winter.open||winter.command||winter.action||winter.man&&(!snowy||winter.man.age<1)){
     const command=winter.command
     pose.current.winter=advanceWinter(winter,{...s,bodyYaw:avatar.current.rotation.y},world,Math.min(.1,dt),
      (x,z)=>walkHeight(x,z,0,world)===0,blanket)
     // Only turn towards the tree on an explicit interaction, never while
     // passing it with the snow menu open.
     if(command&&winter.snapshot().tree&&(command==='toggle'||winter.action?.kind==='decorate')){
      s.yaw=Math.atan2(WINTER_TREE.x-s.x,s.z-WINTER_TREE.z)
      s.bodyYaw=-s.yaw;s.manualOrbit=false
      winter.facingTree=true
     }
    }
    if(moving.current||!winter.snapshot().tree||winter.ball)winter.facingTree=false
    pose.current.winterTree=winter.facingTree&&(!winter.action||winter.action.kind==='decorate')
    pose.current.winterSnow=winter.open&&(!!winter.ball||!!winter.man&&Math.hypot(s.x-winter.man.x,s.z-winter.man.z)<2.5)
    status.current.world.snowman=snowy?winter.man:null
    pose.current.blanket=blanket;pose.current.privateRoom=privateId;pose.current.privateRelax=privateLean.current
    if(privateId)pose.current.recline=(pose.current.recline||0)+privateLean.current*.09
    pose.current.quiet=quietMotion.kind?quietMotion:null
    const drying=springDryProgress()
    if(drying!==null&&!s.seated&&!s.ladder&&!quietMotion.kind&&underground)pose.current.quiet={kind:'quiet-spring-dry',stage:'drying',progress:drying}
    if(quietMotion.kind&&['quiet-herb','quiet-rain','quiet-spring-tea'].includes(quietMotion.kind))pose.current.ritual={kind:'tea',stage:quietMotion.stage,elapsed:Math.min(2.4,(Date.now()-quietMotion.started)/1000),color:quietMotion.color}
    cinemaSeatMotion.clear();if(s.seated?.seat.recliner)cinemaSeatMotion.set(s.seated.seat.id,s.seated.recline||0)
    avatar.current.rotation.z=s.ride?.lean||0
    avatar.current.rotation.order='YXZ'
    avatar.current.rotation.x=s.ride?.kind==='hover'?-(s.ride.lean||0):pose.current.recline||0
    if(s.ride&&s.ride.kind!=='hover'){const r=s.ride,a=rideHeight(s.x-Math.sin(r.yaw)*.55,s.z-Math.cos(r.yaw)*.55,world,s.level),b=rideHeight(s.x+Math.sin(r.yaw)*.55,s.z+Math.cos(r.yaw)*.55,world,s.level);avatar.current.rotation.x=a!==null&&b!==null?Math.atan2(b-a,1.1):0}
    visualY+=bookBarFloorLift(s.x,s.z,s.level,pose.current.amount||0)+alleyFloorLift(s.x,s.z)
    avatar.current.position.set(s.x,visualY*WORLD_HEIGHT_SCALE,s.z)
    const performanceState=performanceSnapshot()
    if(performanceState&&(!performanceState.finished||performanceState.kind==='climb')&&s.level===LOFT&&!s.seated&&!realm){
      moving.current=false
      const motion=stagePose(performanceState,performance.now(),s)
      pose.current.arts=motion;pose.current.amount=motion.amount
      avatar.current.position.set(motion.x,visualY*WORLD_HEIGHT_SCALE+motion.y,motion.z)
      avatar.current.rotation.set(motion.lean,motion.turn,motion.roll,'YXZ')
    }
    if(Number.isFinite(trail?.elapsed))advanceTrail(trail,s,active&&!blocked?dt:0)
    Object.assign(playerPosition.current,{x:s.x,z:s.z,level:s.level});setInteractionWorld(playerPosition.current,scene)
    if(mapPlayer){
     Object.assign(mapPlayer.current,playerPosition.current)
     mapPlayer.current.yaw=s.yaw
    }
    const seatText=s.seated?`${s.seated.seat.label} · ${s.seated.transitionBlocked?'이동 공간 대기 중':s.seated.phase==='floorExit'?'안전한 경로로 나오는 중':s.seated.phase==='entering'&&s.seated.spaDrink?.stage==='placing'?'받침에 내려놓는 중':s.seated.phase==='entering'?(pose.current.bathStage==='edge'?'가장자리에 앉는 중':pose.current.bathStage==='feet'?'발부터 천천히 담그는 중':pose.current.bathStage==='lower'?'몸을 천천히 낮추는 중':'앉는 중'):s.seated.phase==='leaving'?(s.seated.seat.bathing?'가장자리에 앉아 발을 빼는 중':'일어나는 중'):s.seated.bookbar?bookBarRestLabel(s.seated.bookbar):s.seated.spaWater?(s.seated.spaWater.returning?'가장자리로 돌아오는 중':s.seated.spaWater.mode==='free'?(pose.current.walking?'탕 안에서 이동 중':'앉아서 반신욕 중'):s.seated.spaWater.mode==='float'?'물 위에 떠 있는 중':s.seated.spaWater.mode==='swim'?'천천히 수영 중':'물속에서 걷는 중'):s.seated.seat.bathing?'앉아서 반신욕 중':s.seated.seat.id==='meadow-rest'?'하늘 구경 중':s.seated.seat.recliner?(s.seated.pendingStand?'간식 정리 중':Math.abs((s.seated.recline||0)-(s.seated.posture==='reclined'?.42:0))>.015?'등받이 조절 중':s.seated.snack?.kind==='popcorn'?'팝콘 먹는 중':s.seated.snack?.kind==='cola'?'콜라 마시는 중':s.seated.posture==='reclined'?'좌석 젖혀 감상 중':'영화 감상 중'):s.seated.posture==='reclined'?'기대어 쉬는 중':isSpaSeat(s.seated.seat)&&s.seated.posture==='lying'?'누워 쉬는 중':s.seated.posture==='lying'?(s.skyGaze&&s.seated.seat.id==='attic-daybed'?'천창 바라보는 중':'누워 읽기'):heldBook?'독서 중':'휴식 중'}`:''
    if(seatText!==lastSeatStatus.current){
     const ready=s.seated?.phase==='seated'&&!s.seated.transitionBlocked&&!s.seated.exitBlocked
     const water=s.seated?.spaWater
     const canWade=ready&&s.seated.seat.bathing&&(!water||water.mode==='free'&&!water.returning)
     lastSeatStatus.current=seatText
     onSeatStatus?.(seatText,s.seated?.seat,ready,canWade)
    }
    const rawZone=realm?REALMS[realm].name:s.ride&&s.ride.kind!=='hover'?(alleyZone(s.x,s.z)||(s.z>32?'잔디 동산':s.z>12?'저택 정원':'동쪽 잔디 들판')):s.ladder?'서가':floorName(s.x,s.z,s.level)||alleyZone(s.x,s.z)||zoneAt(s.x,s.z,layout.end)
    const filmId=!realm&&!s.ride?visitAt(s.x,s.z):null
    const zone=rawZone===factoryRoom.name&&!filmId?'작은 골목':rawZone
    checkpoint.current+=dt
    if(!realm&&!s.seated&&!s.ride&&!s.ladder&&!tour.current?.running&&checkpoint.current>.4){
     checkpoint.current=0
     noticeGround(s,zone,world)
     const {x,z,level,yaw,bodyYaw}=s
     if([x,z,level,yaw,bodyYaw].every(Number.isFinite)&&walkHeight(x,z,level,world)!==null)remembered.current=JSON.stringify({x,z,level,yaw,bodyYaw})
    }
    if(filmId!==filmVisit.current){
     filmVisit.current=filmId
     if(filmId)try{
      if(collectTicket(filmId))window.dispatchEvent(new CustomEvent('film-ticket',{detail:filmId}))
     }catch(error){window.dispatchEvent(new CustomEvent('passport-error',{detail:error.message}))}
    }
    if(zone!==currentZone.current){currentZone.current=zone;onZone(zone)}
    if(mode==='overview'){avatar.current.visible=false;s.firstCameraVisible=false;return}
    if(shore||flying){
      s.cameraSnap=true;s.firstCameraVisible=false;avatar.current.visible=!!shore
      if(flying){
       const mount=saddle.current
       moving.current=false
       if(mount)seatRider(avatar.current,pose,mount)
      }
      return
    }
    cameraDriver.update({dt,zone,visualY,front,side})
  },-3)
  return <>
  {snowy&&!realm&&<WinterGarden play={winter} winter={season==='winter'}/>}
  {realm&&(shore?.kind==='rover'||shore?.kind==='skiff')&&<Suspense fallback={null}><Expedition action={shore} avatar={avatar} pose={pose} moving={moving} playerPosition={playerPosition}/></Suspense>}
  {shore?.kind.startsWith('worm-')&&<Suspense fallback={null}><WormRide action={shore} avatar={avatar} pose={pose} moving={moving} playerPosition={playerPosition}/></Suspense>}
  {showFactory&&<Suspense fallback={null}><ChocolateVoyage action={shore?.kind==='chocolate'?shore:null} avatar={avatar} pose={pose} moving={moving} playerPosition={playerPosition} onOpen={onExperience}/></Suspense>}
  {showCoast&&<Suspense fallback={null}><ShoreRetreat character={character} action={shore} avatar={avatar} player={state} pose={pose} moving={moving}/></Suspense>}
  <mesh ref={destination} visible={false} rotation={[-Math.PI/2,0,0]} userData={{noCameraCollision:true}}><ringGeometry args={[.26,.35,40]}/><meshBasicMaterial color="#f4dfad" transparent opacity={.85} depthWrite={false}/></mesh><group ref={avatar} userData={{player:true}} visible={mode==='third'}>
    <CinemaKit player={state} pose={pose} character={character}/>
    <Costume player={state} pose={pose}/>
    <Suspense fallback={null}><AvatarModels player={state} character={character} moving={moving} pose={pose} book={books.find(b=>b.id===heldBook) || null}/></Suspense>
  </group><FirstPersonArms player={state} pose={pose} moving={moving} character={character} book={books.find(b=>b.id===heldBook)||null}/><RidingTransport player={state} world={status}/></>
}
function Overhead({end}) {
  const {size}=useThree()
  const ref=useRef()
  useEffect(()=>{
    ref.current.up.set(0,0,-1)
    ref.current.lookAt((end-19)/2,0,-6)
  },[end,size.width,size.height])
  const zoom=Math.min(size.width/(end+23),size.height/41)
  return <OrthographicCamera ref={ref} makeDefault position={[(end-19)/2,65,-6]} zoom={zoom} near={.1} far={180}/>
}
function ArchiveScene({winterPlay,genres,mapPlayer,shore,arrival,dragonFlight=false,onWorldReady,onWorldError,cafeConfig,blanket,onBlanket,onMusic,onExperience,books=[],tower,placements={},decorations={},canPlace=false,onPlaceNearby,onPick,onGenre,mode='third',weather,time,blocked,joy,onZone,teleport,onDoor,character,heldBook,season,onOpenNotes,onInteraction,onRead,onSeatStatus}) {
  const realm=teleport?.realm
  const playerPosition=useRef({x:0,z:23,level:0})
  const entranceDoor=useMemo(()=>({open:false,amount:0}),[])
  const gardenDoor=useMemo(()=>({open:false,amount:0,hold:0}),[])
  const cafeDoor=useMemo(()=>({open:false,amount:0,hold:0}),[])
  const verandaDoor=useMemo(()=>({open:false,amount:0}),[])
  const thermalDoors=useMemo(makeThermalDoors,[])
  const trail=useMemo(createWetTrail,[]),saddle=useRef(null)
  const glassDoor=useMemo(()=>({open:false,amount:0}),[])
  const studyDoor=useMemo(()=>({open:false,amount:0}),[])
  const [localZone,setLocalZone]=useState('저택 정원')
  useForestSpaAudio(playerPosition,weather,resolvedSeason(season),time)
  const performing=React.useSyncExternalStore(subscribePerformance,performanceSnapshot,performanceSnapshot)
  const dreamState=React.useSyncExternalStore(subscribeDream,dreamSnapshot,dreamSnapshot)
  const climate=dreamClimate(realm,time,weather,dreamState)
  useEnvironmentAudio(playerPosition,localZone,climate.weather,climate.time)
  useCandyFactoryAudio(playerPosition,localZone,time,weather)
  useRainCorridorAudio(playerPosition,climate.weather)

  const reportZone=zone=>{setLocalZone(zone);onZone(zone)}
  const outside=!!dragonFlight?.pilot?.home||[...SEA_ZONES,'저택 정원','현관','잔디 동산','작은 골목','골목 산책길','정거장 대합실','정거장 정원','담쟁이 골목','어제의 정원','돌아오지 않는 오후'].includes(localZone)
  const inGreenhouse=localZone==='실내 온실'||inGarden(localZone)
  const inLounge=['지하 숲 라운지','숲 온천','지하 계단','벽난로 라운지','북바','다락방'].includes(localZone)
  const upperVisible=artsZone(localZone)||['중앙 계단','다락 계단','동쪽 잔디 들판','온실 계단'].includes(localZone)
  const nearAttic=['중앙 계단','2층 갤러리','북바','실내 온실','다락 계단','다락방','별빛 텐트 통로','별빛 테라스','서쪽 지붕 정원'].includes(localZone)
  const [atticLoaded,setAtticLoaded]=useState(false)
  useEffect(()=>{if(nearAttic)setAtticLoaded(true)},[nearAttic])
  const [open,setOpen]=useState(false)
  const [gateReady,setGateReady]=useState(false)
  const [entranceOpen,setEntranceOpen]=useState(false)
  const layout=useMemo(()=>makeStacks(books,placements,decorations,genres),[books,placements,decorations,genres])
  const ladders=useMemo(()=>makeLadders(layout),[layout])
  const decorTime=['evening','night'].includes(time)?'evening':'afternoon'
  const map=mode==='overview'
  const inForestSpa=SPA_ZONES.includes(localZone)&&!map
  const pocket=originOf(localZone)
  const showInterior=!pocket&&((arrival?.animate&&!arrival.finished)||map||(entranceOpen&&localZone!=='잔디 동산')||!['저택 정원','잔디 동산'].includes(localZone))
  const [interiorLoaded,setInteriorLoaded]=useState(false)
  useEffect(()=>{if(showInterior)setInteriorLoaded(true)},[showInterior])
  const unlock=()=>{if(!open)setOpen(true)}
  const venue=filmZone(localZone),away=!!venue
  const event=seasonEvent(season),light=sceneLighting({time,weather,season,outside,greenhouse:inGreenhouse,cozy:inLounge})
  if(dragonFlight?.pilot?.home){
   light.fogNear=Math.min(light.fogNear,55)
   light.fogFar=Math.min(light.fogFar,150)
   light.fog=light.horizon
  }
  const groveActive=groveZones.includes(localZone)
  if(groveActive){
   const dark=time==='night'||time==='evening'
   Object.assign(light,{sky:dark?'#19363a':'#88a894',fog:dark?'#19363a':'#88a894',fogNear:3.5,fogFar:dark?15:22,
    ambientColor:dark?'#99bcc7':'#d3e2bf',ambient:dark?.5:.68,bounceColor:'#c3ddcc',hemisphere:dark?.48:.86,
    sun:dark?'#b3deef':'#ffe6b7',sunDirection:[-.5,.67,-.45],direct:dark?.76:1.54})
  }
  if(venue?.id==='vesper')Object.assign(light,{sky:'#201c46',fog:'#474579',fogNear:4,fogFar:54,ambientColor:'#8175ee',ambient:.76,bounceColor:'#a0bfff',hemisphere:.67,sun:'#adcfff',sunDirection:[.33,.39,-1],direct:1.38})
  if(venue?.id==='sirocco')Object.assign(light,{sky:'#eac498',fog:'#efbe81',fogNear:28,fogFar:126,ambientColor:'#ffdcc3',ambient:.28,bounceColor:'#b6cbff',hemisphere:.77,sun:'#ffdfa4',sunDirection:[-.6,.32,-1],direct:3.37})
  if(venue?.id==='akari')Object.assign(light,{ambientColor:'#ffcb99',ambient:.39,bounceColor:'#fdd8a1',hemisphere:.68,direct:.28})
  return <Canvas frameloop={blocked&&!shore&&!dragonFlight&&!performing&&!(arrival?.animate&&!arrival.finished)?'demand':'always'} camera={{fov:69,near:.065,far:190,position:[0,2,25]}} shadows dpr={arrival?.animate&&!arrival.finished ? .7 : 1} gl={{powerPreference:'high-performance'}}>
    {realm?<Suspense fallback={null}><DreamStage vehicle={shore?.kind} saddle={saddle} key={realm} dragonFlight={dragonFlight} realm={realm} time={time} weather={weather} season={resolvedSeason(season)} player={playerPosition}/></Suspense>:<>
    {dragonFlight?.pilot?.home&&<Suspense fallback={null}><EstateFlight saddle={saddle} ride={dragonFlight}/></Suspense>}
    <color attach="background" args={[light.sky]}/>{!away&&!groveActive&&<DriftingClouds time={time} weather={weather}/>}
    {!away&&!groveActive&&outside&&<Suspense fallback={null}><ManorClouds time={time} weather={weather}/></Suspense>}
    {!map&&<fog attach="fog" args={[light.fog,light.fogNear,light.fogFar]}/>}
    <ambientLight color={light.ambientColor} intensity={light.ambient}/>
    <hemisphereLight args={[light.bounceColor,'#665b48',light.hemisphere]}/>
    <VegetationSun light={light}/>
    <SeasonContext.Provider value={resolvedSeason(season)}><group scale={[1,WORLD_HEIGHT_SCALE,1]}>
    {!map&&!inForestSpa&&<Suspense fallback={null}><BetweenWorld zone={localZone} player={playerPosition} pocket={pocket} season={resolvedSeason(season)} time={time} weather={weather} gateReady={gateReady} books={books} end={layout.end}/></Suspense>}
    {/* The walk-out spa uses its own hillside panorama below the estate terrain. */}
    <group visible={!inForestSpa&&!pocket}><VillageAlley player={playerPosition} time={time} weather={weather} onOpen={onExperience} activeZone={localZone}/></group>
    <group visible={!inForestSpa&&!pocket&&!away}><TransportStation time={time}/><BookCafe door={cafeDoor} playerPosition={playerPosition} config={cafeConfig} books={books} onOpen={(kind='cafe')=>onExperience(kind)} time={time} weather={weather}/><RainCorridor weather={weather}/><HerbTeaCorner/><SeasonalOutdoors weather={weather} time={time}/><EstateLandscape flying={!!dragonFlight?.pilot?.home} end={layout.end} time={time} weather={weather}/><EastMeadow gardenDoor={gardenDoor} playerPosition={playerPosition} studyOpen={gateReady} end={layout.end} weather={weather}/></group>
    {inForestSpa&&(groveActive||localZone==='숲 노천탕')&&<Suspense fallback={null}>
     <WhisperGarden doors={thermalDoors} time={time} player={playerPosition}/>
    </Suspense>}
    {inForestSpa&&<WetTrail trail={trail}/>}
    <Basement player={playerPosition} thermalDoors={thermalDoors} time={time} weather={weather} occupied={inForestSpa} visible={outside||map||['중앙 홀','서가','동쪽 잔디 들판','지붕 있는 회랑','지하 계단',...SPA_ZONES].includes(localZone)}/>
    <group visible={!inForestSpa&&!pocket&&!away}>
    {!map&&<><WorldAdditions entranceDoor={entranceDoor} playerPosition={playerPosition} weather={weather} time={decorTime} entranceOpen={entranceOpen} onEntranceToggle={setEntranceOpen} season={season}/><Suspense fallback={null}><FacadeModel visible={outside} time={time} weather={weather}/></Suspense></>}
    {(showInterior||interiorLoaded)&&<group visible={showInterior}>
    <SeaVeranda playerPosition={playerPosition} door={verandaDoor} time={time} weather={weather} onExperience={onExperience}/><GroundFloor event={event} sceneTime={time} heldBook={heldBook} map={map} layout={layout} weather={weather} time={decorTime} open={open} onKey={unlock} onReady={()=>setGateReady(true)} onGenre={onGenre} onPick={onPick} onNote={onOpenNotes} tower={tower}/>
    {!map&&<>
      <StaticBatch revision={decorTime}><Mezzanine time={decorTime}/></StaticBatch><group visible={upperVisible}><Greenhouse playerPosition={playerPosition} active={inGreenhouse} door={glassDoor} time={time} weather={weather} event={event}/></group><TallStacks layout={layout} ladders={ladders} time={time} weather={weather} event={event}/><InteractiveProps onOpen={onExperience} secretOpen={open}/>
      {inGreenhouse&&<Suspense fallback={null}><ConservatoryWing player={playerPosition} zone={localZone} time={time} weather={weather} season={resolvedSeason(season)}/></Suspense>}
      {(artsZone(localZone)||localZone==='중앙 계단')&&<Suspense fallback={null}><ArtsWing zone={localZone} season={resolvedSeason(season)} time={time} weather={weather} player={playerPosition} books={books}/></Suspense>}
      {!blanket&&<LoungeBlanket onClick={e=>{e.stopPropagation();onBlanket()}}/>}
      <SeasonalInteriors weather={weather} time={time} zone={localZone} studyOpen={open}/><StaticBatch><InteriorDetails/></StaticBatch><AtmosphereDetails time={time} weather={weather} event={event} secretOpen={open}/>
      <StaticBatch><LibraryDetails/></StaticBatch><MainRoomDetails layout={layout} time={decorTime} zone={localZone}/><StaticBatch revision={decorTime}><HallDetails time={decorTime}/></StaticBatch>
      <SecretDetails open={open} prepare={localZone==='북쪽 복도'} time={decorTime}/><StudyRoom onExperience={onExperience} playerPosition={playerPosition} open={open} prepare={localZone==='북쪽 복도'} door={studyDoor} time={time} weather={weather} event={event} onNotes={()=>onExperience('between:notes')} onMusic={onMusic}/><PlacedBooks books={books} placements={placements} heldBook={heldBook} onPick={onPick}/>
      {nearAttic&&<Suspense fallback={null}><AtticDiscoveries season={resolvedSeason(season)} time={time} weather={weather} player={playerPosition}/></Suspense>}
      {(nearAttic||atticLoaded)&&<group visible={nearAttic} position={[-11.45,0,0]} scale={[ATTIC_EXPANSION,1,1]}><group position={[11.45,0,0]}><Suspense fallback={null}><AtticGLB onExperience={onExperience} time={time} weather={weather} event={event}/></Suspense></group></group>}<PaperSpirits playerPosition={playerPosition}/>
    </>}
    </group>}</group></group></SeasonContext.Provider>{!away&&<Weather weather={weather}/>}</>}
    <WalkControl winterPlay={winterPlay} mapPlayer={mapPlayer} saddle={saddle} flying={!!dragonFlight} shore={shore} showFactory={localZone===factoryRoom.name} showCoast={!realm&&SEA_ZONES.includes(localZone)} trail={trail} season={resolvedSeason(season)} thermalDoors={thermalDoors} arrival={arrival} time={time} weather={weather} gardenDoor={gardenDoor} cafeDoor={cafeDoor} entranceDoor={entranceDoor} playerPosition={playerPosition} verandaDoor={verandaDoor} blanket={blanket} onBlanket={onBlanket} glassDoor={glassDoor} studyDoor={studyDoor} onMusic={onMusic} ladders={ladders} onExperience={onExperience} onCloseSecret={()=>{setOpen(false);setGateReady(false);studyDoor.open=false}} mode={mode} blocked={blocked} joy={joy} books={books} onZone={reportZone} teleport={teleport} character={character} heldBook={heldBook} layout={layout} entranceOpen={entranceOpen} gateReady={gateReady} gateOpening={open&&!gateReady} onKey={unlock} onInteraction={onInteraction} onToggleEntrance={setEntranceOpen} onOpenNotes={onOpenNotes} onGenre={onGenre} onTravel={onDoor} onRead={onRead} canPlace={canPlace} onPlaceNearby={onPlaceNearby} onSeatStatus={onSeatStatus}/>
    <WorldEntryReady onReady={onWorldReady} onError={onWorldError}/><SceneBudget/>
    {profiling&&<FrameProfiler/>}
    {map&&<Overhead end={layout.end}/>}
  </Canvas>
}

// HUD updates (including E/seat labels) must not reconcile the whole manor.
// Stable delegates always call the latest handler without freezing its closure.
const MemoArchiveScene=React.memo(ArchiveScene)
export default function StableArchiveScene(props){
 const latest=useRef(props);latest.current=props
 const handlers=useMemo(()=>Object.fromEntries(Object.keys(props).filter(k=>k.startsWith('on')).map(k=>[k,(...args)=>latest.current[k]?.(...args)])),[])
 return <MemoArchiveScene {...props} {...handlers}/>
}
