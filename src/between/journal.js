import {recordStorage} from '../recordStorage.js'
import {localDateKey} from '../activityRecords.js'
import {WORLDS,BOTANY,byId,present,exitAt,TRAINS} from './plan.js'

export function previousDay(today=new Date()){
 const day=new Date(today)
 day.setDate(day.getDate()-1)
 return localDateKey(day)
}
export const KEY='mll-between-worlds-v1'
export const shelfEcho=books=>books.find(b=>b.status==='읽고 싶음')||books.find(b=>b.status!=='완독')||books[0]
export const categories=['일기','아이디어','메모','연구 기록','여행 기록','편지']
export const teas=[
 ['백장미 홍차','장미 잎 너머로 잘 익은 살구 향이 남는다.','#ecadab','briar'],
 ['제비꽃 블렌드','보랏빛 꽃 냄새에 레몬 껍질의 산뜻한 향이 섞인다.','#b5a5cf','violet'],
 ['캐모마일','풋사과와 꿀을 닮은 향이 부드럽게 번진다.','#f5d278','snowdrop'],
 ['민트 잎차','차가운 풀 내음이 따스한 김 사이로 올라온다.','#a2cdb5','hourflower']
]
export const china=[['아이보리 금테','#ffefd8'],['청자 잎무늬','#90bfb1'],['장밋빛 도자기','#db989b']]
export const finds={
 glass:['거울 속 신발장','신발이 한 켤레 더 있었다.'],
 folio:['표지 없는 책','펼쳐진 페이지에 내 서가의 책이 적혀 있다.'],
 spine:['두 번째 책등','뒤로 한 발 물러나니 제목이 지워졌다.'],
 scallop:['분홍 가리비','모래 위에 반쯤 묻혀 있던 조개껍데기. 부채처럼 펼쳐진 골마다 가는 진줏빛 선이 남았다.'],
 bottle:['유리병 속 편지','“아직 바다가 보이나요? 이곳에서는 해 질 무렵 당신의 집과 꼭 닮은 지붕이 보입니다. 맑은 저녁, 마루에 있는 망원경을 들여다보세요.”'],
 skim:['물수제비','선착장에서 던진 납작한 돌이 수면을 스치며 작은 원을 남겼다.'],
 sea:['바다 건너 저택','난간 너머로 이곳과 같은 지붕을 보았다.'],
 drawer:['느릅나무 열쇠','서랍 밑바닥의 편지에 익숙한 글씨가 남아 있다. “불을 쬐다가 작은 열쇠를 두고 왔어.”'],
 teaPrint:['그림에 핀 꽃','꽃 그림 뒤편에 유리 온실의 별무늬가 드러났다.'],
 arrow:['표지판 옆 오솔길','뒤돌아보니 길이 한 갈래 늘었다.'],
 shelter:['정거장 대합실','시곗바늘이 닿지 않는 시간에 차가 다닌다.'],
 lane:['담쟁이 골목','벽돌이 바깥을 향해 조금씩 밀려 나왔다.'],
 court:['정거장 정원','장미 너머로 작은 연못이 보인다.'],
 statue:['이끼 낀 새','새의 발 아래에 온실 잎맥과 같은 무늬가 새겨져 있다.'],
 pond:['물 아래의 방','수면에 2층 갤러리의 아치와 그림이 비쳤다.'],
 fog:['안개 속 역명판','기차를 기다리는 동안 역 이름이 바뀌었다.'],
 gaze:['진주 귀고리','초상화 속 시선이 계단까지 나를 따라왔다.'],
 stars:['숯 사이의 별','불길과 다른 박자로 빛이 깜박였다.'],
 handle:['중앙 홀의 손잡이','벽이 열리고 복도가 이어졌다.'],
 north:['북쪽 복도의 창','창문 안으로 들어섰다.'],
 crack:['책장의 틈','책장 하나만큼의 폭 뒤에 서가가 이어졌다.'],
 tiny:['벽난로 옆문','무릎 높이의 문을 지나왔다.'],
 rainDoor:['회랑 끝 유리문','빗소리 너머로 바닷바람이 불었다.'],
 oakDoor:['참나무 속의 문','나무 안에도 정원이 있었다.'],
 brick:['들뜬 벽돌','골목의 벽 뒤에서 편지 냄새가 났다.'],
 roseDoor:['장미 덩굴 아래 문','담 너머에도 장미가 피었다.'],
 summit:['구름 계단','언덕의 끝에서 바다가 시작됐다.'],
 ...BOTANY,
 ...Object.fromEntries(Object.entries(WORLDS).map(([id,p])=>[id,[p.name,p.article]]))
}
export const tokens={passage:'회랑의 꽃잎',unread:'첫 장의 꽃',forgotten:'기억의 책',yesterday:'어제의 꽃',afternoon:'햇볕의 책',letters:'접어 둔 편지'}
const clean=(v,n=120)=>typeof v==='string'?v.slice(0,n):''
const pick=(v,n)=>Number.isInteger(v)&&v>=0&&v<n?v:0
const list=rows=>Array.isArray(rows)?rows.filter(v=>typeof v?.id==='string'&&typeof v.date==='string'):[]
export function normalizeJournal(raw){
 const d=raw||{}
 const found=Object.fromEntries(Object.entries(d.found||{}).filter(([k,date])=>Object.hasOwn(finds,k)&&typeof date==='string'))
 const back=Object.fromEntries(Object.entries(d.back||{}).filter(([room,from])=>found[room]&&Object.hasOwn(WORLDS,room)&&(
  from==='shelter'&&found.shelter||from==='passage'&&found.passage&&room!=='passage'||Object.values(byId).some(p=>p.to===room&&p.back===from&&found[p.id])
 )))
 const notes=list(d.notes).map(n=>({id:n.id,date:n.date,kind:pick(n.kind,categories.length),text:clean(n.text,12000),book:clean(n.book),link:clean(n.link)}))
 const cups=list(d.cups).map(c=>({id:c.id,date:c.date,tea:pick(c.tea,teas.length),flower:pick(c.flower,4),cup:pick(c.cup,3),pot:pick(c.pot,3),scent:clean(c.scent)}))
 const returns=Object.fromEntries(Object.entries(d.returns||{}).filter(([k,v])=>Object.hasOwn(tokens,k)&&found[k]&&typeof v?.date==='string').map(([k,v])=>[k,{date:clean(v.date,10),book:clean(v.book)}]))
 return {found,back,notes,cups,returns,flower:pick(d.flower,4),cup:pick(d.cup,3),pot:pick(d.pot,3),tea:pick(d.tea,teas.length),vase:pick(d.vase,3),stand:pick(d.stand,3)}
}
let state=normalizeJournal()
const listeners=new Set()
export const journal=()=>state
export const subscribeJournal=fn=>{listeners.add(fn);return()=>listeners.delete(fn)}
function publish(next){state=next;listeners.forEach(fn=>fn())}
export function loadJournal(storage=recordStorage){
 try{publish(normalizeJournal(JSON.parse(storage.getItem(KEY))))}
 catch{publish({...normalizeJournal(),error:'저택 수첩을 열지 못했습니다.',locked:true})}
}
export function writeJournal(changes,storage=recordStorage){
 if(state.locked)return false
 const next=normalizeJournal({...state,...changes})
 try{storage.setItem(KEY,JSON.stringify(next))}
 catch{publish({...state,error:'저택 수첩을 저장하지 못했습니다. 남은 저장 공간을 확인해 주세요.'});return false}
 publish(next);return true
}
export const dated=()=>({id:globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random(),date:localDateKey()})
export function observe(...ids){
 const fresh=ids.filter(id=>Object.hasOwn(finds,id)&&!state.found[id])
 return !fresh.length||writeJournal({found:{...state.found,...Object.fromEntries(fresh.map(id=>[id,localDateKey()]))}})
}
// Discovery is tied to crossing a threshold. Merely seeing its handle never unlocks the map.
export function cross(id,world,jump,train){
 const p=byId[id]
 if(!present(p,world,state.found))return
 if(id.startsWith('leave-'))return jump(state.back[p.room]||'main')
 const station=id==='timetable',hall=id==='see-passage'
 if(station&&(!state.found.shelter||!TRAINS.some(([,key])=>key===train)))return
 const to=station?train:hall?exitAt(world.time):p.to
 if(!to)return
 const from=station?'shelter':hall?'passage':p.back
 const found={...state.found,[to]:state.found[to]||localDateKey()}
 if(p.to)found[id]=found[id]||localDateKey()
 const returns={...state.returns}
 if(state.found[to]&&tokens[to]&&!returns[to])returns[to]={date:localDateKey(),book:state.notes.find(n=>n.link===to&&n.book)?.book||''}
 if(writeJournal({found,returns,back:{...state.back,[to]:from}}))jump(to)
}
