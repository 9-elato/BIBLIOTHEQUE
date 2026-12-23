import {FLOOR,LOFT,gardenZone} from './plan.js'

// Each exhibit has a physical observation point on the public side of its bed.
// Keep notes readable after the corresponding furniture was retired.
export const retiredExhibits={'garden-desk':'식물학자의 작업대','garden-teaGlass':'편지와 찻상'}
const entries=[
 ['gorgon','석상','눈을 내리뜬 메두사',-24.57,-40.05,-21.94,-40,'밤의 문양','머리칼을 대신한 뱀들은 서로의 눈을 가려 준다. 달이 뜨면 옷깃에 작은 고리가 나타난다.'],
 ['walker','석상','마지막 한 걸음',-20.16,-36.05,-18.6,-36.32,'다시 찾은 날','왼발은 아직 길에 닿지 않았다. 다음 방문에는 어깨 위의 새를 향해 고개를 더 돌리고 있을지도 모른다.'],
 ['reach','석상','꽃을 건네던 손',-17.8,-44.96,-17.8,-43.16,'봄의 꽃','손가락 사이로 뻗어 나온 새 줄기가 해마다 그가 건네지 못한 꽃을 피운다.'],
 ['turn','석상','뒤돌아본 사람',-14.15,-43.79,-14.15,-42,'아침의 그림자','등을 돌린 채 반쯤 벌어진 입으로 무언가를 말하려 했다. 뒤꿈치 옆에 떨어진 작은 비늘이 남아 있다.'],
 ['watch','석상','둥지를 지키는 사람',-23.55,-33.53,-22,-34.6,'새의 깃털','두 손에 남은 자국은 어린 새의 발만큼 작다. 석회 틈에 이끼가 둥지처럼 자랐다.'],
 ['silence','석상','조용한 비늘',-13.55,-37.56,-13.55,-39.27,'볕이 드는 돌','움직임이 멎은 도마뱀과 뱀. 정원 반대편의 따뜻한 바위에서는 같은 무늬가 숨을 쉰다.'],
 ['pendulum','식물','흘러내리는 시계란',-8.45,-42,-8.45,-40.4,'가까이 다가가면','줄기가 늘어지면서 꽃잎이 늦게 따라온다. 지나는 발걸음이 멎으면 꽃이 열린다.'],
 ['chorus','식물','화음고사리',-6.23,-42.2,-6.23,-40.64,'음악이 흐를 때','잎이 한 장씩 박자를 짚는다. 작은 오르골을 켜면 옆 줄기가 반 박자 늦게 따라온다.'],
 ['mist','식물','비를 담는 잔',.72,-44.82,.72,-43.26,'비가 올 때','비가 지붕을 두드릴 때만 꽃잎을 넓게 벌린다. 마지막 물방울은 빗소리가 멎은 뒤에 떨어진다.'],
 ['sun','식물','해시계백합',-1.18,-34.33,-2.72,-34.33,'맑은 아침부터 낮까지','아침엔 동쪽 유리벽을 향한다. 정오가 되면 황금빛 수술이 곧게 선다.'],
 ['drift','식물','부유근',9.16,-43.03,9.16,-41.46,'낮과 밤','얕은 화분이 공중에 떠 있다. 뿌리 끝의 작은 구슬이 낮 동안 모은 빛을 밤에 조금씩 놓아준다.'],
 ['lily','식물','자개수련',-1.28,-39.15,-1.28,-41.82,'여름 낮','물고기가 그림자 아래에 숨을 때 잎 뒷면의 자개빛이 비친다.'],
 ['crown','생물','꽃관카멜레온',12.85,-36.6,12.85,-38.64,'낮의 볕','장미빛 볏이 꽃잎을 닮았다. 오른눈은 지나가는 사람을, 왼눈은 가지 끝을 좇는다.'],
 ['coil','생물','청동실뱀',16.45,-36.12,16.45,-38.67,'따뜻한 바위','얇은 청동색 선을 따라가면 꼬리가 사라진 곳에서 머리가 다시 나타난다.'],
 ['moss','생물','이끼등거북',12.91,-43.9,12.91,-41.14,'물가','등에 난 이끼가 작은 섬처럼 움직인다. 물가의 돌을 한 바퀴 도는 동안 새잎이 펼쳐진다.'],
 ['gecko','생물','잎비늘도마뱀',16.36,-43.72,16.36,-41.1,'세로로 난 가지','낮에는 넓은 잎 아래를 오르내린다. 몸을 기울일 때마다 비늘이 새 잎처럼 포개진다.'],
 ['lunar','생물','달무리도마뱀',11.95,-47.16,10.25,-47.16,'밤에만 출현','달빛에 옅은 푸른색으로 빛난다. 낮에는 빈 가지로 보였던 자리에 꼬리가 감겨 있다.'],
 ['runners','생물','두 마리의 깃꼬리',27.67,-40,24.95,-40,'발소리를 들으면','작은 공룡들이 번갈아 길을 살핀다. 한 마리가 멈추면 곁에 있던 한 마리도 고개를 든다.'],
 ['drink','생물','물가의 볏도마뱀',30.39,-34.95,30.39,-32.71,'물을 마실 때','둥근 부리가 수면에 닿았다가 천천히 올라간다. 볏 끝의 살구빛을 눈여겨보자.'],
 ['giant','생물','숲 너머의 긴목',34.65,-45.85,34.65,-42.9,'높은 잎을 먹을 때','수풀 너머에서 고사리 잎이 사라진다. 긴 목이 잎사귀 사이로 다시 모습을 드러냈다.'],
 ['rib','화석','작은 초식룡의 골격',24.5,-48.45,24.5,-46.32,'복원 표본','머리부터 꼬리 끝까지 길게 이어진 등뼈. 한쪽 다리를 내디딘 자세가 서쪽의 석상과 닮았다.'],
 ['shell','화석','나선 암모나이트',28.47,-46.27,26.34,-46.23,'유리 진열함','조개껍질 안쪽의 방들은 자라난 순서대로 남았다. 오래된 책갈피에는 나선 계단의 연필 스케치가 끼워져 있다.'],
 ['bellJar','식물','유리종 속 달방울꽃',-1.1,-48.3,-1.1,-46.49,'밤에 개화','유리 속에서만 뿌리를 내린다. 꽃이 열리면 서쪽 담쟁이 사이에서 같은 무늬의 손잡이가 보인다.'],
 ['press','유물','압화와 오래된 도감',8.92,-48.84,8.92,-47,'말린 표본','두 장의 잎 사이에 얇은 금빛 선이 있다. 아래층 길을 따라 접어 놓은 오래된 도면이다.'],
 ['seed','식물','첫 새벽의 씨앗',-8.57,-48.7,-8.57,-47.1,'봄 아침과 밤','누가 모아 두었는지 알 수 없는 씨앗. 유리병 안에서 거꾸로 뻗은 연둣빛 뿌리의 끝이 떨린다.']
]
export const catalog=entries.map(([key,kind,name,x,z,ax,az,when,text])=>{
 const level=['press','bellJar','seed'].includes(key)?LOFT:FLOOR
 return {key,id:'garden-'+key,kind,name,x,z,level,at:{x:ax,z:az,level},zone:gardenZone(ax,az,level),when,text}
})
export const exhibits=Object.fromEntries(catalog.map(item=>[item.id,item]))
export const available=(item,time)=>item.key!=='lunar'||time==='night'
export function closestExhibit(p,time,r=1.24){
 let best
 for(const item of catalog){
  if(Math.abs(item.level-p.level)>.14||!available(item,time))continue
  const d=Math.min(Math.hypot(item.at.x-p.x,item.at.z-p.z),Math.hypot(item.x-p.x,item.z-p.z)-.54)
  if(d<r){r=d;best=item}
 }
 return best
}
export function flowering(key,{time,season,weather,near,music}){
 switch(key){
  case 'mist':return weather==='rain'
  case 'lily':return season==='summer'&&time!=='night'
  case 'pendulum':return near
  case 'chorus':return music
  case 'sun':return weather==='sunny'&&['morning','noon','afternoon'].includes(time)
  case 'seed':return time==='night'||season==='spring'&&time==='morning'
  case 'bellJar':return time==='night'
  default:return true
 }
}
