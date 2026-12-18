import {REALMS} from './dream/atlas.js'

// A map may show a locked destination, but can only lead to its approach.
export function discovery(id,name,space,known,hint,approach,kind='route'){
 const [l,r,n,s]=space
 return {id:known?id:null,name,space,label:[(l+r)/2,(n+s)/2],kind,
  discovered:!!known,clue:known?null:{hint,approach},key:id}
}
export const thresholds={
 passage:['아침에는 북쪽 복도 창틀을, 저녁에는 중앙 홀 초상화의 손잡이를 살펴보세요.','corridor'],
 unread:['서가의 책등을 읽고 바로 옆에 생긴 틈을 살펴보세요.','echo'],
 forgotten:['밤에 벽난로 라운지 안쪽의 작은 문을 찾아보세요.','hearth'],
 yesterday:['아침이나 낮에 동쪽 잔디 들판의 참나무 문을 두드려 보세요.','oak'],
 afternoon:['비가 올 때 회랑 끝 유리문을 열어 보세요.','raincorridor'],
 letters:['정거장 서쪽 담쟁이 골목의 들뜬 벽돌을 눌러 보세요.','station'],
 shelter:['작은 정거장의 시간표 앞으로 걸어가세요.','station'],
 lane:['정거장 대합실 옆 좁은 담장을 따라 걸어가세요.','station'],
 court:['정거장 남쪽 표지판을 지나 장미 덩굴 사이로 들어가세요.','station'],
 path:['정거장 남쪽 표지판을 살펴보세요.','station']
}
// Stable chart positions keep the same route in view as doors are opened.
const stars=[
 ['dome',-21.85,-8.6,'다락 북쪽 책장의 금빛 책등을 살펴보세요.','attic'],
 ['tower',-.7,-8.5,'서쪽 지붕 정원에서 성을 관측한 뒤 담쟁이 아치 문을 여세요.','roofrest'],
 ['lab',-.7,-4.85,'마법사의 탑 서재에서 나선 계단을 오르세요.','tower'],
 ['summit',-.7,-1.2,'연금술 작업실에서 한 층 더 올라가세요.','lab'],
 ['bridge',-.7,2.45,'탑 서재의 일지를 읽고 꼭대기 관측실의 별 문을 여세요.','summit'],
 ['castle',-.7,6.1,'하늘다리를 건너 성문을 여세요.','bridge'],
 ['garden',-.7,9.75,'오래된 성의 섬 북쪽 다리를 건너세요.','castle'],
 ['lens',-.7,13.4,'꽃과 폭포의 섬 다리 끝에 문이 있습니다.','garden'],
 ['rock',-.7,17.05,'천문대 섬의 북쪽 다리를 건너세요.','lens'],
 ['valley',-.7,20.7,'검은 바위섬의 마지막 다리를 따라가세요.','rock'],
 ['clouds',-11.1,17.05,'하늘다리의 꽃잎이 날아오는 문으로 들어가세요.','bridge'],
 ['cosmos',-21.3,20.7,'탑 서재나 천문대 섬에서 별빛으로 쓴 책을 펼치세요.','tower'],
 ['luna',-21.3,24.35,'우주의 서재에서 행성 지도를 펴고 달을 고르세요.','cosmos'],
 ['rings',-11.1,24.35,'우주의 서재에서 행성 지도를 펴고 토성을 고르세요.','cosmos'],
 ['storm',-.7,24.35,'우주의 서재에서 행성 지도를 펴고 목성을 고르세요.','cosmos']
]
export function skyChart(visited=[]){
 return stars.map(([id,x,z,hint,from])=>{
  const w=id==='dome'?3.71:4.73
  const approach=visited.includes(from)?'dream:'+from:REALMS[from]?'roofrest':from
  return discovery('dream:'+id,REALMS[id].name,[x-w,x+w,z-1.43,z+1.43],visited.includes(id),hint,approach)
 })
}
