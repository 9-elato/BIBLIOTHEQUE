import React,{useState} from 'react'
import {collect} from './discoveries.js'

const skies={
 castle:['서쪽 하늘','두 번 짧게, 한 번 길게. 별 아래 구름 사이에 무언가 있다.'],
 moon:['아르테미스 · 달','분화구 너머로 이어진 돔들이 은빛으로 빛난다.'],
 dragon:['용자리','북극성을 감싸며 긴 꼬리가 이어진다. 마지막 별의 빛깔은 수호자의 비늘과 같다.'],
 mars:['마션 · 화성','붉은 사막 한가운데 태양 전지판이 줄지어 서 있다.'],
 erid:['프로젝트 헤일메리 · 에리드','로키의 고향. 두꺼운 대기 아래 숨은 세계를 소리로 그려 본다.'],
 galaxy:['은하수','빛이 흰 강처럼 모이는 자리에는 지도가 기록하지 못한 작은 별이 가득하다.']
}
function Castle(){
 return <g className="dream-float">
 <path d="M-41 17L-35 32L-19 38L-8 53L3 45L10 48L24 31L39 26L42 16Z" fill="#566088"/>
 <path d="M-41 17Q-19 11 4 14T42 16Q5 28-41 17" fill="#abbca6"/>
 <rect x="-27" y="-4" width="54" height="21" fill="#dcc398"/>
 {[-27,-14,0,14,27].map((x,i)=>{const h=[26,37,54,33,29][i]
 return <g key={i} transform={'translate('+x+' '+(17-h)+')'}>
 <rect width="12" height={h} x="-6" fill={i%2?'#b59b88':'#ffe5bf'}/>
 <path d="M-8 1L0 -16L8 1Z" fill="#7072a4" stroke="#ffd48a" strokeWidth=".8"/>
 <path d="M0 -16V-23L9 -20L0 -18" fill="#d49064" stroke="#ffd88c" strokeWidth=".6"/>
 <rect width="4" height="8" x="-2" y="5" rx="2" fill="#fff48e"/>
 </g>})}
 <path d="M-6 18V10A6 6 0 0 1 6 10V18" fill="#514671"/>
 <path d="M0 -13L2 -7L8 -5L2 -3L0 3L-2 -3L-8 -5L-2 -7Z" fill="#fff8c5"/>
 </g>
}
function SkyObject({id}){
 if(id==='castle')return <Castle/>
 if(id==='dragon')return <g><path d="M-49 34L-38 -7L-12 -21L23 -11L44 17L26 35L-3 26L6 9L19 19L-3 26" stroke="#e3cd9b" strokeWidth=".76" fill="none"/>
 {[[-49,34],[-38,-7],[-12,-21],[23,-11],[44,17],[26,35],[-3,26],[6,9],[19,19]].map(([x,y])=><circle key={y} cx={x} cy={y} r="2.1" fill="#fffddd"/>)}</g>
 if(id==='galaxy')return <g transform="rotate(-37) scale(1 .45)">{Array.from({length:360},(_,i)=>{
 const a=i*.083,r=i*.213
 return <circle key={i} cx={r*Math.sin(a)} cy={r*Math.cos(a)} r={1.7-i*.0034} fill={i%2?'#e4d0ff':'#ffe1a8'}/>
 })}</g>
 if(id==='moon')return <g><circle r="41" fill="url(#dream-moon)"/>{[[-17,-13,9],[-26,14,6],[11,20,10],[3,4,4],[13,-25,5],[-18,-1,2],[23,-6,9]].map(([x,y,r])=><circle key={x} cx={x} cy={y} r={r} fill="#908895" opacity=".4" stroke="#f6efd7" strokeWidth="1.4"/>)}</g>
 if(id==='mars')return <g transform="rotate(-21)">
 <circle r="39" fill="#cd6f46"/><path fill="#944635" d="M-36 0Q-28-25-5-11T37-3Q26 8 7 5T-36 0M-8 21q6-16 26-7T-8 21"/>
 <path d="M-19-34Q0-27 19-34Q0-45-19-34" fill="#f5d9c1"/></g>
 return <g><circle r="40" fill="#4f464b"/>{[10,19,28,37].map(r=><circle key={r} r={r} stroke="#f3c781" strokeDasharray="12 3" fill="none"/>)}<path d="M-49 1h26l6-13 9 27 7-44 9 58 6-26h34" stroke="#ffedcd" fill="none"/></g>
}
export default function Observation({state,id,orb=false}){
 const castle=orb||id==='roofScope'&&(state.found.includes('star')||state.orb||state.found.includes('castle'))
 const [target,aim]=useState(castle?'castle':'moon'),[zoom,focus]=useState(orb?2:1)
 const inFocus=target==='castle'&&zoom>=1.6,known=state.found.includes('castle')
 return <>
 <svg className="dream-lens" viewBox="-120 -120 240 240" role="img" aria-label={target==='castle'&&inFocus?'구름 위의 작은 성':skies[target][0]}>
 <defs>
 <radialGradient id="dream-moon" cx=".29" cy=".27"><stop stopColor="#fff9db"/><stop offset="1" stopColor="#9e9cac"/></radialGradient>
 <linearGradient id="dream-night" x2=".32" y2="1"><stop stopColor="#080d22"/><stop offset=".62" stopColor="#2c3f78"/><stop offset="1" stopColor="#84628b"/></linearGradient>
 </defs>
 <rect x="-120" y="-120" width="240" height="240" fill="url(#dream-night)"/>
 {Array.from({length:136},(_,i)=><circle key={i} cx={Math.sin(97*i)*119} cy={Math.cos(53*i)*120} r={i%8===0?1.06:.43} fill={i%3?'white':'#ffdcaa'}/>)}
 <g style={{transform:'scale('+zoom*.66+')',transition:'transform .6s'}}><SkyObject id={target}/></g>
 {target==='castle'&&[0,1,2,3,4,5,6,7,8].map(i=><ellipse key={i} cx={-120+i*30} cy={(inFocus?97:46)+Math.sin(i*4)*13} rx="53" ry="33" fill="#ced4fc" opacity=".42" style={{transition:'cy .8s'}}/>)}
 <circle r="112" fill="none" stroke="#d2b58c" strokeWidth=".55" strokeDasharray="1 6.33"/>
 </svg>
 {!orb&&<><div className="dream-tags">{Object.entries(skies).filter(([k])=>k!=='castle'||castle).map(([k,[name]])=><button key={k} aria-pressed={k===target} onClick={()=>{aim(k);focus(1)}}>{name}</button>)}</div>
 <label>초점 · {zoom.toFixed(1)}배<input type="range" min="1" max="2.5" step=".1" value={zoom} onChange={e=>focus(Number(e.target.value))}/></label>
 <button onClick={()=>focus(zoom>=2?1:2)}>{zoom>=2?'원래 배율':'두 배로 확대'}</button></>}
 <p>{inFocus?'바람에 날리는 깃발 아래 성문이 보인다. 성 아래의 빛이 지붕 정원 서쪽의 검은 고리와 같은 리듬으로 맥동한다.':skies[target][1]}</p>
 {inFocus&&!orb&&!known&&<button className="dream-gold" onClick={()=>collect('castle')}>공중성 관측 기록 남기기</button>}
 {inFocus&&(orb||known)&&<strong>담쟁이 사이의 블랙홀이 깨어났습니다.</strong>}
 {target==='dragon'&&!state.found.includes('chart')&&<button onClick={()=>collect('chart')}>별자리 그려 두기</button>}
 {id==='roofScope'&&!castle&&<p>서쪽의 흐릿한 빛을 찾으려면 맑은 밤 다락 침대에서 천창을 올려다보세요.</p>}
 </>
}
