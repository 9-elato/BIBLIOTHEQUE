import React,{useState} from 'react'
import land from 'world-atlas/land-110m.json'
import {feature} from 'topojson-client'
import {fields,idFor,split,located,visible} from './literaryData.js'
const outlines=feature(land,land.objects.land).features.flatMap(f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).map(poly=>poly.map(ring=>'M'+ring.map(([x,y])=>[(x+180)*2,(90-y)*2].map(v=>v.toFixed(1)).join(',')).join('L')+'Z').join('')).join('')
const facets={author:'작가',movement:'문학 사조',influence:'비평적 연관성',era:'문학사적 시대',country:'국가',language:'원어',region:'문학권',genre:'장르',topics:'주제어',series:'작품군 · 분권과 시리즈'}
const profile={birthYear:'출생 연도',birthplace:'출생지',nationality:'국적',active:'활동 시기',authorStyle:'문학적 특징',works:'주요 작품',awards:'수상 이력',movement:'관련 사조'}
const school={definition:'정의',background:'등장 배경',start:'시작 연도',history:'역사적 전개',features:'주요 특징',authors:'대표 작가',works:'대표 작품',contrast:'관련 사조와 차이'}
const tokens=(b,k)=>k==='author'?[b.author].filter(Boolean):split(b[k]||(k==='genre'?b.category:''))
const keypress=fn=>({role:'button',tabIndex:0,onClick:fn,onKeyDown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}}})
export default function LiteraryIndex(props){
 const [open,setOpen]=useState(false)
 return <details className="literary-index" onToggle={e=>{if(e.target===e.currentTarget)setOpen(e.target.open)}}><summary>문학 아카이브 · 작가와 작품 탐색</summary>{open&&<Explorer {...props}/>}</details>
}
function Explorer({books:input,archive,onArchive,owner,onSelect}){
 const books=input.map(b=>{
  const v=archive.books[b.id]?.volume
  if(!v)return b
  const row={...b,series:v.name}
  if(b.status!=='완독')return {...row,topics:'',motifs:'',storyTime:''}
  return row
 })
 const [tab,setTab]=useState('분류'),[facet,setFacet]=useState('author'),[choice,choose]=useState(''),[marker,mark]=useState(''),[full,reveal]=useState(false),[star,focus]=useState('')
 const groups=new Map()
 for(const b of books)for(const name of new Set(tokens(b,facet))){
  const volume=facet==='series'&&archive.books[b.id]?.volume
  const id=volume?'group:'+volume.id:idFor(facet,name)
  if(!groups.has(id))groups.set(id,{id,name:volume?name+' · '+(volume.type==='split'?'분권':'시리즈')+' · '+volume.id.slice(0,5):name,rows:[]})
  const rows=groups.get(id).rows;if(!rows.includes(b))rows.push(b)
 }
 for(const [id,p] of Object.entries(archive.profiles||{}))if(id.startsWith(facet+':')&&!groups.has(id))groups.set(id,{id,name:p.name,rows:[]})
 const group=groups.get(choice)||groups.values().next().value,rows=group?.rows||[]
 const go=(k,v)=>{setTab('분류');setFacet(k);choose(idFor(k,v))}
 const work=b=><button key={b.id} onClick={()=>onSelect(b.id)}>{b.title} · {b.author} ↗</button>
 const write=(part,key,value)=>onArchive(a=>({...a,[part]:{...a[part],[key]:value}}))
 if(facet==='series')rows.sort((a,b)=>(archive.books[a.id]?.volume?.no||0)-(archive.books[b.id]?.volume?.no||0))
 const info=archive.profiles?.[group?.id]||{}
 const times=[]
 if(tab==='연대표'){
  for(const b of books){
   for(const k of ['birthYear','firstYear','publicationYear','active','storyTime']){
    const value=(k==='birthYear'||k==='active'?archive.profiles?.[idFor('author',b.author)]?.[k]:'')||b[k]
    if(!value)continue
    const author=k==='birthYear'||k==='active',id=author?idFor(k,b.author):k+b.id
    if(!times.some(e=>e.id===id))times.push({id,value,label:fields[k]+' · '+(author?b.author:b.title),open:()=>author?go('author',b.author):onSelect(b.id)})
   }
  }
  for(const [id,p] of Object.entries(archive.profiles||{}))if(id.startsWith('movement:')&&p.start)times.push({id,value:p.start,label:p.name+' · '+(p.history||'사조의 시작'),open:()=>go('movement',p.name)})
  times.push(...Object.values(archive.chronicle||{}))
  const year=v=>Number(String(v).match(/\d{1,4}/)?.[0]||Infinity)
  times.sort((a,b)=>year(a.value)-year(b.value))
 }
 const places=tab==='세계 지도'?books.flatMap(b=>(archive.books[b.id]?.places||[]).filter(p=>archive.books[b.id]?.volume?b.status==='완독':visible(p,full?'full':'none')).map(p=>({...p,book:b}))):[]
 const selected=places.find(p=>p.id===marker)
 return <><nav className="lit-tabs">{['분류','연대표','세계 지도','문학의 우주'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t}</button>)}</nav>
 {tab==='분류'&&<><div className="literary-meta"><label>탐색 기준<select value={facet} onChange={e=>{setFacet(e.target.value);choose('')}}>{Object.entries(facets).map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></label><label>항목<select value={group?.id||''} onChange={e=>choose(e.target.value)}>{[...groups.values()].map(g=><option key={g.id} value={g.id}>{g.name} · {g.rows.length}권</option>)}</select></label></div>
 {!group?<p>작품에 이 분류를 채우면 여기에 연결됩니다.</p>:<><h3>{group.name} · {rows.length}권</h3>
 {['author','movement'].includes(facet)&&<details key={group.id} open><summary>{facet==='author'?'작가 수첩':'사조 사전'}</summary>
 {Object.entries(facet==='author'?profile:school).map(([k,l])=>{const vals=[...new Set(rows.map(b=>b[k]).filter(Boolean))];return <p key={k}><b>{l}</b>　{info[k]||vals.join(' / ')||'미기록'}</p>})}
 {owner&&<details><summary>공통 정보 편집</summary><form key={group.id} onSubmit={e=>{e.preventDefault();if(onArchive(a=>({...a,profiles:{...a.profiles,[group.id]:{...Object.fromEntries(new FormData(e.target)),name:group.name,updatedAt:new Date().toISOString()}}})))e.target.parentElement.open=false}}>{Object.entries(facet==='author'?profile:school).map(([k,l])=><label key={k}>{l}<textarea rows={2} name={k} defaultValue={info[k]||''}/></label>)}<button>공통 정보 저장</button></form></details>}</details>}
 <h4>작품 나란히 보기</h4>{rows.map(b=><article key={b.id}>{work(b)}<p>{[b.firstYear,b.era,b.genre].filter(Boolean).join(' · ')}</p>{['topics','motifs','style'].map(k=>b[k]&&<p key={k}>{fields[k]} · {b[k]}</p>)}</article>)}</>}</>}
 {tab==='연대표'&&<>{owner&&<form onSubmit={e=>{e.preventDefault();const id=crypto.randomUUID();if(onArchive(a=>({...a,chronicle:{...a.chronicle,[id]:{id,...Object.fromEntries(new FormData(e.target))}}})))e.target.reset()}}><div className="literary-meta"><label>연도<input name="value" required type="number"/></label><label>역사적 사건<input name="label" required/></label></div><button>사건 추가</button></form>}
 {times.map(t=><div className="lit-event" key={t.id}><b>{t.value}</b>　{t.open?<button onClick={t.open}>{t.label}</button>:<>{t.label} {owner&&<button onClick={()=>onArchive(a=>({...a,chronicle:Object.fromEntries(Object.entries(a.chronicle).filter(([k])=>k!==t.id))}))}>삭제</button>}</>}</div>)}{!times.length&&<p>최초 출간 연도나 판본 연도를 기록해 보세요.</p>}</>}
 {tab==='세계 지도'&&<><label><input type="checkbox" checked={full} onChange={e=>reveal(e.target.checked)}/>독립 도서의 완독 후 장소도 표시</label><p>● 작품 배경　◆ 작가 출생지　■ 국적 · 점선은 확인 전 좌표입니다. 지도를 좌우로 넘겨보세요.</p>
 <div className="lit-scroll"><svg viewBox="0 0 720 360" style={{background:'#dbe5df'}}><path d={outlines} fill="#fff4dc" stroke="#a58d69" strokeWidth=".5" fillRule="evenodd"/>{places.filter(p=>located({...p,verified:true})).map(p=><g key={p.id} {...keypress(()=>mark(p.id))} aria-label={p.name} transform={'translate('+((180 + +p.lon)*2)+' '+((90-p.lat)*2)+')'}><circle r="12" fill="transparent"/>{!located(p)&&<circle r="9" stroke="#75512a" fill="none" strokeDasharray="3 2"/>}{p.type==='배경'?<circle r="5" fill="#9a4229"/>:<rect x="-5" y="-5" width="10" height="10" fill={p.type==='작가 출생지'?'#455f47':'#504066'} transform={p.type==='작가 출생지'?'rotate(45)':''}/>}</g>)}</svg></div>
 <small>Natural Earth · World Atlas</small>{selected&&<article><h4>{selected.name}</h4>{places.filter(p=>p.name===selected.name).map(p=><div key={p.id}>{work(p.book)}<p>{p.type} · {p.role} {p.people}</p></div>)}</article>}
 <div className="lit-tabs">{places.map(p=><button key={p.id} onClick={()=>mark(p.id)}>{p.name} · {located(p)?p.type:located({...p,verified:true})?'좌표 초안':'목록만'}</button>)}</div>{!places.length&&<p>문학 분석에서 장소를 추가하고 좌표를 확인하면 지도에 표시됩니다.</p>}</>}
 {tab==='문학의 우주'&&<Universe {...{books,star,focus,work,archive,owner,write}}/>}</>
}
function Universe({books,star,focus,work,archive,owner,write}){
 const groups=new Map(),nodes=[],lines=[],last=new Map()
 for(const b of books){const k=b.era||'시대 미분류';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(b)}
 let y=0
 const bands=[]
 for(const [name,rows] of groups){
  const h=Math.ceil(rows.length/4)*104+54;bands.push({name,y,h})
  rows.forEach((b,i)=>{const n={b,x:95+i%4*176,y:y+67+104*Math.floor(i/4)};nodes.push(n);if(b.author){const key=normAuthor(b);if(last.has(key))lines.push([last.get(key),n]);last.set(key,n)}});y+=h
 }
 const active=nodes.find(n=>n.b.id===star)||nodes[0]
 const proposals=[]
 for(const n of nodes)if(n!==active){
  const tags=b=>archive.books[b.id]?.volume&&b.status!=='완독'?[]:[...split(b.topics),...split(archive.books[b.id]?.journal?.question)]
  const shared=tags(n.b).filter(t=>tags(active.b).includes(t))
  if(shared.length){const id=JSON.stringify([n.b.id,active.b.id].sort());proposals.push({n,id,shared,state:archive.connections?.[id]})}
 }
 return <><p>같은 저자는 금색 실선으로 잇고, 선택한 별과 주제가 겹치는 작품은 점선으로 제안합니다. 완독한 별은 더 밝습니다.</p>
 <div className="lit-scroll"><svg viewBox={'0 0 720 '+Math.max(y,160)} style={{background:'#202c36'}}>{bands.map(({name,y,h},i)=><g key={name}><rect y={y} width="720" height={h} fill={i%2?'#293c43':'#222e3b'}/><text x="16" y={y+23} fill="#d9c094">{name}</text></g>)}
 {lines.map(([a,b])=><line key={b.b.id} x1={a.x} x2={b.x} y1={a.y} y2={b.y} stroke="#d4af71"/>)}
 {proposals.map(({n,id,state})=>state!=='거절'&&<line key={id} x1={active.x} y1={active.y} x2={n.x} y2={n.y} stroke="#aad7cb" strokeWidth="2" strokeDasharray={state==='확인'?'':'5 4'}/>)}
 {nodes.map(n=>{const {b,x,y}=n,hue=[...split(b.movement)[0]||''].reduce((v,c)=>(v*31+c.charCodeAt(0))%360,0);return <g key={b.id} {...keypress(()=>focus(b.id))} aria-label={b.title}><circle cx={x} cy={y} r="22" fill="transparent" stroke={n===active?'#ffe4af':'none'}/><text x={x} y={y+9} textAnchor="middle" fontSize="28" fill={b.movement?'hsl('+hue+',75%,78%)':'#ffedbc'} opacity={b.status==='완독'?1:.48}>✦</text><text x={x} y={y+40} textAnchor="middle" fill="#ffefd2" fontSize="13">{b.title.slice(0,12)}</text></g>})}</svg></div>
 {active&&<article>{work(active.b)}<p>{active.b.author} · {active.b.movement||'사조 미분류'}</p>{proposals.map(({n,id,shared,state})=><div key={id} className="lit-work">{work(n.b)} {shared.join(', ')} · {state||'연결 제안'} {owner&&['확인','거절'].map(v=><button key={v} onClick={()=>write('connections',id,v)}>{v}</button>)}</div>)}</article>}</>
}
const normAuthor=b=>idFor('author',b.author)
