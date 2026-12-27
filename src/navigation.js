import {journal} from './between/journal.js'
import {BETWEEN_SOLIDS,groundZone,STAND_X,STAND_Z} from './between/plan.js'
import {artsHeight,artsFloorName,ART_SOLIDS,TABLE_POSITIONS,LOFT} from './arts/plan.js'
import {artsSnapshot} from './arts/collection.js'
import {DREAM_FIXTURES,dreamFloor} from './dream/atlas.js'
import {nearShore} from './spaGardenPlan.js'
import {gardenHeight,gardenZone,gateInBloom} from './conservatory/plan.js'
import {groveFloor} from './whisperGarden.js'
import {thermalDoorBlocks} from './thermalDoors.js'
import {SPA_SOLIDS,spaZone,BATH_GARDEN} from './forestSpaLayout.js'
import {onRainPaving} from './quietLayout.js'
import {STATION_SOLIDS} from './transportLayout.js'
import {transportSnapshot,parkedTransportBlocks} from './transportState.js'
import {filmHeight} from './filmAlley/terrain.js'
import {roomAt} from './filmAlley/places.js'
import {ALLEY_SOLIDS,onAlleyGround,factoryLevel,factoryRoom} from './villageLayout.js'
import {GROUND_SHELL_SOLIDS} from './groundShellLayout.js'
import {OUTDOOR_TRANSITION_SOLIDS} from './outdoorTransitions.js'
import {STUDY_FURNITURE_SOLIDS} from './studyFurnitureLayout.js'
import {studyGardenDoorBlocks} from './studyGardenDoor.js'
import {SCENT_SOLIDS} from './scentRoomLayout.js'
import {cafeEntranceBlocks} from './cafeEntrance.js'
import {cafeWallBlocks} from './cafeWallCollision.js'
import {privateCurtainBlocks} from './privateCurtain.js'
import {ATTIC_ACCESS_STAIRS,ATTIC_DOOR_Z,ATTIC_MID_LANDING,ATTIC_GALLERY_LINK,ROOF_REST,ROOF_REGIONS,ROOF_FIXTURES,ROOF_RAILS} from './atticAccess.js'
import {QUIET_SOLIDS} from './quietLayout.js'
import {estateTrunkBlocks} from './estateTreeLayout.js'
import {CAFE_STAIR,cafeX,cinemaGround,cinemaCurtainBlocks,cinemaFloor,cinemaInside,privateInside,cinemaSolids} from './cafeExpansion.js'
import {READING_LOUNGE_SOLIDS,BOOKBAR_ROOM} from './readingLoungeLayout.js'
import {GALLERY_RAIL_SOLIDS} from './upperArchitecture.js'
import {CAFE_SOLIDS,inCafe} from './cafeLayout.js'
import {MEADOW_STAIRS} from './eastMeadowLayout.js'
import {inMeadow,meadowHeight} from './meadowLayout.js'
import {TERRACE_FURNITURE} from './terraceFurniture.js'
import {SPRING_COURT,SPRING_WALK_REGION,SPRING_OUTDOOR_REGION,BASEMENT_HEIGHT,BASEMENT_STAIR,BASEMENT_BOUNDS,BASEMENT_SOLIDS,BASEMENT_GROUND_GUARDS} from './basementLayout.js'
import {GREENHOUSE_REGIONS,GARDEN_SOLIDS as CONSERVATORY_SOLIDS,gardenWaterBlocks,glassDoorBlocks} from './greenhouseLayout.js'
import {studyDoorBlocks} from './studyLayout.js'
import {isSeaSide,seaZone,seasideHeight,maruZ,SHORE_BENCH} from './seaWalk.js'
import {entranceDoorBlocks,verandaDoorBlocks} from './doorMotion.js'
import {atticX,ATTIC_TERRACE_BOUNDS} from './atticLayout.js'
import {ladderBlocks} from './ladderSystem.js'
import {GARDEN_SOLIDS} from './gardenLayout.js'
import {canWalk,SOFAS} from './layout.js'
import {loungeTraySolids,REST_SHELL_SOLIDS} from './loungeRestLayout.js'
import {READING_CHAIRS} from './roomFurniture.js'
import atticBounds from './generated/atticFurnishingBounds.json' with {type:'json'}

export const GALLERY_HEIGHT=7.2
export const ATTIC_HEIGHT=10.6
export const ATTIC_ORIGIN=[-15.6,ATTIC_HEIGHT,0]
export const PLAYER_RADIUS=.23
export const STAIRS=[
 BASEMENT_STAIR,MEADOW_STAIRS,CAFE_STAIR,
  {id:'main',from:[-6.35,0,5.25],to:[-6.35,GALLERY_HEIGHT,-4.85],width:1.9,steps:36},
  ...ATTIC_ACCESS_STAIRS,
]

export function stairPoint(stair,t,side=0){
  const [x,y,z]=stair.from, [tx,ty,tz]=stair.to
  const length=Math.hypot(tx-x,tz-z)
  return [x+(tx-x)*t-(tz-z)/length*side,y+(ty-y)*t,z+(tz-z)*t+(tx-x)/length*side]
}
function stairCoordinates(stair,x,z){
  const dx=stair.to[0]-stair.from[0],dz=stair.to[2]-stair.from[2],length=Math.hypot(dx,dz)
  return {t:((x-stair.from[0])*dx+(z-stair.from[2])*dz)/(length*length),
    side:((z-stair.from[2])*dx-(x-stair.from[0])*dz)/length}
}
const inRect=(x,z,[l,r,b,f])=>x>=l&&x<=r&&z>=b&&z<=f
const upperRegions=[...GREENHOUSE_REGIONS,[5,5.52,-10.22,-8.08],[-1.32,1.32,6.4,7.35],[-7.6,-5.3,-6.7,-4.85],[-7.6,-5.3,5.25,6.7],
  [5.3,7.6,-6.7,6.7],[-7.6,7.6,-6.7,-4.45],[-7.6,7.6,4.9,6.7],[7.3,BOOKBAR_ROOM[1]-.14,BOOKBAR_ROOM[2]+.14,BOOKBAR_ROOM[3]-.14]]
// Bounds match the actual furniture footprints. Each box has its floor's height.
export const FURNITURE=[
 ...ART_SOLIDS,
 ...SPA_SOLIDS,
 ...DREAM_FIXTURES,
 ...STATION_SOLIDS,
 ...ALLEY_SOLIDS,
 ...GROUND_SHELL_SOLIDS,
 ...OUTDOOR_TRANSITION_SOLIDS,
 ...BETWEEN_SOLIDS,
 ...STUDY_FURNITURE_SOLIDS,
 ...SCENT_SOLIDS,
 ...ROOF_RAILS,
 ...ROOF_FIXTURES,
 ...loungeTraySolids(SOFAS),
 ...REST_SHELL_SOLIDS,
 ...QUIET_SOLIDS,
 ...cinemaSolids,
 ...GALLERY_RAIL_SOLIDS.map(s=>({...s,floor:GALLERY_HEIGHT})),
 ...CAFE_SOLIDS.map(s=>({...s,floor:0})),
 ...BASEMENT_SOLIDS.map(s=>({...s,floor:BASEMENT_HEIGHT})),
 ...BASEMENT_GROUND_GUARDS.map(s=>({...s,floor:0})),
 {floor:0,id:'forest-sofa',rect:[8.45,12.95,3.4,4.7]},
 {floor:0,id:'forest-chaise',rect:[11.5,12.9,2.4,3.45]},
 {floor:0,id:'forest-table',rect:[9.425,10.775,1.475,2.225]},
 {floor:0,id:'forest-lamp',rect:[7.8,8.5,2.4,3.1]},
 ...[-17.5,-12.5].map(x=>({floor:0,id:`veranda-cushion-${x}`,rect:[x-.7,x+.7,maruZ(-12.45),maruZ(-11.15)]})),
 {floor:SHORE_BENCH.level,id:'seaside-bench',rect:[SHORE_BENCH.x-SHORE_BENCH.width/2,SHORE_BENCH.x+SHORE_BENCH.width/2,SHORE_BENCH.z-.41,SHORE_BENCH.z+.41]},
 // Blender tabletop is 1.75 x 1.10 m. occupied() applies the avatar radius once.
 {floor:0,id:'veranda-table',rect:[-15.875,-14.125,maruZ(-11.55),maruZ(-10.45)]},
 {floor:0,id:'veranda-lantern',rect:[-19.2,-18.8,maruZ(-13),maruZ(-12.6)]},
 ...[-1,1].map(a=>({floor:0,id:`estate-portico-${a}`,rect:[a*2.05-.325,a*2.05+.325,11.05,13.15]})),
 {floor:0,rect:[-6.51,-4.29,-20.27,-19.43],id:'study-bench'},

 {floor:0,rect:[-1.6,1.6,-29.245,-27.595],id:'study-writing-desk'},
 {floor:0,rect:[-.64,.64,-27.17,-26.13],id:'study-desk-chair'},
 ...CONSERVATORY_SOLIDS.map(s=>({...s,floor:GALLERY_HEIGHT})),

  ...GARDEN_SOLIDS.map(s=>({...s,floor:0})),
  ...[[-17.9,-3.3],[-8.25,4.9]].map(([x,z])=>({floor:0,rect:[x-.28,x+.28,z-.28,z+.28],id:'lounge-lamp'})),
  {floor:0,rect:[6.35,7.13,-6.59,-5.85],id:'hall-clock'},
 {floor:0,rect:[-2,2,.45,3.05],id:'central-table'},
  {floor:0,rect:[-2.65,-1.95,8.65,10.45],id:'vestibule-console'},
  {floor:0,rect:[1.8,2.6,9.5,10.5],id:'coat-stand'},
  {floor:0,rect:[-3.28,-2.52,13.1,14],id:'planter-left'},
  {floor:0,rect:[2.52,3.28,13.1,14],id:'planter-right'},
  {floor:0,rect:[-2.9,-2.3,13.55,15.95],id:'porch-left'},
  {floor:0,rect:[2.3,2.9,13.55,15.95],id:'porch-right'},
  ...READING_LOUNGE_SOLIDS.map(s=>({...s,floor:GALLERY_HEIGHT})),
  ...atticBounds.filter(s=>['daybed','attic-bedside','attic-0','attic-1','attic-shelves','attic-cabinet','attic-telescope','attic-desk'].includes(s.id)).map(s=>({id:s.id,floor:ATTIC_HEIGHT,rect:[s.rect[0]-15.6,s.rect[1]-15.6,s.rect[2],s.rect[3]]})),
  ...[-3.1,2.4].map(z=>({floor:GALLERY_HEIGHT,rect:[7.05,7.95,z-.92,z+.92],id:'gallery-shelf'})),
  ...TERRACE_FURNITURE.map(s=>({...s,rect:[...s.rect],floor:ATTIC_HEIGHT})),
]
FURNITURE.forEach(item=>{if(item.floor===ATTIC_HEIGHT){item.rect[0]=atticX(item.rect[0]);item.rect[1]=atticX(item.rect[1])}})
// Scalar checks avoid creating an expanded rectangle for every obstacle, every step.
// Read the live list so temporary blockers and furniture relocation remain supported.
function occupied(x,z,y){
  if(y===0&&Math.abs(z-STAND_Z)<.63&&x>1.6&&x<6.2&&Math.hypot(x-STAND_X[journal().stand],z-STAND_Z)<.36+PLAYER_RADIUS)return true
  if(y===LOFT&&x<8.5&&z>13.2){
    const [tx,tz]=TABLE_POSITIONS[artsSnapshot().table]
    if(Math.hypot(x-tx,z-tz)<.66+PLAYER_RADIUS)return true
  }
  if(parkedTransportBlocks(x,z,y))return true
  for(let i=0;i<FURNITURE.length;i++){
    const item=FURNITURE[i],r=item.rect
    if(item.id?.startsWith('parked-'))continue
    if(Math.abs(y-item.floor)<.2&&x>=r[0]-PLAYER_RADIUS&&x<=r[1]+PLAYER_RADIUS&&z>=r[2]-PLAYER_RADIUS&&z<=r[3]+PLAYER_RADIUS&&(!item.shore||nearShore(x,z,item.shore,PLAYER_RADIUS)))return true
  }
  return false
}
const SUPPORT_OFFSETS=[[0,0],[PLAYER_RADIUS,0],[-PLAYER_RADIUS,0],[0,PLAYER_RADIUS],[0,-PLAYER_RADIUS]]
const basementRegions=[BATH_GARDEN,SPRING_COURT,BASEMENT_BOUNDS,SPRING_WALK_REGION,SPRING_OUTDOOR_REGION]
const atticRegions=[ATTIC_TERRACE_BOUNDS,[atticX(-19.5),-11.65,-6.35,6.35],[-12,-11.43,ATTIC_DOOR_Z-.62,ATTIC_DOOR_Z+.62]]
const atticLanding=[-11.7,-11.43,ATTIC_DOOR_Z-.5,ATTIC_DOOR_Z+.5]
function supported(regions,x,z){
  return SUPPORT_OFFSETS
    .every(([dx,dz])=>regions.some(rect=>inRect(x+dx,z+dz,rect)))
}

export function walkHeight(x,z,previousY,world,flight=false){
 if(world.realm)return dreamFloor(world.realm,x,z,previousY)
 const man=world.snowman
 if(man&&!flight&&Math.abs(previousY)<.1&&(x-man.x)**2+(z-man.z)**2<(.53+PLAYER_RADIUS)**2)return null
 const grove=groveFloor(x,z,previousY,world.thermalDoors)
 if(grove!==undefined)return grove
 const level=factoryLevel(x,z,previousY)
 if(level!==undefined)return level
 const film=filmHeight(x,z,previousY)
 if(film!==undefined)return film
 if(z< -29.72&&previousY>=7){
  const floor=gardenHeight(x,z,previousY,artsSnapshot().vault||gateInBloom(world.time,world.season))
  if(floor!==undefined)return floor
 }
 if(!flight){
 if(Math.abs(previousY-BASEMENT_HEIGHT)<.18&&thermalDoorBlocks(world.thermalDoors,x,z))return null
 if(Math.abs(previousY)<.18&&studyGardenDoorBlocks(x,z,world.gardenDoor))return null
 if(cafeWallBlocks(x,z,previousY))return null
 if(privateCurtainBlocks(x,z,previousY))return null
 if(Math.abs(previousY)<.18&&cafeEntranceBlocks(x,z,world.cafeDoor))return null
 if(Math.abs(previousY)<.18&&cinemaCurtainBlocks(x,z))return null
  if(Math.abs(previousY-GALLERY_HEIGHT)<.18&&(gardenWaterBlocks(x,z)||glassDoorBlocks(x,z,world.glassDoor)||(Math.abs(z+6.95)<.29&&Math.abs(x)>1.16)))return null
  if(Math.abs(previousY)<.18&&studyDoorBlocks(x,z,world.studyDoor))return null
  if(Math.abs(previousY)<.18&&world.entranceDoor&&entranceDoorBlocks(x,z,world.entranceDoor))return null
  if(Math.abs(previousY)<.18&&world.verandaDoor&&verandaDoorBlocks(x,z,world.verandaDoor))return null
  // Clearance for both inward-open door leaves, including the ghost's radius.
  if(!world.entranceDoor&&Math.abs(previousY)<.18&&world.entranceOpen&&z>10.15&&z<11.95&&Math.abs(x)>.65&&Math.abs(x)<1.75)return null
  if(Math.abs(previousY)<.18&&world.ladders?.some(s=>ladderBlocks(s,x,z)))return null
 }
  const candidates=[]
  if(previousY<.2&&isSeaSide(x,z)&&z<=-7.15){
    const y=seasideHeight(x,z)
    if(y===null||Math.abs(previousY-y)>.18||!flight&&occupied(x,z,y))return null
    return y
  }
  const arts=artsHeight(x,z,previousY)
  if(arts!==null)candidates.push(arts)
  // The gallery connector crosses above the low main-stair treads.
  if(inRect(x,z,ATTIC_GALLERY_LINK.rect)&&!ATTIC_ACCESS_STAIRS.some(stair=>{const p=stairCoordinates(stair,x,z);return p.t>=0&&p.t<=1&&Math.abs(p.side)<=stair.width/2}))candidates.push(ATTIC_GALLERY_LINK.level)
  let onStair=false
  for(const stair of STAIRS){
    const {t,side}=stairCoordinates(stair,x,z)
    if(t>=0&&t<=1&&Math.abs(side)<=stair.width/2&&previousY<=Math.max(stair.from[1],stair.to[1])+.18){
      onStair=true
      if(Math.abs(side)<=stair.width/2-PLAYER_RADIUS)candidates.push(stair.from[1]+t*(stair.to[1]-stair.from[1]))
    }
  }
  if(!onStair){
    if(inRect(x,z,ATTIC_MID_LANDING.rect))candidates.push(ATTIC_MID_LANDING.level)
    if(ROOF_REGIONS.some(r=>inRect(x,z,r)))candidates.push(ROOF_REST.level)
    if(canWalk(x,z,world))candidates.push(cinemaInside(x,z)?cinemaGround(x,z):!inCafe(x,z)&&!onAlleyGround(x,z)&&inMeadow(x,z)?meadowHeight(x,z):0)
    if(supported(basementRegions,x,z))candidates.push(BASEMENT_HEIGHT)
    const {to,width}=MEADOW_STAIRS
    if(cinemaFloor(x,z)||supported(upperRegions,x,z)||(x>=to[0]-PLAYER_RADIUS&&x<=to[0]&&Math.abs(z-to[2])<=width/2-PLAYER_RADIUS))candidates.push(GALLERY_HEIGHT)
    // Doorway is open only at the top landing of the attic stair.
    if(supported(atticRegions,x,z)||inRect(x,z,atticLanding))candidates.push(ATTIC_HEIGHT)
  }
  // A stair above the player is not a ground-floor barrier. Preserve headroom
  // below the treads/stringers while keeping the low end and upper rails solid.
  if(onStair&&previousY<.18&&canWalk(x,z,world)&&STAIRS.every(stair=>{
    const {t,side}=stairCoordinates(stair,x,z)
    return t<0||t>1||Math.abs(side)>stair.width/2||stair.from[1]+t*(stair.to[1]-stair.from[1])>=2.2
  }))candidates.push(0)
  let height,bestDistance=Infinity
  for(const y of candidates){
    const distance=Math.abs(y-previousY)
    if(distance<=.18&&distance<bestDistance){height=y;bestDistance=distance}
  }
  return height===undefined||(!flight&&(occupied(x,z,height)||(height<6&&estateTrunkBlocks(x,z,height,world.end))))?null:height
}
function crossesRail(a,b){
  return STAIRS.some(stair=>{
    const p=stairCoordinates(stair,a.x,a.z),q=stairCoordinates(stair,b.x,b.z)
    const within=v=>Math.abs(v.side)<=stair.width/2-PLAYER_RADIUS
    return within(p)!==within(q)&&Math.min(p.t,q.t)>.015&&Math.max(p.t,q.t)<.985&&
      Math.abs(a.level-(stair.from[1]+p.t*(stair.to[1]-stair.from[1])))<1.7
  })
}
export function movePlayer(position,dx,dz,world,scratch){
  // Floor-path probes may reuse these two tiny records within one synchronous
  // query. Normal avatar movement still preserves every field on the player.
  const next=scratch?scratch.next:{...position}
  if(scratch){next.x=position.x;next.z=position.z;next.level=position.level}
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.055))
  const stepX=dx/steps,stepZ=dz/steps
  // The avatar carries animation and interaction state; never copy it per substep.
  const candidate=scratch?scratch.candidate:{x:next.x,z:next.z,level:next.level}
  for(let i=0;i<steps;i++)for(let axisIndex=0;axisIndex<2;axisIndex++){
    const axis=axisIndex===0?'x':'z',delta=axisIndex===0?stepX:stepZ
    if(!delta)continue
    candidate.x=next.x;candidate.z=next.z;candidate.level=next.level
    candidate[axis]+=delta
    if(crossesRail(next,candidate))continue
    const height=walkHeight(candidate.x,candidate.z,next.level,world)
    if(height!==null){next[axis]=candidate[axis];next.level=height}
  }
  return next
}
export function floorName(x,z,y){
 if(y>0&&factoryLevel(x,z,y)!==undefined)return factoryRoom.name
 const film=roomAt(x,z)
 if(film)return film.name
 if(y<.15&&isSeaSide(x,z)&&z< -6.7)return seaZone(x,z)
 if(Math.abs(y)<.12){const special=groundZone(x,z);if(special)return special}
 const arts=gardenZone(x,z,y)||artsFloorName(x,z,y)
 if(arts)return arts
 if(Math.abs(y-ROOF_REST.level)<.15&&ROOF_REGIONS.some(r=>inRect(x,z,r)))return '서쪽 지붕 정원'
 if(Math.abs(y)<.12&&onRainPaving(x,z))return '지붕 있는 회랑'
 if(cinemaInside(x,z)&&y<1.2)return 'BOOk 안쪽 영화관'
 if(privateInside(x,z)){if(Math.abs(y-7.2)<.18)return x>cafeX(-31.5)?'BOOk 2층 기획 전시실':'BOOk 2층 사색실';if(y>.18&&y<7.02)return 'BOOk 2층 계단';if(Math.abs(y)<.18)return 'BOOk 북카페'}
  if(x>8.4&&Math.abs(z-MEADOW_STAIRS.from[2])<1&&y>.12&&y<GALLERY_HEIGHT-.12)return '온실 계단'
  if(y<-.12&&y>BASEMENT_HEIGHT+.12)return '지하 계단'
  if(y<=BASEMENT_HEIGHT+.12)return spaZone(x,z)
  if(y>.12&&y<GALLERY_HEIGHT-.12&&inMeadow(x,z)&&Math.abs(y-meadowHeight(x,z))<.1)return '잔디 동산'
  if(y>.12&&y<GALLERY_HEIGHT-.12)return '중앙 계단'
  if(y>GALLERY_HEIGHT+.12&&y<ATTIC_HEIGHT-.12)return '다락 계단'
  if(y>=ATTIC_HEIGHT-.12)return z>6.35&&z<10.9&&Math.abs(x-atticX(-15.6))<4.14?'별빛 텐트 통로':z>6.35?'별빛 테라스':'다락방'
  if(y>=GALLERY_HEIGHT-.12&&z<-6.7)return '실내 온실'
  if(y>=GALLERY_HEIGHT-.12)return x>7.55?'북바':'2층 갤러리'
  return null
}
