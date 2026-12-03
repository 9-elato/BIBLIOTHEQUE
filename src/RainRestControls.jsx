import React from 'react'
export default function RainRestControls({status}){
 if(!status.includes('회랑 벽감 벤치')||/앉는 중|일어나는 중|대기 중|나오는 중/.test(status))return null
 return <button onClick={()=>window.dispatchEvent(new CustomEvent('quiet-open',{detail:'quiet-rain'}))}>처마 아래 차 · 빗소리</button>
}
