import {GARDEN_BENCHES} from './gardenLayout.js'
const fract=n=>n-Math.floor(n)
export function seasonalParticle(i,time,season,weather='sunny'){
 const phase=fract(time/(season==='spring'?18:12)+i*.6180339),wind=weather==='rain'?1.6:1
 const side=i%2?1:-1,anchor=GARDEN_BENCHES[i%GARDEN_BENCHES.length]
 return {x:(i%3?side*(2.2+fract(i*.414)*7):anchor[0])+Math.sin(time*.4+i)*.7*wind,y:.1+(1-phase)*5.2,z:14+fract(i*.381)*18+Math.cos(time*.23+i)*.8,rotation:[phase*3.1+i,time*(season==='autumn'?1.2:.32)+i,Math.sin(time*.5+i)*.8]}
}
export function seasonalGroundScatter(i){
 const bench=GARDEN_BENCHES[i%GARDEN_BENCHES.length],edge=i%3!==0
 return [edge?(i%2?1:-1)*(1.95+fract(i*.713)*.58):bench[0]+(fract(i*.619)-.5)*3.2,.022,edge?13+fract(i*.414)*19:bench[1]+(fract(i*.381)-.5)*1.7]
}
export const PUDDLES=[[-1.05,.018,17,.62,.28],[1.2,.018,23,.74,.32],[-.5,.018,28,.55,.24],[-5.2,.021,20,.65,.26]]
export const SEASONAL_ROOM_MOTIFS={
 lounge:['창가 꽃병','잎 그림자와 시원한 차','마른 잎·열매와 니트 담요','성에와 김 나는 잔·두꺼운 담요'],
 cafe:['작은 새싹 화분','여름방학 독서와 레몬 물','미니 호박과 단풍 가지','미니 트리와 따뜻한 머그잔'],
 reading:['꽃 가지와 봄 독서','시원한 유리잔','호박과 황금빛 독서등','상록수 가지와 크리스마스 장식'],
 greenhouse:['새싹과 작은 꽃','수국과 지붕의 빗방울','가을 열매','포인세티아와 지붕 위 눈'],
 study:['꽃병과 새싹','부채와 유리잔','차와 마른 잎','촛불·두꺼운 담요와 미니 트리'],
}
