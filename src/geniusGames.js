import {shuffled} from './miniGames.js'
export const GYUL_DECK=Array.from({length:27},(_,id)=>({id,shape:Math.floor(id/9),color:Math.floor(id/3)%3,background:id%3}))
export function isHap(cards){return cards.length===3&&new Set(cards.map(c=>c.id)).size===3&&['shape','color','background'].every(key=>[1,3].includes(new Set(cards.map(c=>c[key])).size))}
export const hapKey=ids=>[...ids].sort((a,b)=>a-b).join('-')
export function allHaps(cards){const result=[];for(let a=0;a<cards.length-2;a++)for(let b=a+1;b<cards.length-1;b++)for(let c=b+1;c<cards.length;c++)if(isHap([cards[a],cards[b],cards[c]]))result.push(hapKey([cards[a].id,cards[b].id,cards[c].id]));return result}
export function gyulRound(random=Math.random){return {cards:shuffled(GYUL_DECK,random).slice(0,9),found:[],score:0,done:false,message:''}}
export function submitHap(state,ids){if(state.done)return state;const cards=ids.map(id=>state.cards.find(c=>c.id===id));if(cards.some(c=>!c))return state;const key=hapKey(ids),valid=isHap(cards)&&!state.found.includes(key);return {...state,found:valid?[...state.found,key]:state.found,score:state.score+(valid?1:-1),message:valid?'합 정답 · +1점':state.found.includes(key)?'이미 찾은 합 · −1점':'합이 아닙니다 · −1점'}}
export function declareGyul(state){if(state.done)return state;const complete=allHaps(state.cards).every(k=>state.found.includes(k));return {...state,score:state.score+(complete?3:-1),done:complete,message:complete?'결 정답 · +3점':'아직 찾지 않은 합이 있습니다 · −1점'}}
export const duelDeck=random=>shuffled(Array.from({length:9},(_,i)=>i),random)
export function duelStep(state,tile){if(state.round>=9||!state.hand.includes(tile))return state;const other=state.order[state.round];return {...state,hand:state.hand.filter(n=>n!==tile),round:state.round+1,wins:state.wins+(tile>other?1:0),losses:state.losses+(tile<other?1:0),history:[...state.history,{tile,other,result:tile>other?'승':tile<other?'패':'무'}]}}
