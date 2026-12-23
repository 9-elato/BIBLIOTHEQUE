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
 ['dome',58,32,'다락 북쪽 책장의 금빛 책등을 살펴보세요.','attic'],
 ['tower',302,32,'서쪽 지붕 정원에서 성을 관측한 뒤 담쟁이 사이 블랙홀로 들어가세요.','roofrest'],
 ['lab',302,112,'마법사의 탑 서재에서 나선 계단을 오르세요.','tower'],
 ['summit',180,112,'연금술 작업실에서 한 층 더 올라가세요.','lab'],
 ['bridge',180,192,'탑 서재의 일지를 읽고 꼭대기 관측실의 블랙홀로 들어가세요.','summit'],
 ['castle',302,192,'하늘다리를 건너 성문을 여세요.','bridge'],
 ['garden',302,272,'오래된 성의 섬 북쪽 다리를 건너세요.','castle'],
 ['lens',180,272,'꽃과 폭포의 섬 다리 끝에 문이 있습니다.','garden'],
 ['rock',58,272,'천문대 섬의 북쪽 다리를 건너세요.','lens'],
 ['valley',58,352,'검은 바위섬의 마지막 다리를 따라가세요.','rock'],
 ['clouds',58,112,'하늘다리의 꽃잎이 날아오는 문으로 들어가세요.','bridge'],
 ['cosmos',180,352,'탑 서재나 천문대 섬에서 별빛으로 쓴 책을 펼치세요.','tower'],
 ['luna',58,432,'우주의 서재에서 행성 지도를 펴고 마션의 화성을 고르세요.','cosmos'],
 ['rings',180,432,'우주의 서재에서 행성 지도를 펴고 아르테미스의 달을 고르세요.','cosmos'],
 ['storm',302,432,'우주의 서재에서 행성 지도를 펴고 로키의 고향 에리드를 고르세요.','cosmos'],
 ['hab',91,118,'마션의 화성에서 북쪽 거주 기지의 원형 기압문을 여세요.','luna'],
 ['city',269,118,'아르테미스의 달에서 도시 입구의 민트색 기압문을 선택하세요.','rings'],
 ['cuba',62,236,'지하 문학과 여행 서가에서 『노인과 바다』를 펼치세요.','literaryShelf'],
 ['paris',180,236,'지하 문학과 여행 서가에서 『레 미제라블』을 펼치세요.','literaryShelf'],
 ['snowwood',298,236,'지하 숲 온천의 탈의실에 있는 가운데 옷장을 살펴보세요.','snowWardrobe']
]
export function skyChart(visited=[]){
 return stars.map(([id,x,z,hint,from])=>{
  const approach=visited.includes(from)?'dream:'+from:REALMS[from]?'roofrest':from
  const room=discovery('dream:'+id,REALMS[id].name,[x-54,x+54,z-26,z+46],visited.includes(id),hint,approach)
  return {...room,label:[x,z],icon:id}
 })
}
