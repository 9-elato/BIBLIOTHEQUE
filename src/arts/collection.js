import {exhibits,retiredExhibits} from '../conservatory/catalog.js'
import {recordStorage} from '../recordStorage.js'
import {localDateKey} from '../activityRecords.js'
import {HERBS,TROPICALS,FLOWERS} from '../greenhouseLayout.js'
import {SLOTS} from './plan.js'
export const KEY='mll-house-of-arts-v1'
const specimens=[
 ['rosemary','로즈마리','솔잎을 닮은 가느다란 잎의 뒷면이 희다.'],['lavender','라벤더','보랏빛 꽃이 줄기를 따라 층층이 핀다.'],
 ['thyme','타임','낮게 퍼지는 줄기를 따라 작은 잎이 쌍으로 난다.'],['mint','민트','톱니 가장자리를 가진 잎을 비비면 시원한 향이 난다.'],['basil','바질','연둣빛 새잎이 둥글게 말린 채 돋는다.'],
 ['rose','정원 장미','돌돌 말린 꽃잎이 겹쳐 피는 장미.'],['hydrangea','수국','작은 꽃들이 구름 한 덩이처럼 모인다.'],['fuchsia','푸크시아','발레리나의 치마처럼 늘어진 꽃받침.'],
 ['begonia','베고니아','좌우의 넓이가 다른 잎.'],['geranium','제라늄','꽃자루 끝에 둥그렇게 꽃이 맺힌다.'],['daisy','데이지','흰 꽃잎 사이로 노란 꽃들이 빼곡하다.'],
 ['palm','야자수','천창을 향해 길게 뻗은 깃 모양 잎.'],['banana','바나나','중앙의 굵은 잎맥에서 양옆으로 결이 뻗는다.'],['alocasia','알로카시아','화살촉 같은 잎에 옅은 맥이 선명하다.'],
 ['monstera','몬스테라','자라면서 넓은 잎 안쪽에 창이 열린다.'],['philodendron','필로덴드론','아직 펴지지 않은 잎은 편지처럼 말려 있다.'],['fern','고사리','돌돌 말린 새순이 조금씩 풀린다.'],
 ['star','별맥초','은빛 잎맥을 따라 별이 핀다. 북쪽 유리벽에도 똑같은 별이 보인다.', '봄 또는 밤'],
 ['tide','유리 물결풀','한낮에만 잎이 물결처럼 투명해진다.', '여름 한낮'],
 ['ember','호박 등불꽃','석양에 잠긴 씨앗이 작게 빛난다.', '가을 저녁'],
 ['rime','서리 양치','얼음 결정 같은 은빛 잔잎이 돋는다.', '겨울 아침'],
]
export const PLANTS=Object.fromEntries(specimens.map(([id,name,text,when])=>[id,{id,name,text,when}]))
export function rarePlant(season,time){
 if(time==='night'||season==='spring')return 'star'
 if(season==='summer'&&time==='noon')return 'tide'
 if(season==='autumn'&&time==='evening')return 'ember'
 if(season==='winter'&&time==='morning')return 'rime'
 return null
}
export const POTS={herb:HERBS,flower:FLOWERS.map(([x,z,type])=>({x,z,type})),tropical:TROPICALS}
export const plantId=(k,i)=>'plant-'+k+'-'+i
export const plantStops=Object.entries(POTS).flatMap(([k,list])=>list.map(({x,z},i)=>({id:plantId(k,i),k,i,x,z,level:7.2})))
export function plantType(k,i,state,season,time){
 if(k==='flower'&&i===0&&rarePlant(season,time))return rarePlant(season,time)
 return POTS[k][state.order[k][i]].type
}
export const WORKS={
 rehearsal:['연습이 끝나기 전','로제','발레실의 대각선과 비어 있는 마루를 길게 남겼다. 짧게 끊긴 색면에 오후의 빛이 머문다.','ballet'],
 ribbon:['파란 리본을 맨 무용수','로제','화면 끝에서 잘린 치맛단과 창가의 푸른 빛. 무대 뒤의 짧은 동작을 포착한 인상주의 연작.','ballet'],
 meridian:['접히는 자오선','노을','가라앉은 해가 두 번째 그림자를 만든다. 북쪽 온실 끝 유리에 그 해의 윤곽이 남아 있다.','dream'],
 dusk:['달이 묶인 정원','노을','하늘을 붙들어 둔 가느다란 실과 기울어진 지평선. 꿈의 논리로 중력을 뒤집었다.','dream'],
 portrait:['진주와 독서가','이든','어두운 배경에 얼굴과 책만 떠오른다. 살롱 초상화의 시선을 책장으로 옮겼다.','portrait'],
 basin:['연못의 저녁','이든','하늘과 물의 경계가 작은 붓자국 사이로 흩어진다.','land'],
 willow:['회랑에서 본 버드나무','이든','먼 숲을 회청색으로 물들여 공기의 깊이를 그린 전원 풍경.','land'],
 herbarium:['잎의 뒷면','소담','식물 세밀화의 관찰법으로 잎맥의 방향과 줄기의 분기를 따라갔다.','leaf'],
 nocturne:['세 번째 수평선','노을','멀어질수록 커지는 아치가 공간의 깊이를 속인다.','dream'],
 shell:['한낮의 발끝','로제','마루의 반사광에 녹아드는 발끝과 그림자를 겹쳤다.','ballet'],
}
export const DRINKS=[
 {name:'헤이즐넛 플랫화이트',kind:'커피',color:'#ba8056',vessel:'mug',temperature:'hot',mood:'짙은 나무 향과 낮은 현악',garnish:'시나몬'},
 {name:'살구빛 다르질링',kind:'홍차',color:'#d78337',vessel:'cup',temperature:'hot',mood:'맑은 호박빛과 피아노',garnish:'살구'},
 {name:'정원 레몬버베나',kind:'허브차',color:'#97af6a',vessel:'glass',temperature:'iced',mood:'산뜻한 녹색과 목관',garnish:'민트'},
 {name:'자정의 블루베리 피즈',kind:'무알코올 칵테일',color:'#8964ac',vessel:'glass',temperature:'iced',zeroProof:true,mood:'보라색 잔광과 오르골',garnish:'블루베리'},
]
export function recommend(book){
 const text=[book?.title,book?.category,book?.genre,...(Array.isArray(book?.tags)?book.tags:[])].join(' ')
 return /밤|별|꿈|판타지|추리|우주|비밀/.test(text)?3:/숲|바다|식물|정원|산책|과학|자연/.test(text)?2:/시|예술|사랑|에세이|봄|여행/.test(text)?1:0
}
export const PIECES={waltz:'장미의 계단 · 왈츠',minuet:'라일락 미뉴에트',silence:'고요한 홀'}
export const CLOTHES={rose:'로즈 케이프',sage:'세이지 볼레로',blue:'새벽빛 망토',none:'평소 옷'}
export const JEWELS={pearl:'진주 목걸이',bow:'벨벳 리본',none:'장식 없음'}
export const EXERCISES={dance:'왈츠',barre:'발레',yoga:'요가',pilates:'필라테스',weights:'웨이트',stretch:'스트레칭',climb:'클라이밍'}
const choice=(v,choices,def)=>Object.hasOwn(choices,v)?v:def
const index=(v,max,fallback=0)=>Number.isInteger(v)&&v>=0&&v<max?v:fallback
const text=(v,n=100)=>typeof v==='string'?v.slice(0,n):''
const dict=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
const framePosition=x=>Number.isFinite(x)&&x>=0&&x<=2?x:1
export function normalizeArts(raw){
 const d=dict(raw),order={},frames={},custom={}
 for(const [k,items] of Object.entries(POTS)){
  const list=d.order?.[k]
  order[k]=Array.isArray(list)&&list.length===items.length&&new Set(list).size===items.length&&list.every(i=>Number.isInteger(i)&&items[i])?list:items.map((_,i)=>i)
 }
 for(let i=0;i<SLOTS.length;i++){
  const item=d.custom?.[i]
  if(typeof item?.src==='string'&&/^data:image\/(jpeg|webp|png);base64,/.test(item.src)&&item.src.length<600000)custom[i]={src:item.src,title:text(item.title)||'나의 그림',artist:text(item.artist)||'개인 소장',id:'custom-'+i}
  const f=dict(d.frames?.[i])
  frames[i]={work:choice(f.work,WORKS,null),custom:index(f.custom,SLOTS.length,null),style:index(f.style,3),height:framePosition(f.height),offset:framePosition(f.offset)}
 }
 for(const frame of Object.values(frames))if(!custom[frame.custom])frame.custom=null
 const plants=Object.fromEntries(Object.entries(dict(d.plants)).filter(([key,date])=>Object.hasOwn(PLANTS,key)&&typeof date==='string'))
 const records=rows=>Array.isArray(rows)?rows.filter(v=>typeof v?.id==='string'&&typeof v.date==='string').map(v=>({id:v.id,date:v.date,title:text(v.title,220),detail:text(v.detail,220),...(Array.isArray(v.steps)?{steps:v.steps.slice(0,64).map(s=>text(s,80))}:{})})):[]
 const fieldBook=Object.fromEntries(Object.entries(dict(d.fieldBook)).filter(([id,date])=>(Object.hasOwn(exhibits,id)||Object.hasOwn(retiredExhibits,id))&&typeof date==='string'))
 const fieldNotes=Object.fromEntries(Object.keys(fieldBook).map(id=>[id,text(d.fieldNotes?.[id],1200)]))
 return {observations:dict(d.observations),fieldBook,fieldNotes,vault:d.vault===true,medusaVisits:Math.max(0,Math.floor(Number(d.medusaVisits)||0)),musicBox:d.musicBox===true,order,frames,custom,plants,saved:dict(d.saved),pairings:records(d.pairings),sessions:records(d.sessions),salon:records(d.salon),
  choice:d.choice&&typeof d.choice.title==='string'?{title:text(d.choice.title,220),book:text(d.choice.book),drink:index(d.choice.drink,4)}:null,
  music:choice(d.music,PIECES,'waltz'),outfit:choice(d.outfit,CLOTHES,'none'),jewel:choice(d.jewel,JEWELS,'none'),
  table:index(d.table,3),vase:index(d.vase,3),clock:index(d.clock,3),muted:d.muted===true,
  objects:Array.from({length:6},(_,i)=>index(d.objects?.[i],5,[1,2,0,3,0,1][i])),
  visited:d.visited===true,inside:d.inside===true,unlocked:d.unlocked===true}
}
let state=normalizeArts(),listeners=new Set()
export const artsSnapshot=()=>state
export const subscribeArts=fn=>{listeners.add(fn);return()=>listeners.delete(fn)}
function publish(next){state=next;listeners.forEach(fn=>fn())}
export function loadArts(storage=recordStorage){
 try{publish(normalizeArts(JSON.parse(storage.getItem(KEY))))}catch{publish({...normalizeArts(),error:'저장된 취향 기록을 열지 못했습니다.'})}
}
export function saveArts(patch,storage=recordStorage){
 const next=normalizeArts({...state,...patch})
 try{storage.setItem(KEY,JSON.stringify(next))}catch{publish({...state,error:'저장하지 못했습니다. 사진 크기나 남은 저장 공간을 확인해 주세요.'});return false}
 publish(next);return true
}
export function appendRecord(key,title,detail,patch={},steps){
 const item={id:globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random(),date:localDateKey(),title,detail,...(steps?{steps}:{})}
 return saveArts({...patch,[key]:[item,...state[key]]})
}
export function discover(type){
 if(!Object.hasOwn(PLANTS,type)||state.plants[type])return
 saveArts({plants:{...state.plants,[type]:localDateKey()},unlocked:state.unlocked||type==='star'})
}
export function recordExhibit(id){
 if(exhibits[id]&&!state.fieldBook[id])return saveArts({fieldBook:{...state.fieldBook,[id]:localDateKey()}})
}
export function movePot(k,from,to){
 const list=[...state.order[k]]
 ;[list[from],list[to]]=[list[to],list[from]]
 return saveArts({order:{...state.order,[k]:list}})
}
export function artworkById(id,d=state){
 const upload=Object.values(d.custom).find(work=>work.id===id)
 if(upload)return {...upload,text:'개인 소장 작품',kind:'custom'}
 if(!Object.hasOwn(WORKS,id))return null
 const [title,artist,text,kind]=WORKS[id]
 return {id,title,artist,text,kind}
}
export function hanging(i,d=state,date=new Date()){
 const frame=d.frames[i],upload=d.custom[frame.custom]
 const monthly=date.getMonth()%2===1
 const id=frame.work||(monthly&&i===0?'ribbon':monthly&&i===1?'dusk':SLOTS[i][0])
 return artworkById(upload?.id||id,d)
}
export function editFrame(i,patch){
 return saveArts({frames:{...state.frames,[i]:{...state.frames[i],...patch}}})
}
