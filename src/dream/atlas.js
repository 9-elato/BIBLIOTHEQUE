import {walkable} from './routes.js'
import {atticX} from '../atticLayout.js'

// Coordinates on the original plan stay in the manor. Beyond a threshold the
// active map owns the whole walk surface, including the edges of its bridges.
export const SKY_LEVEL=32
export const ATTIC_ZONES=['다락방','서쪽 지붕 정원','별빛 텐트 통로','별빛 테라스']
export const atticCentre=atticX(-15.6)
const a=(x,z)=>[atticX(-15.6+x),z]
const seat=(id,label,level,[x,z],entry,height,turn=0)=>({id,label,level,anchor:{x,z},entry:{x:entry[0],z:entry[1]},height,turn})
export const DREAM_SEATS=[
 seat('attic-settee','올리브 곡선 소파',10.6,a(-2.56,2.52),a(-1.51,2.52),.59,Math.PI/2),
 seat('attic-cushion','다락 러그 방석',10.6,a(.24,1.06),a(1.04,1.06),.22),
 seat('attic-writing','마법사의 책상 의자',10.6,a(2.57,.72),a(2.57,1.78),.64,Math.PI/2),
 seat('roof-tea-north','지붕 정원 북쪽 의자',7.8,[-10.55,-4.13],[-9.63,-4.13],.5),
 seat('roof-tea-south','지붕 정원 남쪽 의자',7.8,[-10.55,-2.38],[-9.63,-2.38],.5,Math.PI),
]
export const DREAM_FIXTURES=[
 // Attic footprints are in pre-expansion units, as in terraceFurniture.
 ...[['settee',-3.27,-2.02,1.74,3.34],['tea',-.86,.17,2.02,2.9],['desk-chair',2.23,2.91,.38,1.06],
 ['atlas',-3.6,-3.05,7.25,8.85],['brass-scope',4.82,5.72,7.22,8.12],['sundial',2.47,3.17,12.26,12.96]]
 .map(([id,l,r,b,f])=>({id:'attic-'+id,floor:10.6,rect:[l-15.6,r-15.6,b,f]})),
 ...[['fountain',-10.98,-10.1,-1.48,-.58],['tea',-10.92,-10.18,-3.62,-2.88],
 ['north-chair',-10.86,-10.24,-4.44,-3.82],['south-chair',-10.86,-10.24,-2.69,-2.07],
 ['scope',-10.9,-10.0,-7.3,-6.4],['door',-17.4,-17.1,-9.64,-7.94]]
 .map(([id,l,r,b,f])=>({id:'roof-'+id,floor:7.8,rect:[l,r,b,f]}))
]
function prop(id,name,kind,pos,approach,extra={}){
 const [x,z]=pos,[u,v]=approach
 return {id,name,kind,x,z,at:{x:u,z:v},level:SKY_LEVEL,range:1.18,...extra}
}
const inside=(id,name,kind,x,z,u,v,extra)=>prop(id,name,kind,a(x,z),a(u,v),{level:10.6,range:.76,...extra})
const roof=(id,name,kind,pos,approach,extra)=>prop(id,name,kind,pos,approach,{level:7.8,range:.82,...extra})
export const MANOR_STOPS=[
 inside('folio','금빛 책등','book',-.94,-5.31,-.94,-4.63,{to:'dome'}),
 inside('case','작은 진열장','case',2.12,-4.93,1.59,-4.5),
 inside('orb','수정구슬','orb',3.48,-.47,2.55,-.55),
 inside('table','러그 위의 책과 찻잔','table',-.33,2.46,.62,2.42),
 inside('atlas','벽걸이 별길 지도','atlas',-3.32,8.04,-2.42,8.04,{range:1}),
 inside('starDoor','테라스의 블랙홀','starDoor',0,10.88,0,10.05,{range:1.38,to:'clouds'}),
 inside('fieldScope','테라스 이동식 망원경','scope',5.27,7.67,4.3,7.88,{range:1.05}),
 inside('tea','계절의 티 바','tea',7,11.54,5.92,11.54,{range:1.14}),
 inside('dial','별빛 해시계와 난간등','orrery',2.82,12.61,1.9,12.61,{range:.92}),
 roof('spring','달빛 분수와 허브','spring',[-10.54,-1.03],[-9.52,-1.03]),
 roof('roofTea','덩굴 아래 다과','tea',[-10.55,-3.25],[-9.55,-3.25],{range:.53}),
 roof('herbBox','작은 허브 화단','planter',[-8.46,-5.33],[-9.17,-5.33],{range:.64,token:'herb'}),
 roof('alignment','황동 별자리판','plate',[-11.81,-9.06],[-11,-8.45],{range:.79}),
 roof('roofScope','황동 망원경','scope',[-10.45,-6.85],[-9.42,-6.85],{range:1.23}),
 roof('ivyDoor','담쟁이 사이의 블랙홀','door',[-17.14,-8.78],[-16.32,-8.78],{to:'tower',range:.93,turn:Math.PI/2}),
]
const gate=(id,name,to,x,z,u,v,extra)=>prop(id,name,'door',[x,z],[u,v],{to,turn:z>0?Math.PI:0,...extra})
const portal=(id,name,to,x,z,u,v)=>gate(id,name,to,x,z,u,v,{kind:'portal',turn:z===0?-Math.PI/2:z>0?Math.PI:0})
const stairs=(id,name,to,side)=>prop(id,name,'stairs',[side*4.5,1.6],[side*3,1.65],{to,r:1.3})
const disc=(name,description,radius,stops,extra={})=>({name,description,radius,stops,spawn:[0,radius-2,0],...extra})
const tower=(name,description,stops)=>disc('마법사의 탑 · '+name,description,6.6,stops,{family:'tower'})
const island=(name,description,prev,next,stops)=>disc(name,description,7,[
 portal('back','돌아가는 문',prev,0,6,0,4.8),
 ...stops,
 portal('cross','다리 끝의 문',next,0,-14.5,0,-13.25),
 prop('waystone','공중섬의 이정석','stone',[3.94,1],[2.83,1],{r:.65}),
],{family:'island',bridge:[-15.4,-6.3],spawn:[0,4.38,0]})
export const ISLANDS=['castle','garden','lens','rock']
// Stable save keys for the three destinations and their samples.
export const PLANETS=['luna','rings','storm']
const planet=(name,description,token,extras)=>disc(name,description,token==='moon'?46:8,[
 ...extras,
 portal('library','우주의 서재로','cosmos',-4.4,4.8,-4.4,3.5),
 prop('sample',{moon:'화성 기지의 태양 전지판',ice:'아르테미스의 기압계',opal:'에리드의 공명 결정'}[token],'crystal',[0,-3],[0,-1.75],{token,r:.75})
],{family:'planet',cosmic:true,spawn:[0,2.55,0]})
export const REALMS={
 dome:disc('유리 돔 관측실','책장 뒤에 숨은 단 한 사람의 천문대.',3.7,[
  gate('shelf','책장 뒤로 돌아가기','folio',0,3.2,0,2.1),
  prop('smallScope','창가의 작은 망원경','scope',[-1,-1.85],[-1,-.7],{r:.52}),
  prop('chart','용자리의 꼬리','chart',[1.5,-1.76],[1.1,-.74],{r:.48,token:'chart'})
 ],{seats:[seat('dome-chair','유리 돔 창가 의자',SKY_LEVEL,[2,.72],[.94,.72],.54,-Math.PI/2)]}),
 tower:tower('서재','창문에 해가 뜨면 잉크가 사라지는 서재.',[
  gate('gate','지붕 정원으로','ivyDoor',0,5.93,0,4.68),
  prop('wizard','마법사 이솔','wizard',[-3,-1.5],[-2.45,-.17],{r:.53}),
  prop('journal','마법사의 일지','journal',[0,-.85],[0,.72],{r:1.25,token:'journal'}),
  prop('spells','다섯 갈래의 마법 서가','books',[-3.28,-4.55],[-2.55,-3.37]),
  prop('starbook','떠 있는 남색 책','book',[2.65,-3.88],[2.37,-2.65],{to:'cosmos'}),
  stairs('up','나선계단 오르기','lab',1)
 ]),
 lab:tower('연금술 작업실','허브의 향을 빛으로 옮기는 곳.',[
  stairs('down','서재로 내려가기','tower',-1),stairs('up','관측실로 오르기','summit',1),
  prop('alchemy','구리 저울과 유리병','alchemy',[0,-1],[0,.55],{r:1.25}),
  prop('scry','기억의 수정구슬','orb',[2.8,-3.65],[2,-2.5],{r:.6}),
  prop('herbs','압화가 든 식물 도감','books',[-2.85,-3.95],[-2,-2.7],{token:'herb'})
 ]),
 summit:tower('관측실','북쪽 문지방을 넘으면 구름이 돌이 된다.',[
  stairs('down','실험실로 내려가기','lab',-1),
  prop('domeScope','돔의 대형 망원경','scope',[-1.93,-.64],[-1.9,1.05],{r:1.15}),
  prop('shutter','돔 개폐 장치','orrery',[2.75,-1],[1.65,-.85],{r:.6}),
  gate('skyDoor','관측실의 블랙홀','bridge',0,-5.95,0,-4.65)
 ]),
 bridge:disc('하늘다리','나무가 끝나는 자리부터 별빛이 난간을 잇는다.',0,[
  gate('tower','탑으로 돌아가기','summit',0,9.15,0,7.9),
  portal('end','구름 사이의 성문','castle',0,-9.15,0,-7.92),
  portal('petals','꽃잎이 날아오는 문','clouds',3.58,0,2.35,0)
 ],{bridge:[-10,10],spawn:[0,7.15,0]}),
 castle:island('오래된 성의 섬','망원경 너머의 성. 열쇠에는 비늘 모양 홈이 있다.','bridge','garden',[
  prop('key','성문 앞의 오래된 열쇠','key',[-3.53,-2.42],[-2.11,-2.42],{token:'key',r:.86}),
  prop('hatchling','작은 용 루미','hatchling',[1.81,-1.87],[.9,-1.15],{r:.75})
 ]),
 garden:island('꽃과 폭포의 섬','거꾸로 솟는 샘의 물방울에 꽃이 핀다.','castle','lens',[
  prop('lily','연못의 별수련','pond',[-3,-1.3],[-1.08,-1.3],{token:'lily',r:1.56}),
  prop('tree','향기 나는 나무','tree',[3,-3],[1.7,-2.55],{token:'herb',r:.68})
 ]),
 lens:island('천문대 섬','달이 기울면 행성 사이에 서가가 나타난다.','garden','rock',[
  prop('lens','천문대 망원경','scope',[-3.3,-2.2],[-1.77,-2.2],{r:1.14}),
  prop('skyBook','별빛으로 쓴 책','book',[3,-3],[1.97,-2.36],{to:'cosmos'}),
  prop('model','세 세계의 천체 모형','orrery',[-3.6,1.4],[-2.27,1.36],{r:.8})
 ]),
 rock:island('검은 바위섬','오래된 둥지에 푸른 숨결이 남아 있다.','lens','valley',[
  prop('nest','빈 둥지와 비늘 장식','nest',[-3.2,-1.55],[-1.65,-1.55],{token:'scale',r:1.1}),
  prop('amethyst','동굴의 보랏빛 수정','crystal',[2.87,-3],[1.8,-2.24],{token:'crystal',r:.72})
 ]),
 valley:disc('용의 계곡','절벽 사이에서 들리는 소리는 오래된 수호자의 숨소리다.',13,[
  portal('rock','바위섬으로','rock',0,11.85,0,10.45),
  prop('keeper','계곡의 수호자','dragon',[0,-6.8],[0,-3.08],{r:2.8,range:2.05,token:'feather'}),
  prop('chest','동굴 속 작은 보물함','chest',[4.6,-6.1],[3.4,-5.42],{r:.78}),
  prop('young','물가의 작은 용','hatchling',[-4.1,1.75],[-2.85,1.75],{r:.75})
 ],{spawn:[0,9,0]}),
 clouds:disc('구름 위의 정원','다리와 테라스 사이에 잠시 걸린 정원.',8,[
  portal('terrace','별빛 테라스의 블랙홀','starDoor',0,7,0,5.74),
  portal('bridge','하늘다리의 문','bridge',0,-7,0,-5.74),
  prop('water','연못과 분수','pond',[0,0],[0,2.15],{token:'petal',r:1.7})
 ],{seats:[seat('cloud-bench','구름 정원 벤치',SKY_LEVEL,[-4,-.1],[-2.87,-.1],.58,Math.PI/2)]}),
 cosmos:disc('우주의 서재','발아래의 은하는 읽고 있는 책과 함께 움직인다.',9,[
  portal('return','책을 펼친 곳으로','tower',0,8,0,6.78),
  prop('planetMap','천체 모형과 행성 지도','orrery',[0,0],[0,2],{token:'planetMap',r:1.63}),
  prop('window','별빛 창문','window',[0,-7.55],[0,-6.12]),
  prop('drifter','떠돌아다니는 책','book',[-4.17,-1.45],[-2.97,-1.45]),
  prop('starchart','별자리 항해도','chart',[4.17,-1.45],[2.97,-1.45],{token:'chart',r:.68})
 ],{cosmic:true}),
 luna:planet('마션 · 화성','붉은 사막 위에 자리한 기지와 작은 감자밭. 서쪽의 탐사차로 먼 능선까지 달려 보세요.','moon',[
  prop('airlock','화성 거주 기지','hatch',[-1.66,-8.6],[-1.15,-7.28],{to:'hab',turn:.38,r:.48}),
  prop('rover','화성 탐사차','rover',[-6,-2],[-3.72,-2],{r:1.48}),
 ]),
 rings:planet('아르테미스 · 달','지구를 등진 크레이터 사이로 달의 도시를 잇는 통로가 빛난다.','ice',[
  prop('airlock','아르테미스 돔 도시','hatch',[0,-7.39],[0,-6.1],{to:'city',r:.49}),
 ]),
 storm:planet('프로젝트 헤일메리 · 에리드','로키의 고향 행성. 짙은 대기 속에서 돌기둥에 부딪힌 소리가 되돌아온다.','opal',[
  prop('echo','공명 생명체 누아','listener',[3.75,-2.65],[2.51,-1.8],{r:.94}),
 ]),
 hab:disc('화성 거주 기지','기압실을 지나면 왼편은 재배실, 오른편은 침실입니다.',8,[
  prop('outside','화성 표면으로','hatch',[0,7.45],[0,6],{to:'luna',turn:Math.PI,r:.46}),
  prop('tuber','감자 재배 일지','log',[-2.56,-1],[-1.51,-1],{turn:Math.PI/2,r:.68}),
  prop('relay','기지 통신기','radio',[0,-5.34],[0,-4.16],{r:.89})
 ],{family:'interior',cosmic:true,spawn:[0,3.1,0]}),
 city:disc('아르테미스 돔 도시','투명한 통로로 이어진 세 돔. 서쪽 수경 농장과 동쪽 관측실 사이에 중앙 광장이 있습니다.',17.3,[
  prop('outside','달 표면으로','hatch',[0,4.07],[0,2.81],{to:'rings',turn:Math.PI,r:.46}),
  prop('hub','중앙 돔 안내판','directory',[0,-2.9],[0,-1.64],{r:.64}),
  prop('hydro','수경 농장','sprout',[-12,0],[-10.33,0],{r:1.18}),
  prop('earth','지구 관측경','scope',[12,-1.68],[12,-.41],{r:.79})
 ],{family:'interior',cosmic:true,spawn:[0,1.45,0]}),
 snowwood:disc('옷장 너머의 설원','전나무 사이 짐승의 발자국을 따라가면 작은 불빛이 보입니다.',22,[
  prop('wardrobe','탈의실로 돌아가기','wardrobe',[0,6],[0,4.36],{to:'snowWardrobe',r:.92,turn:Math.PI}),
  prop('lantern','눈 속의 풍등','lantern',[-2.65,-4],[-1.56,-3.29],{r:.46})
 ],{family:'snowwood',spawn:[0,1.8,0]}),
 cuba:disc('노인과 바다 · 쿠바 어촌','낡은 부두 끝의 작은 어선에 올라 해안의 마지막 등불이 사라지는 곳까지 나아가 보세요.',32,[
  prop('returnBook','문학과 여행 서가로','log',[2.5,14],[2.5,12.6],{to:'literaryShelf',r:.68,turn:Math.PI}),
  prop('skiff','나무 어선','boat',[2.64,-10.3],[.68,-10.3],{range:1.49}),
  prop('net','어부의 그물','net',[-8.66,3.2],[-8.66,4.54]),
  prop('hut','어부의 오두막','log',[-11,8.03],[-11,6.76],{turn:Math.PI,r:.57})
 ],{family:'cuba',spawn:[0,10,0],seats:[seat('jetty-bench','바다를 향한 벤치',SKY_LEVEL,[-4.25,2.13],[-4.25,1.1],.58,Math.PI)]}),
 paris:disc('레 미제라블 · 파리','가스등을 따라 카페와 인쇄소를 지나면 바리케이드 너머로 종탑이 보입니다.',28,[
  prop('returnBook','문학과 여행 서가로','log',[1.52,19],[1.52,17.65],{to:'literaryShelf',r:.68,turn:Math.PI}),
  prop('debate','카페의 토론','debate',[-8.89,7.53],[-7.25,8.49],{r:1.32}),
  prop('paper','카페의 신문','log',[-12,13.74],[-12,12.38],{turn:Math.PI,r:.68}),
  prop('volume','헌책방의 책','volume',[8,1.9],[8,.65],{turn:Math.PI,r:.86}),
  prop('press','수동 인쇄기','press',[10.9,-3.48],[10.9,-2.05],{r:1.06}),
  prop('poster','광장의 선언문','poster',[-5.4,-14.36],[-5.4,-12.96],{r:.36}),
  prop('bells','성당의 종줄','bell',[3.83,-19.15],[3.8,-17.84],{r:.37})
 ],{family:'paris',spawn:[0,15.95,0],seats:[seat('paris-bench','성당 앞 벤치',SKY_LEVEL,[8,-14.5],[7,-14.5],.58,-Math.PI/2)]}),
}
export function stopById(realm,id){return (realm?REALMS[realm]?.stops:MANOR_STOPS)?.find(s=>s.id===id)}
export function nearbyDreamStop(p,realm,id){
 const stops=realm?REALMS[realm].stops:MANOR_STOPS
 let nearest=null,distance=Infinity
 for(const s of stops){
  if(Math.abs(s.level-p.level)>.1||id&&s.id!==id)continue
  const d=Math.hypot(s.at.x-p.x,s.at.z-p.z)
  if(d<distance&&d<(id?Math.max(s.range,1.65):s.range)){nearest=s;distance=d}
 }
 return nearest
}
// Reserve the footprints of non-interactive scenery. Bridges remain
// navigable only between their rails, even where the island narrows.
function scenicObstacle(id,x,z){
 const side=Math.abs(x),radius=Math.hypot(x,z)
 switch(id){
 case 'tower':case 'lab':
  return radius>5.37&&[.75,2.04,3.95,5.17].some(t=>x*Math.sin(t)+z*Math.cos(t)>radius*.96)
 case 'castle':return z<-.88&&side>3&&z>-5.79
 case 'garden':return Math.hypot(x+4.57,z+3.06)<1.47
 case 'lens':return Math.hypot(side-3.1,z+4.5)<.49
 case 'rock':return side>3.26&&Math.abs(z)<3.8&&Math.abs(z-1)>.87
 case 'clouds':return radius>6.33&&side>1.32||Math.hypot(side-5.47,z+3.36)<.56
 case 'valley':return radius>11.25&&side>1.4||(x<-5.17&&Math.hypot((x+8.43)/3.62,(z-.41)/4.78)<1.05)||Math.hypot(side-5.82,z+3.6)<.86||Math.hypot(side-7.36,z+6.97)<2.64
 case 'cosmos':return side>4.7&&radius>8.19
 default:return false
 }
}
export function dreamFloor(id,x,z,level){
 const m=REALMS[id]
 if(!m||Math.abs(level-SKY_LEVEL)>.2)return null
 const ground=Math.hypot(x,z)<=m.radius-.32
 const bridge=m.bridge&&Math.abs(x)<=1.14&&z>=m.bridge[0]+.28&&z<=m.bridge[1]-.28
 if(!ground&&!bridge&&!(id==='bridge'&&Math.abs(x-2.1)<2.1&&Math.abs(z)<1.24))return null
 if(ground&&(!walkable(id,x,z)||scenicObstacle(id,x,z)))return null
 if(m.seats?.some(s=>Math.abs(x-s.anchor.x)<(id==='cuba'?1.31:.6)&&Math.abs(z-s.anchor.z)<(id==='clouds'||id==='paris'?1.3:.58)))return null
 for(const s of m.stops){
  if(s.r&&Math.hypot(x-s.x,z-s.z)<s.r+.18)return null
  if(['door','portal'].includes(s.kind)&&Math.hypot(x-s.x,z-s.z)<.56)return null
 }
 return SKY_LEVEL
}
