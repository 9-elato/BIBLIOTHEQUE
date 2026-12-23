import React from 'react'

// Each glyph fits a 28-unit medallion. Keep the pictograms visible before
// discovery so finding a new door never rearranges the chart.
import {extensions} from './routes.js'
const glyph={
 hab:'M-13 8H13M-11 8V0A11 8 0 0 1 11 0V8M-11 0H11M-4 8V3H4V8M7-6V-13H11',
 city:'M-14 7H14M-8 7V0A8 8 0 0 1 8 0V7M-8 0H8M-13 7V3Q-13-2-8-2M13 7V3Q13-2 8-2M0 7V-8',
 cuba:'M-13 4H13L9 9H-9ZM0 4V-12L-10 1H0M3-8L10 1H3ZM-12 12Q-8 10-4 12T4 12T12 12',
 paris:'M-11 10V-4L-7-13L-3-4V10M3 10V-4L7-13L11-4V10M-12 10H12M-3-3H3M-3 6Q0-1 3 6',
 snowwood:'M-11 11L-5 2H-9L-3-6H-6L0-14L6-6H3L9 2H5L11 11ZM0 11V14',
 attic:'M-12 0 0-10 12 0M-9-2V9H9V-2M-3 9V2H3V9M0-5v3m-1.5-1.5h3',
 dome:'M-11 6h22v4h-22zM-10 6a10 10 0 0 1 20 0M-4 6q0-9 4-10 4 1 4 10M6-7l2-4m-3 1 5 2',
 tower:'M-8-1 0-12 8-1zM-6-1V10H6V-1M-2 10V6a2 2 0 0 1 4 0v4M-1 1h2',
 lab:'M-4-10h8m-6 0v6L-9 7q-1 3 2 3H7q3 0 2-3L2-4v-6M-5 1q2-2 5 0t5 0M-2 5v1m5-2v1M6-8h4m-2-2v4',
 summit:'M-11 0 8-10l3 6L-8 4zM0 0v3m-6 7 6-7 6 7M4-8l3 6',
 bridge:'M-12 6h24M-10 9V-7m20 16V-7M-10-5Q0 9 10-5M-5 0v6M0 2v4M5 0v6',
 castle:'M-10 9V-5l3-5 3 5v4h8v-4l3-5 3 5V9zM-2 9V6a2 2 0 0 1 4 0v3M0-1v-8l4 2-4 1',
 garden:'M-4 10V0m0 8q-6-1-6-5 6 1 6 5M-4-9q5-5 4 1 7-1 2 4 3 6-4 3-3 6-5-1-7 1-3-5-1-5 6-2M6 0v6l-2 4M10 0v8',
 lens:'M-10 8h20M-8 8v-9a8 8 0 0 1 16 0v9M-8 0H8M-2 8V4h4v4M6-9h6m-3-3v6',
 rock:'M-11 8l4-11 5 2 5-10 8 19zM-2-1l4 9M3-11l3 19M-9 4l4-2',
 valley:'M-11-6Q-4-2-3 5L0 9 5 5 3 1 9 0 5-3 7-9 0-5-3-11-3-4M-5 2l-6 6 9-2M1-2h1',
 clouds:'M-6 7a5 5 0 1 1 0-10 6 6 0 0 1 12 0 5 5 0 1 1 0 10zM-5 3q4-7 10-5Q3 5-5 3',
 cosmos:'M0-1Q-5-5-11-4V7q6-1 11 3 5-4 11-3V-4Q5-5 0-1v11M0-12v7m-3.5-3.5h7',
 luna:'M-10 0a10 10 0 1 1 20 0 10 10 0 0 1-20 0M-9-4q4-2 8 1t10 0M-8 5l5-4 4 3 3-2 5 2',
 rings:'M-10 0a10 10 0 1 1 20 0 10 10 0 0 1-20 0M-5-2a2 2 0 1 1 4 0 2 2 0 0 1-4 0M0 6a4 4 0 0 1 8 0M4-6v1',
 storm:'M-9-4a10 10 0 0 1 18 0M-9 4a10 10 0 0 0 18 0M-12 0h5l2-3 3 8 3-11 3 9 2-3h6'
}
const links=[
 ['attic','dome'],['attic','tower'],['tower','lab'],['lab','summit'],['summit','bridge'],
 ['bridge','clouds'],['bridge','castle'],['castle','garden'],['garden','lens'],['lens','rock'],
 ['rock','valley'],['lens','cosmos'],['cosmos','luna'],['cosmos','rings'],['cosmos','storm'],
 ['attic','clouds'],['tower','cosmos']
]
const compact=[
 'dome','attic','tower','lab',
 'clouds','bridge','summit','luna',
 'garden','castle','cosmos','rings',
 'lens','rock','valley','storm'
]
const bends={
 tall:{'attic-clouds':'M180 32C105 32 140 112 58 112','tower-cosmos':'M302 32H338Q353 32 353 47V337Q353 352 338 352H180'},
 wide:{'tower-cosmos':'M280 32Q336 32 336 79V157Q336 192 280 192','lens-cosmos':'M56 272Q56 239 89 239H240Q280 239 280 192'}
}

export default function DreamChart({extra=false,plan,zone,zoom,onClue,onTravel}){
 const canvas=React.useRef()
 const [wide,setWide]=React.useState(false)
 React.useEffect(()=>{
  const observer=new ResizeObserver(([{contentRect:{width,height}}])=>setWide(width>378&&width>height))
  observer.observe(canvas.current.parentElement)
  return ()=>observer.disconnect()
 },[])
 const nodes=Object.fromEntries(plan.rooms.filter(r=>extra?extensions.includes(r.icon)||['luna','rings'].includes(r.icon):!extensions.includes(r.icon)).map(room=>{
  if(extra)return [room.icon,['luna','rings'].includes(room.icon)?{...room,label:[room.icon==='luna'?91:269,32]}:room]
  const i=compact.indexOf(room.icon)
  return [room.icon,wide&&i>=0?{...room,label:[56+(i%4)*112,32+Math.floor(i/4)*80]}:room]
 }))
 const curves=wide?bends.wide:bends.tall
 return <svg ref={canvas} className="floor-drawing story-map dream-chart" viewBox={extra?'0 0 360 290':wide?'0 0 448 322':'0 0 360 484'} style={{width:zoom*100+'%',height:zoom*100+'%',minHeight:zoom*(wide?235:359)+'px',background:'#fbf6ea'}} aria-label={extra?'행성 내부와 책 속 지도':'다락방 별지도'}>
 {extra&&<g textAnchor="middle" fontSize="11.5" fill="#755431">
  <path d="M18 171H342" stroke="#c2aa7e" strokeWidth=".8"/>
  <text x="121" y="196">지하 · 문학과 여행 서가</text>
  <text x="298" y="196">탈의실 옷장</text>
 </g>}
 <g fill="none" strokeWidth="1.25">{(extra?[['luna','hab'],['rings','city']]:links).map(([a,b])=>
  <path key={a+b} d={curves[a+'-'+b]||'M'+nodes[a].label+'L'+nodes[b].label} stroke={nodes[b].clue?'#b9a884':'#947040'} strokeDasharray={nodes[b].clue?'3 4':undefined}/>
 )}</g>
 {Object.values(nodes).map(({label,name,clue,icon,id})=>{
  const current=name===zone,ink=current?'#fff7df':clue?'#796744':'#354f47'
  const activate=()=>clue?onClue(name):onTravel(id)
  const lines=icon==='city'?['아르테미스','돔 도시']:name.split(' · ')
  return <g key={icon} transform={'translate('+label+')'} data-sky-icon={icon} style={{cursor:'pointer'}}
   role="button" aria-label={name+(clue?' 단서':' 이동')} aria-current={current?'location':undefined}
   tabIndex={0} onClick={activate} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}}}>
   <rect x="-54" y="-26" width="108" height="72" fill="transparent"/>
   <circle r="19" fill={current?'#405b51':clue?'#f3ead6':'#e3ece2'} stroke={current?'#ab8851':'#beab82'}/>
   <path d={glyph[icon]} stroke={ink} fill="none" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"/>
   {clue&&<path d="M15-20l5 6-5 6-5-6z" stroke="#806134" fill="#fffbef"/>}
   <text textAnchor="middle" stroke="#fbf6ea" strokeWidth="4" paintOrder="stroke" strokeLinejoin="round" fill="#40372e">
    {lines.map((line,i)=><tspan key={line} x="0" y={lines.length===1?33:30+i*14} fontSize={lines.length===2&&!i?11:13} fontWeight={current||i?700:500}>{line}</tspan>)}
   </text>
  </g>
 })}
 </svg>
}
