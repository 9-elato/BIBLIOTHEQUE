import {postLetter,readLetters} from './futureLetters.js'
export const WRITING_KEY='mll-writing-drafts-v1'
export const PENS=[{id:'fountain',label:'만년필',color:'#303c46'},{id:'brown',label:'갈색 잉크 펜',color:'#73513d'},{id:'pencil',label:'연필',color:'#66645e'}]
export const HERB_CARDS=[{id:'mint',label:'민트',note:'서늘하고 산뜻한 풀 향을 떠올리는 카드.',color:'#a0ad67'},{id:'rosemary',label:'로즈마리',note:'가늘고 단단한 잎과 나무 같은 향을 살펴보세요.',color:'#aaa276'},{id:'lemon',label:'레몬밤',note:'밝은 감귤을 연상시키는 잎 향 카드.',color:'#b6af6b'}]
export const quietMotion={kind:null,stage:'idle',pen:'fountain',started:0,color:'#a0ad67',listen:false,fold:0}
export function readWriting(storage){const raw=storage.getItem(WRITING_KEY);if(!raw)return {};const v=JSON.parse(raw);if(!v||typeof v!=='object'||Array.isArray(v)||Object.entries(v).some(([id,d])=>!d||d.id!==id||typeof d.text!=='string'||d.text.length>240||!['draft','copied','folded','sealed','posted'].includes(d.stage)))throw Error('필사 기록을 읽지 못했습니다. 원본을 유지합니다.');return v}
export function saveWriting(storage,draft){const all=readWriting(storage);storage.setItem(WRITING_KEY,JSON.stringify({...all,[draft.id]:draft}));return draft}
export function writingStep(draft,action){
 if(action==='copy'&&draft.text.trim()&&draft.text.length<=240)return {...draft,stage:'copied'}
 if(action==='fold'&&draft.stage==='copied')return {...draft,stage:'folded'}
 if(action==='seal'&&draft.stage==='folded')return {...draft,stage:'sealed'}
 if(action==='unfold'&&['folded','sealed'].includes(draft.stage))return {...draft,stage:'copied'}
 return draft
}
export function deliverWriting(storage,draft,now=new Date()){
 if(draft.stage!=='sealed')throw Error('필사 알코브에서 편지를 접고 봉인해주세요.')
 const id='copy-'+draft.id,existing=readLetters(storage).find(l=>l.id===id)
 const letter=existing||postLetter(storage,{title:'필사 알코브에서 보낸 편지',body:draft.text},now,id)
 saveWriting(storage,{...draft,stage:'posted',openOn:letter.openOn});return letter
}
export function teaStep(state,action){
 const order={warm:['card','warm'],leaves:['warm','leaves'],water:['leaves','ready'],sip:['ready','sipping'],finish:['sipping','ready']}
 const step=order[action];return step&&state.stage===step[0]?{...state,stage:step[1]}:state
}
export function rainMix(p,weather,listening=false){
 if(weather!=='rain')return {roof:0,leaves:0,soil:0}
 const near=Math.max(0,1-Math.hypot(p.x-22.6,p.z+15.9)/9),gain=near*near*(listening?1:.45)
 return {roof:.055*gain,leaves:.035*gain,soil:.045*gain}
}
