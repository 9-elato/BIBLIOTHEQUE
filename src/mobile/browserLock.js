// For a standalone installation without Supabase. This gates local UI only.
// Cloud identity and recovery continue to use the manor_access RPC.
const key='library-browser-lock-v1'
const encode=b=>btoa(String.fromCharCode(...new Uint8Array(b)))
export function hasBrowserLock(){return !!localStorage.getItem(key)}
async function verifier(pin,salt){
 if(!/^\d{4}$/.test(pin))throw Error('숫자 4자리를 입력하세요.')
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits'])
 return encode(await crypto.subtle.deriveBits({name:'PBKDF2',iterations:600000,salt:Uint8Array.from(atob(salt),c=>c.charCodeAt(0)),hash:'SHA-256'},material,256))
}
export async function setBrowserLock(pin,previous){
 const before=localStorage.getItem(key)
 if(before)await unlockBrowser(previous)
 const salt=encode(crypto.getRandomValues(new Uint8Array(16)))
 const proof=await verifier(pin,salt)
 if(before!==localStorage.getItem(key))throw Error('잠금 설정이 바뀌었습니다. 다시 시도하세요.')
 localStorage.setItem(key,JSON.stringify({salt,proof}))
}
export async function unlockBrowser(pin){
 const row=JSON.parse(localStorage.getItem(key))
 if(!row||row.until>Date.now())throw Error('잠시 후 다시 시도해 주세요.')
 const proof=await verifier(pin,row.salt)
 if(JSON.parse(localStorage.getItem(key))?.salt!==row.salt)throw Error('잠금 설정을 다시 확인하세요.')
 if(row.proof!==proof){
  row.tries=(row.tries||0)+1
  if(row.tries>=5){row.until=Date.now()+60000;row.tries=0}
  localStorage.setItem(key,JSON.stringify(row))
  throw Error(row.until>Date.now()?'1분 뒤에 다시 시도해 주세요.':'비밀번호가 맞지 않습니다.')
 }
 localStorage.setItem(key,JSON.stringify({salt:row.salt,proof}))
}
