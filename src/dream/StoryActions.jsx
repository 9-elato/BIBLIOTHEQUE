import React,{useState} from 'react'
import {collect} from './discoveries.js'

const actions={
 tuber:['재배 일지 · 34일째','흙을 들추니 조그만 감자가 일곱 알. 첫 수확까지 남은 물을 세어 본다.','다음 장','46일째. 가장 작은 감자 두 알은 다음 농사를 위해 남겨 두었다.'],
 relay:['통신 대기 중','지구를 향한 안테나가 천천히 회전한다.','생존 신호 보내기','송신 완료. 거주 기지의 기압과 감자밭 사진을 함께 보냈다.'],
 hub:['중앙 광장','서쪽 녹색 회랑은 수경 농장, 동쪽 은색 회랑은 지구 관측실로 이어집니다. 남쪽의 원형 기압문에서 바깥으로 돌아갈 수 있습니다.'],
 hydro:['순환수 온도 21 °C','빛을 향해 뿌리가 드리워져 있다.','뿌리 관찰하기','뿌리 끝에 매달린 물방울이 느리게 커진다. 이곳의 물은 한 방울도 버려지지 않는다.'],
 earth:['지구 관측실','검은 하늘 한편에 흰 구름이 얇은 붓질처럼 겹쳐 있다.','초점 맞추기','구름이 갈라지자 태평양의 푸른 가장자리가 또렷해진다.'],
 lantern:['나뭇가지 아래','눈 위에 토끼 두 마리의 발자국이 남아 있다.','발자국을 따라 그리기','눈 위의 발자국을 발견 기록에 옮겼다.','track'],
 hut:['어부가 남긴 항해 일지','새벽 물때. 물빛이 짙어지면 바람이 멎는다.','일지 넘기기','등 뒤로 마을이 사라진 뒤에야, 한 마리의 날치가 어제와 같은 자리를 알려 주었다.'],
 net:['바닷바람에 마른 그물','그물코 하나에 낡은 부표가 달랑거린다.','매듭 고쳐 묶기','새 매듭에 부표를 단단히 고정했다. 발견 기록에 부표 모양을 그렸다.','cork'],
 debate:['카페 구석자리','“학교에 갈 수 없는 아이들에게 무엇부터 해 줄 수 있을까?”','옆 사람의 이야기 듣기','“인쇄소에서 남는 종이를 얻을 수 있어. 우리가 읽은 책부터 한 장씩 나눠 보자.”'],
 paper:['저녁 신문','빵값이 오른 날, 인쇄소의 조판공들이 무료 독서회를 열기로 했다.','뒷면 읽기','여백에 골목의 작은 지도가 그려져 있다. 카페 맞은편 북쪽으로, 아치 밑을 지나면 헌책방.'],
 press:['활판 위의 납 활자','조판대 위의 거꾸로 선 글자에 잉크를 묻힌다.','지렛대 당겨 인쇄하기','“한 사람이 소리 내어 읽으면 이 골목 전체가 도서관이 된다.” 인쇄물을 발견 기록에 넣었다.','impression'],
 poster:['비에 젖은 선언문','“거리의 등불은 누구에게나 같은 빛을 나누어야 한다.”','접힌 부분 펼치기','이름을 적는 자리에 여러 사람의 다른 필체로 ‘이웃’이라고 쓰여 있다.'],
 bells:['돌계단 위의 종줄','종탑에서 내려온 밧줄이 바람에 흔들린다.','종 울리기','지붕 사이를 건너 저편 골목까지 종소리가 번져 간다.']
}
const pages=['그저께 그 사내가 찾아왔다. 닳은 외투의 안감에는 빵 한 조각이 들어 있었다.','서점 주인은 그에게 난로 옆 자리를 내주었다. 두 사람은 빵을 나누고 차례로 한 쪽씩 읽었다.','그날부터 이 골목의 첫 등불은 헌책방에서 켜졌다. 마지막 등불 역시 그곳에서 꺼졌다.']
const chime=tones=>window.dispatchEvent(new CustomEvent('library-chime',{detail:tones}))
export const hasStory=id=>['skiff','rover','echo','volume'].includes(id)||Object.hasOwn(actions,id)
function Listener(){
 const [notes,play]=useState([])
 const greet=notes.join()==='0,1,0'
 function send(pitch){
  const melody=notes.length===3?[pitch]:[...notes,pitch]
  play(melody)
  if(melody.join()==='0,1,0'){
   collect('harmony');chime([294,587,440,294])
  }else chime([pitch?587:294])
 }
 return <>
  <p>로키가 앞팔을 들고 낮게, 높게, 다시 낮게 인사를 건넵니다. 같은 순서로 답해 보세요.</p>
  <button onClick={()=>{play([]);chime([294,587,294])}}>로키의 인사 듣기</button>
  <div className="dream-tags">{['낮은음','높은음'].map((s,i)=><button key={s} onClick={()=>send(i)}>{s}</button>)}</div>
  <p role="status">{notes.map(n=>n?'높음':'낮음').join(' · ')} {greet?'로키가 화음으로 답했습니다. 인사를 발견 기록에 남겼습니다.':notes.length===3?'로키의 인사를 다시 듣고 답해 보세요.':''}</p>
 </>
}
export default function StoryActions({id,ride}){
 const [page,turn]=useState(-1)
 if(id==='rover'||id==='skiff')return <><p>방향키나 화면의 조작 버튼으로 속도와 방향을 조절하세요. 탐험을 마치면 출발지로 돌아옵니다.</p>
  <button className="dream-gold" onClick={()=>ride(id)}>{id==='rover'?'탐사차 운전하기':'나무 어선 타기'}</button></>
 if(id==='echo')return <Listener/>
 if(id==='volume')return <>{page<0?<button onClick={()=>turn(0)}>『골목의 등불』 펼치기</button>:<>
  <small>골목의 등불　{page+1} / {pages.length}</small><p>{pages[page]}</p>
  <button onClick={()=>turn(page-1)}>{page?'앞장':'책 덮기'}</button>
  {page<pages.length-1&&<button onClick={()=>turn(page+1)}>다음 장</button>}</>}</>
 const [name,line,label,after,token]=actions[id]
 return <><small>{name}</small><p aria-live="polite">{page<0?line:after}</p>
 {label&&<button onClick={()=>{
  turn(0)
  if(token)collect(token)
  if(id==='bells')chime([147,220,294,147])
  if(id==='relay')chime([440,660])
 }}>{label}</button>}</>
}
