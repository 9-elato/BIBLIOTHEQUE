import {interfaceSnapshot,reducedMotion} from './interfacePreferences.js'
import {advanceTavern,openTavernDoor} from './tavernState.js'
import {stampPassport} from './passport.js'
import {TransportStation,RidingTransport} from './LibraryTransport.jsx'
import {VEHICLES,transportFor,nearStation} from './transportLayout.js'
import {boardTransport,dismountTransport,advanceTransport,rideHeight} from './transportMotion.js'
import {publishTransport} from './transportState.js'
import {completedSeatActivities} from './passportProgress.js'
import {walkSnapshot,setWalkFeedback,remainingWalkDistance} from './walkFeedback.js'
import {RainCorridor,HerbTeaCorner} from './QuietSpaces.jsx'
import {useRainCorridorAudio} from './rainCorridorAudio.js'
import {quietActionAt} from './quietLayout.js'
import {quietMotion} from './quietActivities.js'
import {beginSpringVisit,leaveSpringVisit,springDryProgress,SPRING_CUP_SHELF} from './springRest.js'
import {setPrivateSeat,privateSnapshot,privateSeatMotion} from './privateRest.js'
import {isDrinkRestSeat,isCafeDrinkSeat,createBookBarRest,applyBookBarAction,requestBookBarStand,advanceBookBarRest,bookBarCanStand,bookBarRestLabel} from './bookBarRest.js'
import {drinkSnapshot,collectDrink} from './cafeDrink.js'
import {clickFloorTarget} from './clickFloorTarget.js'
import {startFloorTap,updateFloorTap,isFloorTap} from './floorTap.js'
import {SeasonContext} from './SeasonContext.js'
import {resolvedSeason,seasonEvent} from './seasonPalette.js'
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
import VillageAlley from './VillageAlley.jsx'
import {alleyZone,alleyPortalTransition,alleyFloorLift} from './villageLayout.js'
import {cafeEntranceBlocks} from './cafeEntrance.js'
import {studyGardenDoorBlocks} from './studyGardenDoor.js'
import VegetationSun from './VegetationSun'
import {useEnvironmentAudio} from './environmentAudio'

import {THIRD_PERSON_ELEVATION} from './upperArchitecture'
import {drivingView,frameInRect} from './sceneFraming.js'
import {useScenePanels} from './useScenePanels.js'
import {verandaRestView} from './verandaView.js'
import DriftingClouds from './DriftingClouds'
import {sceneLighting} from './natureMood'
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
import {movementVector,facingForMovement,frontViewYaw,behindViewYaw,followViewYaw} from './cameraMovement'
import {ATTIC_EXPANSION,ATTIC_SCREEN_TARGET} from './atticLayout'
import PaperSpirits from './PaperSpirits'
import AtmosphereDetails from './AtmosphereDetails'
import TallStacks from './TallStacks'
import Greenhouse from './Greenhouse'
import FacadeModel from './FacadeModel'
import InteractiveProps from './InteractiveProps'
import {makeLadders,advanceLadders,toggleLadder,boardLadder,advanceRider} from './ladderSystem'
import React,{lazy,Suspense,useEffect,useMemo,useRef,useState} from 'react'
import {collectCameraObstacles} from './cameraOcclusion'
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
const AtticGLB=lazy(()=>import('./AtticGLB'))
function WalkControl({gardenDoor,cafeDoor,entranceDoor,playerPosition,verandaDoor,blanket,onBlanket,glassDoor,studyDoor,onMusic,ladders,onExperience,onCloseSecret,mode,blocked,joy,books,onZone,teleport,character,heldBook,layout,entranceOpen,gateReady,gateOpening,onKey,onInteraction,onToggleEntrance,onOpenNotes,onGenre,onTravel,onRead,canPlace,onPlaceNearby,onSeatStatus}) {
  const {gl,scene,camera,invalidate,size}=useThree()
  const clearArea=useScenePanels(gl.domElement,invalidate)
  const framingPoint=useMemo(()=>new THREE.Vector3(),[])
  const ray=useMemo(()=>new THREE.Raycaster(),[])
  const rayDirection=useMemo(()=>new THREE.Vector3(),[])
  const eye=useMemo(()=>new THREE.Vector3(),[])
  const cameraDistance=useRef(6)
  const cameraElevation=useRef(Math.tan(THIRD_PERSON_ELEVATION))
  const occlusion=useRef({elapsed:1,safe:6,objects:[],hits:[],eye:new THREE.Vector3(),direction:new THREE.Vector3(),zone:null})
  const cameraYaw=useRef(0)
  const avatar=useRef()
  const moving=useRef(false)
  const visitedSecret=useRef(false)
  const pose=useRef({amount:0})
  const privateLean=useRef(0)
  const transportTick=useRef(0)
  const lastSeatStatus=useRef('')
  const currentZone=useRef('')
  const lastHint=useRef('')
  const hintScheduler=useMemo(()=>createHintScheduler(),[])
  const state=useRef({x:0,z:23,level:0,yaw:0,bodyYaw:0,pitch:0,keys:new Set(),pointer:null,lx:0,ly:0,seated:null})
  useEffect(()=>{
    const s=state.current
    // Preserve the actual view when switching while seated; the first-person
    // seat convention has a half-turn offset that third-person orbit does not.
    s.yaw=cameraYaw.current-(mode==='first'&&s.seated&&!s.seated.seat.id.startsWith('veranda-')?Math.PI:0)
    if(mode==='third')s.manualOrbit=false
  },[mode])
  const autoWalk=useRef(null),tap=useRef(null),destination=useRef()
  const touch=useRef(new Map())
  const zoom=useRef(1)
  const tour=useRef(null)
  const status=useRef({})
  state.current.character=character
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
  const bookcases=useMemo(()=>layout.sections.flatMap(section=>section.cases.map(c=>({x:c.x,z:c.z,genre:section.genre.id,slot:(c.number-1)*24}))),[layout])
  status.current={blanket,onMusic,onExperience,onBlanket,gateOpening,blocked,mode,onKey,gateReady,onToggleEntrance,onOpenNotes,onGenre,entranceOpen,onTravel,onRead,bookcases,heldBook,canPlace,onPlaceNearby,world:{end:layout.end,gateReady,entranceOpen,entranceDoor,ladders,studyDoor,glassDoor,verandaDoor,cafeDoor,gardenDoor}}
  const look=useMemo(()=>new THREE.Vector3(),[])
  const target=useMemo(()=>new THREE.Vector3(),[])
  useEffect(()=>{
    const room=teleport?.room||teleport
    if(room==='secret')return
    const spot=ROOM_SPOTS[room]
    if(spot) {
      const [x,z,level,yaw]=spot
      const s=state.current
      s.ride=null;publishTransport({riding:false,message:''})
      Object.assign(s,{x,z,level,yaw,bodyYaw:-yaw,pitch:0,manualOrbit:false})
      cameraYaw.current=yaw
      autoWalk.current=null;s.keys.clear();s.seated=null;s.verandaPending=null;s.ritual=null;if(s.ladder)s.ladder.item.occupied=false;s.ladder=null;pose.current={amount:0}
    }
  },[teleport])
  useEffect(()=>{
    const s=state.current
    if(s.level===0&&s.x>layout.end-.95){s.x=layout.end-1.2;s.z=0}
  },[layout.end])
  useEffect(()=>{
    const s=state.current
    const canvas=gl.domElement
    const brakeTransport=()=>{if(s.ride){s.ride.speed=0;s.ride.braking=true}s.keys.clear();autoWalk.current=null}
    const toggleTransport=()=>{
      if(status.current.blocked||status.current.mode==='overview'||tour.current?.running||!s.ride&&!nearStation(s))return
      const wasRiding=!!s.ride,ok=wasRiding?dismountTransport(s,status.current.world):boardTransport(s,status.current.world)
      autoWalk.current=null;s.keys.clear();hintScheduler.invalidate()
      publishTransport({riding:!!s.ride,kind:s.ride?.kind||transportFor(s.character),message:ok?'':wasRiding?'내릴 빈자리가 없습니다. 주변 공간을 비워주세요.':'작은 정거장 앞의 빈 공간에서 탑승해주세요.'})
      if(ok&&!wasRiding){s.skyGaze=false;s.ritual=null;window.dispatchEvent(new Event('library-third-person'))}
    }
    const cinemaAction=e=>{if(status.current.blocked||tour.current?.running)return;let kit;try{kit=readCinemaKit(recordStorage.getItem('mll-cinema-kit'))}catch{kit={}};applyCinemaAction(s.seated,e.detail,kit)}
    const bookbarAction=e=>{if(!status.current.blocked&&!tour.current?.running)applyBookBarAction(s.seated,e.detail,drinkSnapshot())}
    const interact=()=>{
      const ui=status.current
      if(ui.blocked||ui.mode==='overview'||tour.current?.running)return
      const trace=profiling?startInteractionTrace({now:()=>performance.now(),requestFrame:callback=>requestAnimationFrame(callback),visible:()=>document.visibilityState==='visible',publish:detail=>window.dispatchEvent(new CustomEvent('library-interaction-result',{detail}))},{x:s.x,z:s.z,level:s.level}):null
      try{
      autoWalk.current=null;const action=interactionAt(s,ui,true)
      trace?.resolved(action?.type)
      hintScheduler.invalidate()
      if(!action)return
      s.keys.clear()
      if(action.type==='transport')toggleTransport()
      else if(action.type==='scentRoom')ui.onExperience('scent-'+action.kind)
      else if(action.type==='telescope')ui.onExperience('telescope')
      else if(action.type==='quiet')ui.onExperience(action.kind)
      else if(action.type==='place')ui.onPlaceNearby?.(action.target)
      else if(action.type==='stand'){s.verandaPending=null;if(requestBookBarStand(s.seated)){}else if(s.seated?.snack){s.seated.pendingStand=true;s.seated.snack=returnCinemaSnack(s.seated.snack)}else s.seated=startStanding(s.seated,ui.world);if(s.ritual){s.ritual=null;ui.onExperience(null)}}
      else if(action.type==='seat'){const sitting=action.sitting||startSitting(s,action.seat,ui.world);if(sitting){if(action.seat.bathing)beginSpringVisit();s.skyGaze=false;s.seated=sitting;s.yaw=action.seat.id.startsWith('veranda-')?0:-action.seat.turn-.4;s.pitch=0}}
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
      else if(action.type==='alleyShop')ui.onExperience('alley-'+action.shopId)
      else if(action.type==='candyFactory')ui.onExperience('candy-factory-'+action.station)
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
      else if(action.type==='notes')ui.onOpenNotes?.()
      else if(action.type==='shelf')ui.onGenre?.(action.genre)
      else if(action.type==='travel')ui.onTravel?.(action.to)
      else if(action.type==='read')ui.onRead?.(ui.heldBook)
      }finally{trace?.finish()}
    }
    const cancelWalk=()=>{autoWalk.current=null;tap.current=null;setWalkFeedback('idle')}
    const alignCamera=()=>{
      if(status.current.blocked||status.current.mode==='overview'||tour.current?.running)return
      const facing=status.current.mode==='first'&&!s.seated?-s.yaw:s.bodyYaw
      s.bodyYaw=facing;s.yaw=behindViewYaw(facing);s.pitch=0;s.skyGaze=false;s.cinema=false;s.manualOrbit=false
      s.pointer=null;tap.current=null;touch.current.clear();zoom.current=1
      window.dispatchEvent(new Event('library-third-person'))
    }
    const keyDown=e=>{
      const ui=status.current
      if(ui.blocked||ui.mode==='overview'||!shortcutAllowed(e))return
      const command=shortcutAction(e)
      if(command==='close'){brakeTransport();s.pointer=null;return}
      if(s.ride&&['read','blanket','posture','popcorn','cola','sky'].includes(command))return
      if(command==='read'&&ui.heldBook&&!s.seated?.seat.recliner){e.preventDefault();ui.onRead?.(ui.heldBook)}
      if(command==='blanket'&&(s.seated?.phase==='seated'||ui.blanket)&&!s.seated?.seat.recliner&&!s.seated?.seat.bathing){e.preventDefault();ui.onBlanket?.()}
      if(command==='posture'&&s.seated?.phase==='seated'&&s.seated.seat.id==='attic-daybed'){e.preventDefault();posture({detail:s.seated.posture==='lying'?'sitting':'lying'})}
      if(MOVE.includes(e.code)||e.code==='ShiftLeft'||e.code==='ShiftRight'){e.preventDefault();autoWalk.current=null;s.keys.add(e.code)}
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
    const reset=()=>{brakeTransport();tap.current=null;s.pointer=null;touch.current.clear()}
    const canZoom=()=>!status.current.blocked&&status.current.mode!=='overview'
    const applyZoom=factor=>{zoom.current=THREE.MathUtils.clamp(zoom.current*factor,.8,2.6)}
    const touchDistance=()=>{
      const [a,b]=touch.current.values()
      return a&&b?Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY):0
    }
    const down=e=>{
      if(e.button!==0||status.current.blocked||status.current.mode==='overview')return
      tap.current=startFloorTap(e);
      if(e.pointerType==='touch'){
        touch.current.set(e.pointerId,e)
        if(touch.current.size>1){tap.current=null;s.pointer=null;return}
      }
      Object.assign(s,{pointer:e.pointerId,lx:e.clientX,ly:e.clientY})
      canvas.setPointerCapture?.(e.pointerId)
    }
    const move=e=>{
      updateFloorTap(tap.current,e)
      if(touch.current.has(e.pointerId)){
        const before=touchDistance()
        touch.current.set(e.pointerId,e)
        if(touch.current.size>1){
          const after=touchDistance()
          if(canZoom()&&before>4&&after>4)applyZoom(after/before)
          return
        }
      }
      if(s.pointer!==e.pointerId||status.current.blocked)return
      if(tap.current&&!tap.current.moved)return
      if(status.current.mode==='third'&&!s.manualOrbit)s.yaw=cameraYaw.current
      s.manualOrbit=true;s.yaw-=(e.clientX-s.lx)*.004*interfaceSnapshot().cameraSensitivity
      s.pitch=THREE.MathUtils.clamp(s.pitch-(e.clientY-s.ly)*.004*interfaceSnapshot().cameraSensitivity,-.83,.83)
      s.lx=e.clientX;s.ly=e.clientY
    }
    const up=e=>{
      const hitTap=tap.current,valid=s.pointer===e.pointerId;tap.current=null;touch.current.delete(e.pointerId);if(valid)s.pointer=null
      const rect=canvas.getBoundingClientRect()
      if(!valid||!isFloorTap(hitTap,e,rect)||status.current.blocked||s.seated||s.ladder||tour.current?.running)return
      ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera)
      const goal=clickFloorTarget(ray.intersectObjects(scene.children,true),status.current.world)
      if(!goal)return
      // A floor tap switches to the pedestrian route only after safe dismount.
      if(s.ride&&!dismountTransport(s,status.current.world))return
      const request={planning:true,goal};autoWalk.current=request;setWalkFeedback('planning')
      findClickPathAsync({x:s.x,z:s.z,level:s.level},goal,status.current.world,()=>autoWalk.current===request).then(path=>{
        if(autoWalk.current!==request)return
        autoWalk.current=path
        setWalkFeedback(path?.length?'moving':path?'arrived':'unreachable',path?.length?remainingWalkDistance(s,path):null)
      }).catch(()=>{if(autoWalk.current===request){autoWalk.current=null;setWalkFeedback('unreachable')}})
    }
    const wheel=e=>{
      if(!e.ctrlKey||!canZoom())return
      e.preventDefault()
      const scale=e.deltaMode===1?16:e.deltaMode===2?100:1
      applyZoom(Math.exp(THREE.MathUtils.clamp(-e.deltaY*scale*.012,-.35,.35)))
    }
    let gestureZoom=1
    const gestureStart=e=>{if(canZoom()){e.preventDefault();gestureZoom=zoom.current}}
    const gestureChange=e=>{
      if(!canZoom())return
      e.preventDefault()
      if(touch.current.size<2)zoom.current=THREE.MathUtils.clamp(gestureZoom*e.scale,.8,2.6)
    }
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
    window.addEventListener('quiet-open',quietOpen)
    const openBookBar=()=>{if(!status.current.blocked)status.current.onExperience('bookbar')}
    window.addEventListener('bookbar-open',openBookBar)
    window.addEventListener('bookbar-rest',bookbarAction)
    window.addEventListener('veranda-start',verandaStart)
    window.addEventListener('veranda-ritual-state',ritualState)
    window.addEventListener('library-meadow-sky',skyView)
    const posture=e=>{if(s.seated?.phase==='seated'&&s.seated.seat.id==='attic-daybed'){s.seated={...s.seated,posture:['lying','cinema'].includes(e.detail)?'lying':'sitting'};s.cinema=e.detail==='cinema';s.yaw=e.detail==='lying'?0:-s.seated.seat.turn-.4;s.pitch=0}}
    window.addEventListener('library-seat-pose',posture)
    window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp)
    window.addEventListener('blur',reset)
    window.addEventListener('library-cinema-action',cinemaAction)
    window.addEventListener('library-interact',interact)
    window.addEventListener('library-transport-toggle',toggleTransport)
    window.addEventListener('library-transport-brake',brakeTransport)
    window.addEventListener('library-cancel-walk',cancelWalk)
    window.addEventListener('library-align-camera',alignCamera)
    canvas.addEventListener('pointerdown',down)
    canvas.addEventListener('wheel',wheel,{passive:false})
    canvas.addEventListener('gesturestart',gestureStart,{passive:false})
    canvas.addEventListener('gesturechange',gestureChange,{passive:false})
    window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)
    return ()=>{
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
      window.removeEventListener('library-transport-toggle',toggleTransport)
      window.removeEventListener('library-transport-brake',brakeTransport)
      publishTransport({riding:false,available:false,message:''})
      window.removeEventListener('library-cancel-walk',cancelWalk)
      window.removeEventListener('library-align-camera',alignCamera)
      setWalkFeedback('idle')
      canvas.removeEventListener('pointerdown',down)
      canvas.removeEventListener('wheel',wheel)
      canvas.removeEventListener('gesturestart',gestureStart)
      canvas.removeEventListener('gesturechange',gestureChange)
      window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up)
    }
  },[gl,camera,scene])
  useEffect(()=>{
    if(blocked){autoWalk.current=null;state.current.keys.clear();state.current.pointer=null;touch.current.clear()}
  },[blocked])
  useFrame(({camera},dt)=>{
    const s=state.current,portalBefore={x:s.x,z:s.z,level:s.level}
    advanceTavern(dt,s)
    const keys=s.keys
    const active=mode!=='overview'
    const direction=(positive,negative)=>Number(positive.some(key=>keys.has(key)))-Number(negative.some(key=>keys.has(key)))
    const front=active&&!blocked?direction(['KeyW','ArrowUp'],['KeyS','ArrowDown'])+(joy.y||0):0
    const side=active&&!blocked?direction(['KeyD','ArrowRight'],['KeyA','ArrowLeft'])+(joy.x||0):0
    const world={end:layout.end,gateReady,entranceOpen,entranceDoor,ladders,studyDoor,glassDoor,verandaDoor,cafeDoor,gardenDoor}
    if(s.ride&&s.ride.character!==character)dismountTransport(s,world)
    if(s.ride){advanceTransport(s,movementVector(s.yaw,front,side),dt,world,blocked||!active);if(blocked||!active){s.ride.speed=0;s.ride.braking=true};if(s.ride.distance>=8&&!s.ride.stamped){s.ride.stamped=true;stampPassport('transport:'+s.ride.kind)}}
    transportTick.current+=dt
    if(transportTick.current>.2){transportTick.current=0;const nearby=nearStation(s),ground=nearby?rideHeight(s.x,s.z,world,s.level):null;publishTransport({riding:!!s.ride,available:nearby&&active&&!blocked&&!s.seated&&!s.ladder&&ground!==null&&Math.abs(ground-s.level)<.15,kind:s.ride?.kind||transportFor(character),speed:Math.round((s.ride?.speed||0)*3.6),blocked:!!s.ride?.blocked,...(!nearby&&!s.ride?{message:''}:{})})}
    if(tour.current?.running&&!blocked){
      advanceFurnitureTour(tour.current,s,world,dt)
      if(!tour.current.running&&!tour.current.preservePosition)Object.assign(s,tour.current.saved,{seated:null})
    }
    advanceLadders(ladders,dt,s)
    if(s.ladder)advanceRider(s,dt,front,side,(x,z)=>walkHeight(x,z,0,world)===0)
    if(s.level===0&&Math.abs(s.x)<7&&s.z<-15.5)visitedSecret.current=true
    if(visitedSecret.current&&s.x<7.65&&s.z>-13.1&&!tour.current?.running){visitedSecret.current=false;onCloseSecret()}
    const len=s.ride||s.seated||s.ladder||tour.current?.running?0:Math.hypot(front,side)
    const viewYaw=s.yaw+(s.seated&&mode==='first'?Math.PI:0)
    const sin=Math.sin(viewYaw),cos=Math.cos(viewYaw)
    moving.current=Boolean(s.ladder&&(Math.abs(front)+Math.abs(side)>.1||s.ladder.phase!=='climbing'))||len>.1||(tour.current?.running&&tour.current.phase==='approach')
    if(len>.1) {
      const step=(s.z>32&&(keys.has('ShiftLeft')||keys.has('ShiftRight')||Math.hypot(joy.x||0,joy.y||0)>.9)?6.4:3.6)*Math.min(dt,.05),direction=movementVector(viewYaw,front,side)
      const beforeX=s.x,beforeZ=s.z
      Object.assign(s,movePlayer(s,direction.x*step,direction.z*step,world))
      s.bodyYaw=facingForMovement(s.bodyYaw,s.x-beforeX,s.z-beforeZ,dt)
    }
    if(front||side||blocked||s.ride||s.seated||s.ladder||!active)autoWalk.current=null
    if(autoWalk.current?.length){const goal=autoWalk.current[0],d=Math.hypot(goal.x-s.x,goal.z-s.z);if(d<.08)autoWalk.current.shift();else{const step=Math.min(d,3.6*Math.min(dt,.05)),before={x:s.x,z:s.z,level:s.level};Object.assign(s,movePlayer(s,(goal.x-s.x)/d*step,(goal.z-s.z)/d*step,world));if(Math.hypot(s.x-before.x,s.z-before.z)<step*.5){if(!((cafeDoor.open&&cafeDoor.amount<1&&cafeEntranceBlocks(before.x+(goal.x-before.x)/d*step,before.z+(goal.z-before.z)/d*step,cafeDoor))||(gardenDoor.open&&gardenDoor.amount<1&&studyGardenDoorBlocks(before.x+(goal.x-before.x)/d*step,before.z+(goal.z-before.z)/d*step,gardenDoor)))){autoWalk.current=null;setWalkFeedback('blocked')}}else{moving.current=true;s.bodyYaw=facingForMovement(s.bodyYaw,s.x-before.x,s.z-before.z,dt)}}}
    if(!s.ride&&!blocked){const transfer=alleyPortalTransition(portalBefore,s);if(transfer){Object.assign(s,transfer);autoWalk.current=null;s.lastCafePoint=null;cameraDistance.current=3;setWalkFeedback('idle')}}
    if(s.lastCafePoint&&enteringCafe(s.lastCafePoint,s))window.dispatchEvent(new Event('cafe-door-bell'))
    s.lastCafePoint={x:s.x,z:s.z,level:s.level}
    const route=autoWalk.current
    if(Array.isArray(route)){
      if(route.length)setWalkFeedback('moving',remainingWalkDistance(s,route))
      else{autoWalk.current=null;setWalkFeedback('arrived')}
    }else if(!route&&['moving','planning'].includes(walkSnapshot().phase))setWalkFeedback('idle')
    if(destination.current){
      const goal=route?.planning?route.goal:route?.length?route[route.length-1]:null
      destination.current.visible=Boolean(goal)
      if(goal){destination.current.position.set(goal.x,(goal.level+bookBarFloorLift(goal.x,goal.z,goal.level))*WORLD_HEIGHT_SCALE+.035,goal.z);destination.current.material.color.set(route.planning?'#dcccad':'#a9e8c7')}
    }
    const action=hintScheduler.next(dt,active&&!blocked,()=>interactionAt(s,status.current))
    const hint=active&&!blocked?(action?.label||''):''
    const hintKey=hint+'|'+(action?.type||'')
    if(hintKey!==lastHint.current){lastHint.current=hintKey;onInteraction?.(hint,action?.type||null)}
    let visualY=s.level
    if(s.seated){
      if(s.seated.character!==character)s.seated={...s.seated,character}
      const oldSeat=s.seated
      const result=advanceSeating(oldSeat,dt,world)
      if(result.seating&&isDrinkRestSeat(oldSeat.seat.id)){
        result.seating.bookbar=advanceBookBarRest(oldSeat.bookbar||createBookBarRest(isCafeDrinkSeat(oldSeat.seat.id)),dt,result.seating.phase==='seated',!!drinkSnapshot())
        if(bookBarCanStand(result.seating.bookbar)&&result.seating.phase==='seated'){
          result.seating=startStanding(result.seating,world)
          if(result.seating.exitBlocked)result.seating.bookbar.leaving=false
        }
        result.pose.recline+=result.seating.bookbar.lean
      }
      if(result.seating){result.seating.snack=result.seating.phase==='seated'?advanceCinemaSnack(oldSeat.snack,dt):null}
      completedSeatActivities(oldSeat,result.seating,!!drinkSnapshot()).forEach(id=>stampPassport(id))
      pose.current={...result.pose,seatId:oldSeat.seat.id,bookbar:result.seating?.bookbar,cinema:Boolean(oldSeat.seat.recliner),snack:result.seating?.snack,ritual:s.ritual}
      if(oldSeat.seat.recliner)pose.current.recline=cinemaBodyRecline(result.pose.recline||0,result.seating?.snack)
      moving.current=moving.current||Boolean(result.pose.walking)
      s.x=result.pose.x;s.z=result.pose.z;visualY=result.pose.y
      avatar.current.rotation.y=result.pose.rotation
      s.seated=result.seating
      if(!s.seated&&oldSeat.seat.bathing)leaveSpringVisit()
      if(s.seated?.pendingStand&&!s.seated.snack)s.seated=startStanding({...s.seated,pendingStand:false},world)
      if(s.verandaPending&&s.seated?.phase==='seated'){const kind=s.verandaPending;s.verandaPending=null;s.ritual={kind};status.current.onExperience(kind)}
      s.bodyYaw=result.pose.rotation
      if(!s.seated){s.keys.clear()}
    }else{
      const vehicle=s.ride&&VEHICLES[s.ride.kind]
      pose.current={amount:vehicle?.seat||0,transport:s.ride?.kind,transportDistance:s.ride?.distance||0,transportSpeed:s.ride?.speed||0,climbing:Boolean(s.ladder)}
      if(vehicle)visualY+=vehicle.lift
      if(quietMotion.kind==='quiet-spring-tea')s.bodyYaw=facingForMovement(s.bodyYaw,SPRING_CUP_SHELF.cup[0]-s.x,SPRING_CUP_SHELF.cup[2]-s.z,dt)
      avatar.current.rotation.y=s.ride?s.ride.yaw:mode==='first'?-s.yaw:s.bodyYaw
    }
    const privateId=s.seated?.seat.id.startsWith('cafe-private-')?s.seated.seat.id:null
    setPrivateSeat(privateId,s.seated?.phase==='seated')
    privateSeatMotion.clear();if(privateId)privateSeatMotion.set(privateId,pose.current.amount)
    const previousPrivateLean=privateLean.current
    privateLean.current=THREE.MathUtils.damp(privateLean.current,privateId&&s.seated.phase==='seated'&&privateSnapshot().relaxed?1:0,7,dt)
    if(privateId&&previousPrivateLean<.95&&privateLean.current>=.95)stampPassport('private:rest')
    pose.current.privateRoom=privateId;pose.current.privateRelax=privateLean.current
    if(privateId)pose.current.recline=(pose.current.recline||0)+privateLean.current*.09
    pose.current.quiet=quietMotion.kind?quietMotion:null
    const drying=springDryProgress()
    if(drying!==null&&!s.seated&&!s.ladder&&!quietMotion.kind&&s.level<0)pose.current.quiet={kind:'quiet-spring-dry',stage:'drying',progress:drying}
    if(quietMotion.kind&&['quiet-herb','quiet-rain','quiet-spring-tea'].includes(quietMotion.kind))pose.current.ritual={kind:'tea',stage:quietMotion.stage,elapsed:Math.min(2.4,(Date.now()-quietMotion.started)/1000),color:quietMotion.color}
    cinemaSeatMotion.clear();if(s.seated?.seat.recliner)cinemaSeatMotion.set(s.seated.seat.id,s.seated.recline||0)
    avatar.current.rotation.order='YXZ'
    avatar.current.rotation.x=pose.current.recline||0
    if(s.ride){const r=s.ride,a=rideHeight(s.x-Math.sin(r.yaw)*.55,s.z-Math.cos(r.yaw)*.55,world,s.level),b=rideHeight(s.x+Math.sin(r.yaw)*.55,s.z+Math.cos(r.yaw)*.55,world,s.level);avatar.current.rotation.x=a!==null&&b!==null?Math.atan2(b-a,1.1):0}
    visualY+=bookBarFloorLift(s.x,s.z,s.level,pose.current.amount||0)+alleyFloorLift(s.x,s.z)
    avatar.current.position.set(s.x,visualY*WORLD_HEIGHT_SCALE,s.z)
    Object.assign(playerPosition.current,{x:s.x,z:s.z,level:s.level});setInteractionWorld(playerPosition.current,scene)
    const seatText=s.seated?`${s.seated.seat.label} · ${s.seated.transitionBlocked?'이동 공간 대기 중':s.seated.phase==='floorExit'?'안전한 경로로 나오는 중':s.seated.phase==='entering'?(pose.current.bathStage==='edge'?'가장자리에 앉는 중':pose.current.bathStage==='feet'?'발부터 천천히 담그는 중':pose.current.bathStage==='lower'?'몸을 천천히 낮추는 중':'앉는 중'):s.seated.phase==='leaving'?(s.seated.seat.bathing?'가장자리에 앉아 발을 빼는 중':'일어나는 중'):s.seated.bookbar?bookBarRestLabel(s.seated.bookbar):s.seated.seat.bathing?'따뜻한 물에서 반신욕 중':s.seated.seat.id==='meadow-rest'?'하늘 구경 중':s.seated.seat.recliner?(s.seated.pendingStand?'간식 정리 중':Math.abs((s.seated.recline||0)-(s.seated.posture==='reclined'?.42:0))>.015?'등받이 조절 중':s.seated.snack?.kind==='popcorn'?'팝콘 먹는 중':s.seated.snack?.kind==='cola'?'콜라 마시는 중':s.seated.posture==='reclined'?'좌석 젖혀 감상 중':'영화 감상 중'):s.seated.posture==='lying'?'누워 읽기':heldBook?'독서 중':'휴식 중'}`:''
    if(seatText!==lastSeatStatus.current){lastSeatStatus.current=seatText;onSeatStatus?.(seatText)}
    const zone=s.ride?(alleyZone(s.x,s.z)||(s.z>32?'잔디 동산':s.z>12?'저택 정원':'동쪽 잔디 들판')):s.ladder?'서가':floorName(s.x,s.z,s.level)||alleyZone(s.x,s.z)||zoneAt(s.x,s.z,layout.end)
    if(zone!==currentZone.current){currentZone.current=zone;onZone(zone)}
    if(!active){avatar.current.visible=false;return}
    let follow=0
    const thirdPerson=mode==='third'||Boolean(s.ride)
    const verandaSeated=s.seated?.seat.id.startsWith('veranda-'),seaView=verandaSeated?verandaRestView(character,pose.current.amount):null
    if(moving.current||s.ride&&Math.abs(s.ride.speed)>.05)s.manualOrbit=false
    const desiredYaw=thirdPerson?followViewYaw(s.ride?s.ride.yaw:s.bodyYaw,s.yaw,s.manualOrbit):s.yaw+(s.seated&&mode==='first'&&!verandaSeated?Math.PI:0)
    // Keep held directional input stable while the camera follows a turn.
    // Once released, the next movement starts along the new forward view.
    if(thirdPerson&&!s.manualOrbit&&!front&&!side&&!s.seated)s.yaw=desiredYaw
    cameraYaw.current+=Math.atan2(Math.sin(desiredYaw-cameraYaw.current),Math.cos(desiredYaw-cameraYaw.current))*(reducedMotion()?1:1-Math.exp(-7*Math.min(dt,.1)))
    const cameraSin=Math.sin(cameraYaw.current),cameraCos=Math.cos(cameraYaw.current)
    eye.set(s.x,visualY*WORLD_HEIGHT_SCALE+(seaView?seaView.eye:1.65-.65*pose.current.amount-.65*(pose.current.recline||0)/(Math.PI/2)),s.z)
    if(thirdPerson){
      const view=drivingView(Boolean(s.ride))
      const elevation=s.ride?Math.tan(view.elevation):pose.current.recline>.1?1:seaView?seaView.elevation:Math.tan(THIRD_PERSON_ELEVATION)
      cameraElevation.current=THREE.MathUtils.damp(cameraElevation.current,elevation,5,Math.min(dt,.1))
      rayDirection.set(-cameraSin,cameraElevation.current,cameraCos).normalize()
      ray.set(eye,rayDirection);ray.far=view.distance+.15;ray.near=.12
      const check=occlusion.current
      check.elapsed+=dt
      const changed=check.eye.distanceToSquared(eye)>.0001||check.direction.distanceToSquared(rayDirection)>.00001
      // Check promptly while moving; stationary views still check animated doors.
      if(check.distance!==view.distance||check.zone!==zone||check.elapsed>=(changed?1/30:1/8)){
        check.elapsed=0
        check.distance=view.distance
        check.zone=zone
        check.eye.copy(eye);check.direction.copy(rayDirection)
        check.hits.length=0
        ray.intersectObjects(collectCameraObstacles(scene,check.objects),false,check.hits)
        const hit=check.hits[0]
        check.safe=hit?Math.min(view.distance,Math.max(0,hit.distance-.35)):view.distance
      }
      const safe=check.safe
      cameraDistance.current=safe<cameraDistance.current?safe:THREE.MathUtils.damp(cameraDistance.current,safe,8,dt)
      follow=cameraDistance.current
    }
    avatar.current.visible=thirdPerson&&follow>1.05
    camera.position.copy(eye).addScaledVector(rayDirection,follow)

    look.set(s.x+cameraSin*5,eye.y+s.pitch*5,s.z-cameraCos*5)
    if(thirdPerson)look.set(s.x,eye.y+s.pitch*3,s.z)
    if(thirdPerson&&pose.current.recline>.1)look.copy(eye)
    if(s.skyGaze&&['meadow-rest','terrace-sofa'].includes(s.seated?.seat.id)&&s.seated.phase==='seated'){camera.position.set(s.x,visualY+.35,s.z);if(s.seated.seat.id==='terrace-sofa')look.set(s.x,visualY+8,s.z+4);else look.set(s.x+Math.sin(s.yaw)*4,visualY+8,s.z-Math.cos(s.yaw)*4);avatar.current.visible=false}
    if(s.cinema&&s.seated?.posture==='lying'){camera.position.copy(eye);look.set(ATTIC_SCREEN_TARGET[0],ATTIC_SCREEN_TARGET[1]*WORLD_HEIGHT_SCALE,ATTIC_SCREEN_TARGET[2])}
    const baseFov=thirdPerson?73:69
    const desiredFov=THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(baseFov/2))/zoom.current))
    if(Math.abs(camera.fov-desiredFov)>.05){camera.fov=THREE.MathUtils.damp(camera.fov,desiredFov,7,dt);camera.updateProjectionMatrix()}
    camera.lookAt(look)
    // Reframe the avatar into the largest unobscured part of the canvas. This
    // also works after dragging a panel, opening the keyboard or resizing it.
    if(camera.view?.enabled)camera.clearViewOffset()
    if(camera.zoom!==1){camera.zoom=1;camera.updateProjectionMatrix()}
    if(thirdPerson&&avatar.current.visible&&clearArea.current){
      camera.updateMatrixWorld(true);avatar.current.updateWorldMatrix(true,false)
      const bounds={left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity},radius=s.ride?1.65:.82
      for(const x of [-radius,radius])for(const y of [-.25,2.05])for(const z of [-radius,radius]){
        framingPoint.set(x,y,z).applyMatrix4(avatar.current.matrixWorld).project(camera)
        const px=(framingPoint.x+1)*size.width/2,py=(1-framingPoint.y)*size.height/2
        bounds.left=Math.min(bounds.left,px);bounds.right=Math.max(bounds.right,px);bounds.top=Math.min(bounds.top,py);bounds.bottom=Math.max(bounds.bottom,py)
      }
      const frame=frameInRect(bounds,clearArea.current,size.width,size.height)
      camera.zoom=frame.zoom
      camera.setViewOffset(size.width,size.height,frame.offsetX,frame.offsetY,size.width,size.height)
    }
  },-3)
  return <><mesh ref={destination} visible={false} rotation={[-Math.PI/2,0,0]} userData={{noCameraCollision:true}}><ringGeometry args={[.26,.35,40]}/><meshBasicMaterial color="#f4dfad" transparent opacity={.85} depthWrite={false}/></mesh><group ref={avatar} userData={{player:true}} visible={mode==='third'}>
    <LoungeBlanket lap pose={pose} enabled={blanket}/><LoungeBlanket lap privateOnly pose={pose}/>
    <CinemaKit player={state} pose={pose} character={character}/>
    <Suspense fallback={null}><AvatarModels player={state} character={character} moving={moving} pose={pose} book={books.find(b=>b.id===heldBook) || null}/></Suspense>
  </group><RidingTransport player={state} world={status}/></>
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
function ArchiveScene({cafeConfig,blanket,onBlanket,onMusic,onExperience,books=[],placements={},canPlace=false,onPlaceNearby,onPick,onGenre,mode='third',weather,time,blocked,joy,onZone,teleport,onDoor,character,heldBook,season,onOpenNotes,onInteraction,onRead,onSeatStatus}) {
  const playerPosition=useRef({x:0,z:23,level:0})
  const entranceDoor=useMemo(()=>({open:false,amount:0}),[])
  const gardenDoor=useMemo(()=>({open:false,amount:0,hold:0}),[])
  const cafeDoor=useMemo(()=>({open:false,amount:0,hold:0}),[])
  const verandaDoor=useMemo(()=>({open:false,amount:0}),[])
  const glassDoor=useMemo(()=>({open:false,amount:0}),[])
  const studyDoor=useMemo(()=>({open:false,amount:0}),[])
  const [localZone,setLocalZone]=useState('저택 정원')
  useEnvironmentAudio(playerPosition,localZone,weather,time)
  useRainCorridorAudio(playerPosition,weather)

  const reportZone=zone=>{setLocalZone(zone);onZone(zone)}
  const outside=['저택 정원','현관','잔디 동산','작은 골목','골목 산책길'].includes(localZone)
  const inGreenhouse=localZone==='실내 온실'
  const inLounge=['지하 숲 라운지','숲 온천','지하 계단','벽난로 라운지','북바','다락방'].includes(localZone)
  const upperVisible=['중앙 계단','2층 갤러리','북바','실내 온실','다락 계단','동쪽 잔디 들판','온실 계단'].includes(localZone)
  const nearAttic=['중앙 계단','2층 갤러리','북바','실내 온실','다락 계단','다락방','별빛 테라스','작은 지붕 쉼터'].includes(localZone)
  const [atticLoaded,setAtticLoaded]=useState(false)
  useEffect(()=>{if(nearAttic)setAtticLoaded(true)},[nearAttic])
  const [open,setOpen]=useState(false)
  const [gateReady,setGateReady]=useState(false)
  const [entranceOpen,setEntranceOpen]=useState(false)
  const layout=useMemo(()=>makeStacks(books,placements),[books,placements])
  const ladders=useMemo(()=>makeLadders(layout),[layout])
  const decorTime=['evening','night'].includes(time)?'evening':'afternoon'
  const map=mode==='overview'
  const showInterior=map||(entranceOpen&&localZone!=='잔디 동산')||!['저택 정원','잔디 동산'].includes(localZone)
  const [interiorLoaded,setInteriorLoaded]=useState(false)
  useEffect(()=>{if(showInterior)setInteriorLoaded(true)},[showInterior])
  const unlock=()=>{if(!open)setOpen(true)}
  const event=seasonEvent(season),light=sceneLighting({time,weather,season,outside,greenhouse:inGreenhouse,cozy:inLounge})
  return <Canvas frameloop={blocked?'demand':'always'} camera={{fov:69,near:.065,far:190,position:[0,2,25]}} shadows dpr={1} gl={{powerPreference:'high-performance'}}>
    <color attach="background" args={[light.sky]}/><DriftingClouds time={time} weather={weather}/>
    {!map&&<fog attach="fog" args={[light.fog,light.fogNear,light.fogFar]}/>}
    <ambientLight color={light.ambientColor} intensity={light.ambient}/>
    <hemisphereLight args={[light.bounceColor,'#665b48',light.hemisphere]}/>
    <VegetationSun light={light}/>
    <SeasonContext.Provider value={resolvedSeason(season)}><group scale={[1,WORLD_HEIGHT_SCALE,1]}><TransportStation time={time}/><VillageAlley time={time} weather={weather} onOpen={onExperience} activeZone={localZone}/><BookCafe door={cafeDoor} playerPosition={playerPosition} config={cafeConfig} books={books} onOpen={(kind='cafe')=>onExperience(kind)} time={time} weather={weather}/><RainCorridor weather={weather}/><HerbTeaCorner/><SeasonalOutdoors weather={weather} time={time}/><EstateLandscape end={layout.end} time={time} weather={weather}/><EastMeadow gardenDoor={gardenDoor} playerPosition={playerPosition} studyOpen={gateReady} end={layout.end} weather={weather}/><Basement time={time} weather={weather} visible={outside||map||['중앙 홀','서가','동쪽 잔디 들판','지붕 있는 회랑','지하 계단','지하 숲 라운지','숲 온천'].includes(localZone)}/>
    {!map&&<><WorldAdditions entranceDoor={entranceDoor} playerPosition={playerPosition} weather={weather} time={decorTime} entranceOpen={entranceOpen} onEntranceToggle={setEntranceOpen} season={season}/><Suspense fallback={null}><FacadeModel visible={outside} time={time} weather={weather}/></Suspense></>}
    {(showInterior||interiorLoaded)&&<group visible={showInterior}>
    <SeaVeranda playerPosition={playerPosition} door={verandaDoor} time={time} weather={weather} onExperience={onExperience}/><GroundFloor event={event} sceneTime={time} heldBook={heldBook} map={map} layout={layout} weather={weather} time={decorTime} open={open} onKey={unlock} onReady={()=>setGateReady(true)} onGenre={onGenre} onPick={onPick} onNote={onOpenNotes}/>
    {!map&&<>
      <StaticBatch revision={decorTime}><Mezzanine time={decorTime}/></StaticBatch><group visible={upperVisible}><Greenhouse playerPosition={playerPosition} active={localZone==='실내 온실'} door={glassDoor} time={time} weather={weather} event={event}/></group><TallStacks layout={layout} ladders={ladders} time={time} weather={weather} event={event}/><InteractiveProps onOpen={onExperience} secretOpen={open}/>
      {!blanket&&<LoungeBlanket onClick={e=>{e.stopPropagation();onBlanket()}}/>}
      <SeasonalInteriors weather={weather} time={time} zone={localZone} studyOpen={open}/><StaticBatch><InteriorDetails/></StaticBatch><AtmosphereDetails time={time} weather={weather} event={event} secretOpen={open}/>
      <StaticBatch><LibraryDetails/></StaticBatch><MainRoomDetails layout={layout} time={decorTime} zone={localZone}/><StaticBatch revision={decorTime}><HallDetails time={decorTime}/></StaticBatch>
      <SecretDetails open={open} prepare={localZone==='북쪽 복도'} time={decorTime}/><StudyRoom onExperience={onExperience} playerPosition={playerPosition} open={open} prepare={localZone==='북쪽 복도'} door={studyDoor} time={time} weather={weather} event={event} onNotes={onOpenNotes} onMusic={onMusic}/><PlacedBooks books={books} placements={placements} heldBook={heldBook} onPick={onPick}/>
      {(nearAttic||atticLoaded)&&<group visible={nearAttic} position={[-11.45,0,0]} scale={[ATTIC_EXPANSION,1,1]}><group position={[11.45,0,0]}><Suspense fallback={null}><AtticGLB onExperience={onExperience} time={time} weather={weather} event={event}/></Suspense></group></group>}<PaperSpirits playerPosition={playerPosition}/>
    </>}
    </group>}</group></SeasonContext.Provider><Weather weather={weather}/>
    <WalkControl gardenDoor={gardenDoor} cafeDoor={cafeDoor} entranceDoor={entranceDoor} playerPosition={playerPosition} verandaDoor={verandaDoor} blanket={blanket} onBlanket={onBlanket} glassDoor={glassDoor} studyDoor={studyDoor} onMusic={onMusic} ladders={ladders} onExperience={onExperience} onCloseSecret={()=>{setOpen(false);setGateReady(false);studyDoor.open=false}} mode={mode} blocked={blocked} joy={joy} books={books} onZone={reportZone} teleport={teleport} character={character} heldBook={heldBook} layout={layout} entranceOpen={entranceOpen} gateReady={gateReady} gateOpening={open&&!gateReady} onKey={unlock} onInteraction={onInteraction} onToggleEntrance={setEntranceOpen} onOpenNotes={onOpenNotes} onGenre={onGenre} onTravel={onDoor} onRead={onRead} canPlace={canPlace} onPlaceNearby={onPlaceNearby} onSeatStatus={onSeatStatus}/>
    <SceneBudget/>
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
