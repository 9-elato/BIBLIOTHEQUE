import {recordStorage} from './recordStorage.js'
export const PASSPORT_KEY='mll-place-passport-v1'
const validId=id=>typeof id==='string'&&/^[-a-z0-9:]+$/.test(id)&&!['constructor','prototype'].includes(id)
function validate(v){
 if(!v||Array.isArray(v)||typeof v!=='object'||Object.entries(v).some(([id,s])=>!validId(id)||!s||typeof s.at!=='string'||!Number.isFinite(Date.parse(s.at))||typeof s.character!=='string'))throw Error('수첩 기록을 읽지 못했습니다. 원본은 보존됩니다.')
 return v
}
export function readPassport(){
 const raw=recordStorage.getItem(PASSPORT_KEY);if(!raw)return {}
 return validate(JSON.parse(raw))
}
export function stampPassport(id,now=new Date()){
 if(!validId(id))return false
 try{
  const all=readPassport();if(Object.hasOwn(all,id))return false
  const character=recordStorage.getItem('mll-character')||'ghost'
  recordStorage.setItem(PASSPORT_KEY,JSON.stringify({...all,[id]:{at:now.toISOString(),character}}))
  window.dispatchEvent(new CustomEvent('passport-stamped',{detail:{id}}));return true
 }catch(e){globalThis.window?.dispatchEvent?.(new CustomEvent('passport-error',{detail:e.message}));return false}
}
export function mergePassport(a={},b={}){validate(a);validate(b);const out={...a};for(const [id,s] of Object.entries(b))if(!out[id]||Date.parse(s.at)<Date.parse(out[id].at)||(Date.parse(s.at)===Date.parse(out[id].at)&&s.character<out[id].character))out[id]=s;return out}
