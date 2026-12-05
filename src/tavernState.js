import {TAVERN_SEQUENCE,TAVERN_INNER,TAVERN_OUTER,tavernLocal,tavernDoorBlocks} from './tavernLayout.js'
export const tavernMotion={door:0,doorOpen:false,gate:0,phase:'closed'}
let snapshot={phase:'closed',pressed:[],nearWall:false,sound:true,message:'가마솥이 달을 만나 불을 밝히면, 별이 길을 엽니다.'}
const listeners=new Set()
export const subscribeTavern=fn=>{listeners.add(fn);return()=>listeners.delete(fn)}
export const tavernSnapshot=()=>snapshot
const publish=next=>{snapshot={...snapshot,...next};listeners.forEach(fn=>fn())}
export function pressTavernBrick(id){
 if(tavernMotion.phase!=='closed')return false
 const expected=TAVERN_SEQUENCE[snapshot.pressed.length]
 if(id!==expected){publish({pressed:id===TAVERN_SEQUENCE[0]?[id]:[],message:'작은 돌 소리만 남았습니다. 가마솥부터 다시 살펴보세요.'});return false}
 const pressed=[...snapshot.pressed,id]
 if(pressed.length===TAVERN_SEQUENCE.length){tavernMotion.phase='opening';publish({pressed,phase:'opening',message:'벽돌이 움직이고 있습니다. 한 걸음 물러서서 기다려 주세요.'});return true}
 publish({pressed,message:'벽 안에서 낮은 소리가 들립니다. 다음 흔적을 찾아보세요.'});return false
}
export function openTavernDoor(){tavernMotion.doorOpen=true}
export function toggleTavernSound(){publish({sound:!snapshot.sound})}
export function advanceTavern(dt,player){
 const step=Math.max(0,Math.min(.1,dt))
 if(player){const nearWall=Math.abs(player.level)<.15&&[TAVERN_INNER,TAVERN_OUTER].some(room=>{const [x,z]=tavernLocal(room,player.x,player.z);return Math.abs(x)<2.4&&Math.abs(z+room.d/2)<3.5});if(nearWall!==snapshot.nearWall)publish({nearWall})}
 if(tavernMotion.doorOpen){const next=Math.min(1,tavernMotion.door+step/1.2),local=player&&Math.abs(player.level)<.15&&tavernLocal(TAVERN_OUTER,player.x,player.z);if(!local||!tavernDoorBlocks(...local,next))tavernMotion.door=next}
 if(tavernMotion.phase==='opening'){
  tavernMotion.gate=Math.min(1,tavernMotion.gate+step/12)
  if(tavernMotion.gate>=1){tavernMotion.phase='open';publish({phase:'open',message:'벽돌 사이로 작은 골목이 열렸습니다.'})}
 }
}
export function resetTavern(){Object.assign(tavernMotion,{door:0,doorOpen:false,gate:0,phase:'closed'});publish({phase:'closed',pressed:[],message:'가마솥이 달을 만나 불을 밝히면, 별이 길을 엽니다.'})}
export function tavernActionAt(s){
 if(Math.abs(s.level)>.15)return null
 for(const room of [TAVERN_INNER,TAVERN_OUTER]){
  const [x,z]=tavernLocal(room,s.x,s.z)
  if(Math.abs(x)<2.4&&Math.abs(z+room.d/2)<3.5)return {type:'alleyShop',shopId:'leaky-cauldron',label:tavernMotion.phase==='open'?'열린 벽돌 아치 살펴보기':tavernMotion.phase==='opening'?'벽돌이 자리를 옮기고 있어요':`벽돌벽의 네 흔적 살펴보기${snapshot.pressed.length?' · '+snapshot.pressed.length+'/4':''}`}
 }
 const [x,z]=tavernLocal(TAVERN_OUTER,s.x,s.z)
 if(!tavernMotion.doorOpen&&Math.abs(x)<2.4&&Math.abs(z-5)<2.6)return {type:'tavernDoor',label:'리키 콜드런의 호두나무 문 열기'}
 return null
}
