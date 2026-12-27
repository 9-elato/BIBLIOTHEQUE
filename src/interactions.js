import {closestStop} from './between/plan.js'
import {journal} from './between/journal.js'
import {nearestStation} from './arts/plan.js'
import {closestExhibit} from './conservatory/catalog.js'
import {artsSnapshot,plantStops} from './arts/collection.js'
import {nearbyDreamStop} from './dream/atlas.js'
import {groveAction} from './whisperGarden.js'
import {spaActionAt} from './forestSpaLayout.js'
import {winterInteraction} from './winterPlay.js'
import {canBoardTransport} from './transportState.js'
import {tavernActionAt} from './tavernState.js'
import {LOBBY_FIXTURES} from './cinemaLobbyLayout.js'
import {transportFor} from './transportLayout.js'
import {scentRoomAction} from './scentRoomLayout.js'
import {quietActionAt} from './quietLayout.js'
import {BOOK_BAR} from './readingLoungeLayout.js'
import {cafeBrowseAction} from './cafeInteractionPoints.js'
import {nearbyFilm,nearbyAlleyShop,nearbyCandyStation} from './villageLayout.js'
import {cafeX,cafeZ,cinemaZ,cinemaCurtain} from './cafeExpansion.js'
import {inCafe as isCafe} from './cafeLayout.js'
import {meadowRest} from './meadowLayout.js'
import {canToggleStudyDoor} from './studyLayout.js'
import {GAME_SPOTS,LOUNGE_GAME} from './miniGames.js'
import {ATTIC_TELESCOPE} from './atticLayout.js'
import {ATTIC_HEIGHT} from './navigation.js'
import {DESKS} from './layout.js'
import {TABLES} from './placements.js'
import {nearbySeat,prepareNearbySitting} from './seating.js'
import {canToggleGlassDoor} from './greenhouseLayout.js'

export function interactionAt(s, {entranceOpen, gateReady, gateOpening=false, bookcases=[], heldBook, canPlace=false,world},prepareSeat=false) {
  const near = (x,z,r=1.8) => (s.x-x)**2+(s.z-z)**2<r*r
  if(s.ride&&s.ride.kind!=='hover')return {type:'transport',label:['boarding','dismounting'].includes(s.ride.phase)?'탑승·하차 중':'멈추고 여기에 주차'}
  if(s.ride?.kind==='hover'){
    if(s.ride.altitude>.85)return null
    const action=interactionAt({...s,ride:null,level:s.ride.ground},{entranceOpen,gateReady,gateOpening,bookcases,heldBook,canPlace,world},false)
    return action&&['winter','seat','ladder','quiet','meadowRest','verandaTea','verandaMeditation'].includes(action.type)?{type:'wait',label:'지상으로 내려온 뒤 이용할 수 있어요'}:action
  }
  if(!world?.realm&&transportFor(s.character)!=='hover'&&canBoardTransport(s))return {type:'transport',label:'이동수단 탑승'}
  if(s.ladder)return {type:'ladderExit',label:s.ladder.blocked?(s.ladder.phase==='boarding'?'탑승 경로 대기 중 · E 취소':'하차 공간 대기 중'):'W/S 오르내리기 · A/D 레일 사다리 이동 · E 내려오기'}
  if (s.seated) {
    if(s.seated.transitionBlocked)return {type:'wait',label:'이동 공간이 막혀 잠시 멈췄습니다 · 공간이 비면 이어집니다'}
    return s.seated.phase&&s.seated.phase!=='seated'?null:{type:'stand',label:s.seated.exitBlocked?'하차 공간이 막혀 있습니다 · 공간을 비운 뒤 다시 시도':s.seated.seat?.bathing?'온천에서 천천히 나오기':heldBook?'책을 들고 일어나기':'일어나기'}
  }
  if(world?.realm||Math.abs(s.level-10.6)<.1||Math.abs(s.level-7.8)<.1){
    const stop=nearbyDreamStop(s,world?.realm)
    const sitting=prepareSeat?prepareNearbySitting(s,world):null
    const seat=prepareSeat?sitting?.seat:nearbySeat(s,world)
    if(stop&&(!seat||Math.hypot(s.x-stop.at.x,s.z-stop.at.z)<Math.hypot(s.x-seat.entry.x,s.z-seat.entry.z)))
      return {type:'dream',station:stop.id,label:stop.kind==='stairs'||/으로$|로$|돌아가기$/.test(stop.name)?stop.name:stop.name+(['door','portal','starDoor'].includes(stop.kind)?' 열기':' 살펴보기')}
    if(seat)return {type:'seat',seat,sitting,label:seat.label+'에 앉기'}
    if(world?.realm)return heldBook?{type:'read',label:'들고 있는 책 읽기'}:null
  }
  const film=nearbyFilm(s);if(film)return film
  const factory=nearbyCandyStation(s);if(factory)return {type:'candyFactory',station:factory.id,label:factory.title}
  const tavern=tavernActionAt(s);if(tavern)return tavern
  const shop=nearbyAlleyShop(s);
  if(shop?.kind==='candy')return null // General factory guidance lives in the top bar.
  if(shop?.kind==='pub'){const sitting=prepareSeat?prepareNearbySitting(s,world):null,seat=prepareSeat?sitting?.seat:nearbySeat(s,world);if(seat?.id.startsWith('tavern-'))return {type:'seat',seat,sitting,label:seat.label+'에 앉기'}}
  if(shop)return {type:'alleyShop',shopId:shop.id,label:shop.name+' 둘러보기'}
  const magazine=cafeBrowseAction(s);if(magazine?.type==='cafeMagazine')return magazine
  const stop=closestStop(s,world||{},journal().found)
  const observe=stop&&{type:'between',station:stop.id,label:stop.label}
  if(stop?.id==='tea'&&world?.gateReady)return observe
  const scent=scentRoomAction(s);if(scent)return scent
  const grove=groveAction(s,world?.thermalDoors)
  if(grove)return {type:'whisper',station:grove.id,label:grove.label}
  const spa=spaActionAt(s);if(spa)return spa
  const quiet=quietActionAt(s);if(quiet)return quiet
  if(Math.abs(s.level-BOOK_BAR.level)<.1&&near(BOOK_BAR.point.x,BOOK_BAR.point.z,1.1))return {type:'bookbar',label:'북바 음료 고르기'}
  if(s.level===0&&near(cafeX(-17.8),cafeZ(23.6),1))return {type:'cafeMail',label:'1년 뒤의 나에게 편지 보내기'}
  if(Math.abs(s.level)<.1&&LOBBY_FIXTURES.some(f=>near(cafeX(f.x),cafeZ(cinemaZ(f.z+17+f.depth/2+1.2)),1.5)))return {type:'cinemaLobby',label:'슬리퍼·담요·관람 간식 준비'}
  if(Math.abs(s.level)<.1&&!cinemaCurtain.open&&near(cafeX(-23),cafeZ(cinemaZ(38.3)),3))return {type:'cinemaCurtain',label:'영화관 커튼 열기'}
  // Resolve cafe seating once: the reachability query includes floor collision checks.
  const inCafe=s.level===0&&isCafe(s.x,s.z)
  const prepared=prepareSeat?prepareNearbySitting(s,world):null
  const cafeSeat=inCafe?(prepareSeat?prepared?.seat:nearbySeat(s,world)):null
  if(inCafe&&!cafeSeat){const browse=cafeBrowseAction(s);if(browse)return browse}
  if(s.level===0&&world?.verandaDoor&&near(-10.2,-6.7,2))return {type:'verandaDoor',label:world.verandaDoor.open?'바다 마루 문 닫기':'바다 마루 문 열기'}
  const seat=inCafe?cafeSeat:prepareSeat?prepared?.seat:nearbySeat(s,world)
  if(seat)return {type:'seat',seat,sitting:prepared,label:seat.bathing?'따뜻한 숲 온천에서 반신욕하기':seat.recliner?seat.code+' 좌석에 앉기':seat.label+(seat.canLie?'에서 쉬기':heldBook?'에 앉아 읽기':'에 앉기')}
  if(observe&&s.z>12.22)return observe
  const rest=meadowRest(s)
  if(rest&&Math.abs(s.level-rest.level)<.15)return {type:'seat',seat:rest,label:'잔디에 누워 하늘 보기'}
  if(Math.abs(s.level-ATTIC_HEIGHT)<.1&&near(ATTIC_TELESCOPE.x,ATTIC_TELESCOPE.z,ATTIC_TELESCOPE.range))return {type:'telescope',label:'망원경으로 달과 별자리 살펴보기'}
  if(Math.abs(s.level-7.2)<.1){const browse=cafeBrowseAction(s);if(browse)return browse}
  if(Math.abs(s.level-7.2)<.1&&world?.glassDoor&&near(0,-6.95,2.65))return {type:'glassDoor',label:!canToggleGlassDoor(world.glassDoor,s)?'유리문 회전 공간을 비워주세요':world.glassDoor.open?'온실 유리문 닫기':'온실 유리문 열기'}
  if(Math.abs(s.level-7.2)<.1&&near(0,-14,2.7))return {type:'gardenWater',label:'분수 물소리 켜고 끄기'}
  if(s.z< -30&&s.level>=7&&!world?.realm){
   const item=closestExhibit(s,world?.time)
   if(item)return {type:'arts',station:item.id,label:item.name+' 살펴보기'}
  }
  const exhibit=nearestStation(s,{unlocked:artsSnapshot().unlocked,night:world?.time==='night'})
  if(exhibit)return {type:'arts',station:exhibit.id,label:exhibit.label}
  if(Math.abs(s.level-7.2)<.1&&s.z< -7.6&&Math.abs(s.x)<5.4){
   let closest=null,best=1.53
   for(const plant of plantStops){
    const d=Math.hypot(s.x-plant.x,s.z-plant.z)
    if(d<best){closest=plant;best=d}
   }
   if(closest)return {type:'arts',station:closest.id,label:'식물 관찰하기'}
  }
  if(s.level===0&&world?.studyDoor){
   if(Math.abs(s.x)<1.3&&Math.abs(s.z+19)<3)return {type:'studyDoor',label:!canToggleStudyDoor(world.studyDoor,s)?'문 옆에서 한 걸음 물러나세요':world.studyDoor.open?'작업실 나무문 닫기':'작업실 나무문 열기'}
   if(s.x<6.9&&s.z<-19.3&&s.z>-29.3&&near(6.40,-25.9,2.2))return {type:'music',label:'LP 플레이어와 음악 열기'}
   if(s.x<-.5&&near(-.95,-28.72,1.85))return {type:'studyLamp',label:'책상 조명 켜고 끄기'}
  }
  const game=GAME_SPOTS.find(g=>Math.abs(s.level-g.level)<.1&&near(g.x,g.z,1.65))
  if(game)return {type:'minigame',game:game.id,label:game.title+' 시작'}
  if(s.level===0&&near(-16.8,-1.8,1.3))return {type:'blanket',label:'라운지 담요 챙기기 / 내려놓기'}
  if(s.level===LOUNGE_GAME.level&&near(LOUNGE_GAME.x,LOUNGE_GAME.z,2))return {type:LOUNGE_GAME.id,label:'흑과 백 대결 시작'}
  const ladder=s.level===0?world?.ladders?.find(l=>near(l.x,l.z,1.9)):null
  if(ladder)return {type:'ladder',ladder,label:'사다리 타기 · 탑승 후 A/D 레일 사다리 이동'}
  if(heldBook&&canPlace){
    const table=TABLES.find(t=>Math.abs(s.level-t.level)<.1&&near(t.x,t.z,t.id==='central'?3.2:2.3))
    if(table)return {type:'place',label:`${table.name}에 책 놓기`,target:{kind:'table',tableId:table.id,slot:0}}
    const shelf=s.level===0?bookcases.find(p=>near(p.x,p.z,2.25)):null
    if(shelf)return {type:'place',label:'이 책장 빈 칸에 꽂기',target:{kind:'shelf',genre:shelf.genre,slot:shelf.slot}}
  }
  if(observe)return observe
  if (s.level===0) {
    if (Math.abs(s.x)<2.4&&s.z>8.8&&s.z<15.3&&
      !(s.z>10.1&&s.z<12.05&&(entranceOpen?Math.abs(s.x)<1.8:Math.abs(s.x)>.65&&Math.abs(s.x)<1.8)))
      return {type:'door',label:entranceOpen?'문 닫기':'문 열기'}
    if (!gateReady&&Math.abs(s.x)<2&&s.z>-14.1&&s.z<-11.2)
      return gateOpening?{type:'wait',label:'비밀 책장 열리는 중…'}:{type:'key',label:'황동 장식 책 눌러 비밀 책장 열기'}
    const desk=DESKS.findIndex(([x,z])=>near(x,z,1.75))
    if(desk===0)return s.x<DESKS[0][0]?{type:'notes',section:'cabinet',label:'기록 서랍 열기'}:{type:'notes',section:'ledger',label:'독서 장부 펼치기'}
    if(desk===1)return {type:'notes',section:'tower',label:'책 탑 살펴보기'}
    if (s.z<-19.3&&Math.abs(s.x)<2.7)
      return {type:'notes',label:'독서 노트 작성'}
    const shelf=bookcases.find(p=>near(p.x,p.z,2.25))
    if (shelf) return {type:'shelf',label:'장르 서가 열기',genre:shelf.genre}
  }
  const winter=winterInteraction(s,world)
  if(winter)return winter
  if (heldBook) return {type:'read',label:'들고 있는 책 읽기'}
  return null
}
