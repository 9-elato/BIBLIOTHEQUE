import {maruZ,BEACH,SHORE_STOPS} from '../seaWalk.js'
// Positions are in manor coordinates. A threshold has a separate landing on each side.
export const WORLDS={
 passage:{name:'열세 번째 복도',x:-320,z:-40,w:5,d:36,article:'창문마다 다른 계절이 머문다.'},
 unread:{name:'아직 읽지 않은 책',x:-390,z:-40,w:13,d:18,article:'책장을 등지고 서면 같은 책이 다시 보인다.'},
 forgotten:{name:'잊어버린 방',x:-460,z:-40,w:18,d:16,article:'작은 문 안쪽에서 가구가 세 배로 자랐다.'},
 yesterday:{name:'어제의 정원',x:-530,z:-40,w:24,d:24,article:'어제 떨어진 꽃잎이 가지로 돌아간다.'},
 afternoon:{name:'돌아오지 않는 오후',x:-600,z:-40,w:8,d:22,article:'바다 끝 선착장에 해가 걸려 있다.'},
 letters:{name:'담쟁이 우체국',x:-670,z:-40,w:14,d:15,article:'우표 속에 작은 골목이 이어진다.'}
}
export const TRAINS=[['25:04','yesterday'],['07:61','forgotten'],['00:00','unread'],['16:88','afternoon']]
export const originOf=zone=>Object.keys(WORLDS).find(key=>WORLDS[key].name===zone)
export function worldAt(x,z){
 if(x>-310)return null
 return Object.values(WORLDS).find(p=>Math.abs(x-p.x)<p.w/2-.3&&Math.abs(z-p.z)<p.d/2-.3)
}
export const STAND_X=[2.29,3.85,5.48]
export const STAND_Z=-19.78
export const hillLevel=5.1
export const inCourtyard=(x,z)=>x>=-27&&x<=-15&&z>34.9&&z<45.5
export const atShelter=(x,z)=>x>-15.5&&x< -12.35&&z>27.4&&z<32.6
export const inLane=(x,z)=>x>=-24.5&&x<=-15.5&&z>=29.9&&z<=33.6
export function groundZone(x,z){
 return worldAt(x,z)?.name||(atShelter(x,z)?'정거장 대합실':inLane(x,z)?'담쟁이 골목':inCourtyard(x,z)?'정거장 정원':null)
}
export const BETWEEN_SPOTS={
 ...Object.fromEntries(Object.entries(WORLDS).map(([id,{x,z,d}])=>[id,[x,z+d/2-2.5,0,0]])),
 court:[-16.4,40,0,-Math.PI/2],shelter:[-13.14,30.06,0,0],lane:[-17.8,31.6,0,-Math.PI/2],
 path:[-11.7,37,0,-Math.PI/2],hilltop:[3,57.6,hillLevel,Math.PI],
 oak:[32,-21,0,.65],echo:[17.6,2.5,0,Math.PI],hearth:[-18.9,-4.15,0,0],
 portrait:[4.45,5.25,0,Math.PI]
}
export const BETWEEN_SEATS=[
 ['platform-settle','대합실 벤치',-14.54,31,Math.PI/2,0],
 ['briar-settle','장미 덩굴 벤치',-24.8,42.6,Math.PI/2,0],
 ['summit-settle','동산 전망 벤치',4.5,59,Math.PI,hillLevel],
 ['oak-settle','들판의 긴 의자',27,-25.6,0,0],
 ['study-tea','찻상 옆 의자',-2.29,-18.11,-Math.PI/2,0],
 ...Object.entries(WORLDS).filter(([id])=>id!=='passage').map(([id,{x,z,w,name}])=>['reading-'+id,name+' 독서 의자',x-w/2+(id==='unread'?1.72:1.15),z+(id==='unread'?.1:1.8),Math.PI/2,0])
]
const solid=(id,rect,floor=0)=>({id,rect,floor})
export const BETWEEN_SOLIDS=[
 ...BETWEEN_SEATS.map(([id,,x,z,turn,floor])=>{
  const a=Math.abs(Math.sin(turn))>.5,deep=id.endsWith('-settle')?1.16:.46
  const w=a?.44:deep,d=a?deep:.44
  return solid(id,[x-w,x+w,z-d,z+d],floor)
 }),
 solid('waiting-room',[-15.44,-15.2,27.5,29.99]),solid('timetable',[-15.4,-12.45,27.4,27.83]),
 solid('wall-north',[-24.6,-15.38,29.68,29.98]),solid('wall-south',[-24.6,-15.38,33.5,33.8]),
 solid('old-post',[-24.7,-24.36,29.9,33.65]),
 solid('rose-north',[-27,-15,34.9,35.22]),solid('rose-south',[-27,-15,45.2,45.5]),
 solid('rose-west',[-27,-26.75,35,45.25]),solid('rose-east-n',[-15.2,-14.92,35,38.6]),solid('rose-east-s',[-15.2,-14.92,41.4,45.25]),
 solid('pond',[-22.6,-19,38,41.6]),solid('angel',[-25.55,-24.55,36.7,37.7]),
 solid('east-oak',[33.1,34.9,-23.9,-22.1]),solid('bird-bath',[24.55,25.45,-24.5,-23.55]),
 solid('growing-tree',[9.06,9.74,-26.4,-25.72]),
 solid('station-post',[-12.6,-12.38,32.11,32.34]),
 solid('outdoor-chair',[24.99,25.77,-26.35,-25.57]),
 ...Object.entries(WORLDS).filter(([id])=>id!=='passage').map(([id,{x,z,d}])=>{
  const depth=['yesterday','forgotten'].includes(id)?1.58:.96
  return solid('display-'+id,[x-1.6,x+1.6,z-d/2+2.5-depth,z-d/2+2.5+depth])
 })
]
export const BOTANY={
 briar:['들장미','꽃잎 사이로 금빛 수술이 보인다.','rose','#e78e99'],
 violet:['제비꽃','하트 모양 잎 아래로 보랏빛 고개가 숙였다.','lavender','#9887ca'],
 snowdrop:['설강화','세 송이의 흰 종이 낮은 담 아래 피었다.','daisy','#fff8da'],
 hourflower:['시계꽃','바늘처럼 뻗은 암술이 정각을 가리킨다.','star','#edbf5c']
}
export const fullBouquet=found=>['briar','violet','snowdrop'].every(id=>found[id])
// Use neutral action labels until the player actually steps through the doorway.
const point=(id,label,x,z,tx,tz,extra={})=>({id,label,x,z,tx,tz,level:0,range:1.22,...extra})
const door=(to,back,when)=>({to,back,when})
export const STOPS=[
 point('bell','초인종 누르기',-1.25,12.96,-1.56,11.96,{range:.56}),
 point('glass','거울 들여다보기',-1.14,9.38,-2.16,9.54,{range:.76}),
 point('folio','펼친 책 살피기',.8,3.85,.9,2.64,{range:.86}),
 point('handle','황동 손잡이 돌리기',4.55,5.5,4.55,6.78,door('passage','portrait',({time})=>time==='evening'||time==='night')),
 point('north','창틀 밀어 보기',1.16,-9.7,2.08,-9.7,door('passage','corridor',({time})=>time==='morning')),
 point('spine','책등 읽기',17.12,3.27,17.12,4.36,{range:.86}),
 point('crack','틈으로 들어가기',18.13,3.4,18.13,4.33,door('unread','echo',(_,found)=>found.spine)),
 point('tiny','작은 문 열기',-18.9,-5.1,-18.9,-6.4,door('forgotten','hearth',({time},found)=>time==='night'||found.drawer)),
 point('sea','수평선 살피기',-15,maruZ(-12.94),-15,maruZ(-13.69),{range:.93,coastal:true}),
 point('scallop','가리비 껍데기 줍기',-35,-26,-34.5,-27.1,{level:BEACH.y,coastal:true}),
 point('bottle','유리병 속 편지 읽기',-45,-27.6,-45.55,-28.54,{level:BEACH.y,coastal:true}),
 point('skim','물수제비 뜨기',-40,-46.6,-39.5,-47.57,{level:BEACH.y,coastal:true}),
 ...SHORE_STOPS.map(({id,label,x,z,tx,tz})=>point(id,label,x,z,tx,tz,{level:BEACH.y,coastal:true,shore:true,range:id==='rowboat'?1.04:1.53})),
 point('drawer','서랍 열기',3.85,-27.46,3.85,-28.48),
 point('notes','작업실 수첩 펴기',1.95,-26.65,.76,-28.35,{range:.85}),
 point('tea','찻상 차리기',-4.46,-17.3,-4.6,-18.12,{range:.68}),
 point('rainDoor','유리문 밀기',26,-15.95,26.87,-15.95,door('afternoon','raincorridor',({weather})=>weather==='rain')),
 point('oakDoor','나무의 문 두드리기',34,-21.2,34,-22.12,door('yesterday','oak',({time})=>time==='noon'||time==='morning')),
 point('arrow','표지판 읽기',-11.85,36.8,-12.76,36.7),
 point('timetable','시간표 읽기',-13.49,28.73,-13.49,27.88,{range:1.43}),
 point('brick','벽돌 누르기',-23.26,31.69,-24.32,31.69,door('letters','lane')),
 point('statue','이끼 낀 석상 살피기',-24.84,38.39,-25.05,37.24),
 point('pond','연못 들여다보기',-18.22,39.9,-20.8,39.9),
 point('briar','꽃 관찰하기',-16.92,36.53,-16.92,35.66),
 point('violet','꽃 관찰하기',-20.55,43.83,-20.55,44.64),
 point('snowdrop','꽃 관찰하기',-25.6,40.15,-26.26,40.15),
 point('hourflower','꽃 관찰하기',-21.5,36.53,-21.5,35.66,{when:(_,found)=>fullBouquet(found)}),
 point('roseDoor','담장 문 열기',-17.35,43.88,-17.35,45.04,door('yesterday','court',(_,found)=>fullBouquet(found))),
 point('summit','계단 오르기',1.92,58.1,1.92,59.37,{...door('afternoon','hilltop',({time})=>time==='evening'),level:hillLevel}),
 ...Object.entries(WORLDS).flatMap(([id,{x,z,d}])=>[
  point('leave-'+id,'돌아가기',x,z+d/2-1.15,x,z+d/2-.19,{room:id,range:1.2}),
  point('see-'+id,id==='passage'?'먼 문 열기':id==='letters'?'편지 쓰기':id==='unread'?'책 펼치기':'가까이 살펴보기',x,z-d/2+(id==='passage'?1.36:4.78),x,z-d/2+(id==='passage'?.18:2.5),{room:id,range:1.5})
 ])
]
export const byId=Object.fromEntries(STOPS.map(p=>[p.id,p]))
export function present(p,world,found){
 return !!p&&(!p.when||!!found[p.id]||!!p.when(world,found))
}
export const twinSea=({time,weather})=>time==='morning'&&(weather==='fog'||weather==='cloudy')||time==='evening'&&['sunny','clear'].includes(weather)
export const exitAt=time=>({morning:'yesterday',noon:'unread',evening:'afternoon',night:'forgotten'})[time]||'unread'
export function closestStop(s,world,found){
 let nearest=null,best=Infinity
 for(const p of STOPS){
  if(Math.abs(s.x-p.x)>p.range||Math.abs(s.level-p.level)>.12||!present(p,world,found))continue
  const d=Math.hypot(s.x-p.x,s.z-p.z)
  if(d<p.range&&d<best){best=d;nearest=p}
 }
 return nearest
}
