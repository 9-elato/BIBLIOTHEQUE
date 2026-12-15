import React,{useState,useMemo,useRef} from 'react'
import {visible,seriesData,norm,kinds,evidence,levels} from './literaryData.js'
const colors=['#935d36','#af4261','#41735c','#9c3425','#545792','#817665']
function layout(nodes,edges){
 const linked=new Map(nodes.map(c=>[c.id,[]]))
 for(const e of edges){linked.get(e.from)?.push(e.to);linked.get(e.to)?.push(e.from)}
 const rank=c=>(c.importance==='중심'?10000:c.importance==='주요'?1000:0)+linked.get(c.id).length
 const sorted=[...nodes].sort((a,b)=>rank(b)-rank(a)),points=new Map(),done=new Set()
 let radius=0,layer=sorted.slice(0,1).map(c=>c.id)
 while(done.size<nodes.length){
  if(!layer.length)layer=sorted.filter(c=>!done.has(c.id)).map(c=>c.id)
  radius=done.size?Math.max(radius+145,layer.length*26):0
  const next=new Set()
  layer.forEach((id,i)=>{done.add(id);const angle=2*Math.PI*i/layer.length-Math.PI/2
   points.set(id,{x:radius*Math.cos(angle),y:radius*Math.sin(angle)})
   for(const other of linked.get(id))next.add(other)
  })
  layer=[...next].filter(k=>linked.has(k)&&!done.has(k))
 }
 for(const c of nodes)if(c.position)points.set(c.id,c.position)
 return points
}
const blank={from:'',to:'',kind:'가족',label:'',event:'',evidence:'직접 기록',scope:'none',page:''}
export default function CastMap({data,update,editable,series=[],scope,page}){
 const [all,setAll]=useState(false),[person,setPerson]=useState(''),[name,setName]=useState(''),[edge,setEdge]=useState(blank),[zoom,setZoom]=useState(1),[pan,setPan]=useState({x:0,y:0}),[moving,move]=useState(null),drag=useRef(null)
 const combined=all&&series.length>0,can=editable&&!combined
 const model=useMemo(()=>combined?seriesData([data,...series]):data,[data,combined,series])
 const chars=(model.characters||[]).filter(c=>visible(c,scope,page)),lookup=new Map(chars.map(c=>[c.id,c])),valid=r=>lookup.has(r.from)&&lookup.has(r.to)&&visible(r,scope,page)
 const links=(model.relations||[]).filter(valid),picked=lookup.get(person),points=layout(chars,links)
 if(moving)points.set(moving.id,moving)
 const ext=[...points.values()],size=drag.current?.size||Math.max(480,...ext.map(p=>Math.max(Math.abs(p.x),Math.abs(p.y))*2+180)),width=size/zoom
 function patch(id,v){update({characters:data.characters.map(c=>c.id===id?{...c,...v,editedAt:new Date().toISOString()}:c)})}
 function start(e,id){
  e.preventDefault();const svg=e.currentTarget.ownerSVGElement||e.currentTarget
  svg.setPointerCapture(e.pointerId)
  drag.current={id,size,x:e.clientX,y:e.clientY,origin:id&&can?points.get(id):pan,scale:width/Math.min(svg.clientWidth,svg.clientHeight)}
 }
 function shift(e){
  const d=drag.current;if(!d)return
  const dx=e.clientX-d.x,dy=e.clientY-d.y
  if(Math.hypot(dx,dy)<4&&!d.moved)return
  d.moved=true
  if(d.id&&can){d.point={x:d.origin.x+dx*d.scale,y:d.origin.y+dy*d.scale};move({...d.point,id:d.id})}
  else setPan({x:d.origin.x-dx*d.scale,y:d.origin.y-dy*d.scale})
 }
 function finish(){const d=drag.current;drag.current=null;move(null);if(d?.id){setPerson(d.id);if(d.point)patch(d.id,{position:d.point})}}
 const reset=()=>{setPan({x:0,y:0});setZoom(1)}
 const form=(key,options,label)=><label>{label}<select value={edge[key]} onChange={e=>setEdge({...edge,[key]:e.target.value})}>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
 const names=[['','선택'],...chars.map(c=>[c.id,c.name])]
 return <details className="literary-section"><summary>등장인물·관계도 · {chars.length}명</summary>
 {series.length>0&&<button type="button" onClick={()=>{setAll(!all);setPerson('');reset()}}>{combined?'이 권만 보기':'시리즈 전체 보기'}</button>}
 {combined&&<p>같은 이름을 묶은 통합 보기입니다. 각 권에서 수정할 수 있습니다.</p>}
 {can&&<div className="shelf-actions"><input aria-label="새 등장인물 이름" placeholder="인물 이름" value={name} onChange={e=>setName(e.target.value)}/><button disabled={!name.trim()||data.characters.some(c=>norm(c.name)===norm(name))} onClick={()=>{const id=crypto.randomUUID();update({characters:[...data.characters,{id,name:name.trim(),notes:'',origin:'직접 기록'}]});setPerson(id);setName('');reset()}}>인물 추가</button></div>}
 {!!chars.length&&<>
 <div className="shelf-actions"><button onClick={()=>setZoom(Math.max(.4,zoom/1.4))}>축소</button><button onClick={()=>setZoom(Math.min(20,zoom*1.4))}>확대</button><button onClick={reset}>전체 보기</button>{can&&<button onClick={()=>{update({characters:data.characters.map(c=>({...c,position:null}))});reset()}}>자동 배치</button>}</div>
 <svg className="cast-canvas" viewBox={[pan.x-width/2,pan.y-width/2,width,width].join(' ')} aria-label="등장인물 관계도" onPointerDown={e=>start(e,null)} onPointerMove={shift} onPointerUp={finish} onPointerCancel={()=>{drag.current=null;move(null)}}>
 {links.map(r=>{const a=points.get(r.from),b=points.get(r.to);return <line key={r.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={colors[kinds.indexOf(r.kind)]||'#817665'} strokeWidth={[r.from,r.to].includes(person)?4:2} strokeDasharray={['해석','검토 필요'].includes(r.evidence)?'6 4':''}><title>{r.label}</title></line>})}
 {chars.map(c=>{const p=points.get(c.id);return <g key={c.id} transform={'translate('+p.x+' '+p.y+')'} role="button" tabIndex={0} aria-label={c.name} onPointerDown={e=>{e.stopPropagation();start(e,c.id)}} onKeyDown={e=>{if(['Enter',' '].includes(e.key))setPerson(c.id)}}><rect x="-64" y="-26" width="128" height="52" rx="18" stroke="#ad9162" fill={person===c.id?'#465d49':'#fff5de'}/><text textAnchor="middle" y="5" fontSize="15" fill={person===c.id?'white':'#433123'}>{c.name.slice(0,8)}</text></g>})}
 </svg><div className="cast-key">{kinds.map((k,i)=><span key={k} style={{borderBottom:'3px solid '+colors[i]}}>{k}</span>)}</div>
 <label>인물 살펴보기<select value={person} onChange={e=>setPerson(e.target.value)}>{names.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></>}
 {picked&&<article className="person-record"><h4>{picked.name} · {picked.origin||'직접 기록'}</h4>
 {can&&<label>인물이 보이는 시점<select value={picked.scope||'none'} onChange={e=>patch(person,{scope:e.target.value,page:page||1})}>{Object.entries(levels).map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></label>}
 <div className="literary-meta">{Object.entries({name:'이름',alias:'별칭',role:'역할',group:'그룹',importance:'중요도 · 중심 / 주요 / 주변',intro:'소개',notes:'개인 메모'}).map(([k,l])=><label key={k}>{l}<textarea rows={k==='notes'?3:1} disabled={!can} value={picked[k]||''} onChange={e=>patch(person,{[k]:e.target.value})}/></label>)}</div>
 {links.filter(r=>[r.from,r.to].includes(person)).map(r=>{const other=r.from===person?r.to:r.from;return <p key={r.id}><button onClick={()=>setPerson(other)}>{lookup.get(other).name}</button> {r.kind} · {r.label} · {r.evidence||'직접 기록'} {r.event} {can&&<><button onClick={()=>setEdge({...blank,...r})}>관계 수정</button><button onClick={()=>{update({relations:data.relations.filter(x=>x.id!==r.id)});setEdge(blank)}}>관계 삭제</button></>}</p>})}
 {can&&<button onClick={()=>{if(!confirm('인물과 연결된 관계를 삭제할까요?'))return;const keep=r=>![r.from,r.to].includes(person);update({characters:data.characters.filter(c=>c.id!==person),relations:data.relations.filter(keep),pending:data.pending?.filter(keep)});setPerson('');setEdge(blank)}}>인물 삭제</button>}</article>}
 {can&&(data.pending||[]).filter(valid).map(r=><article key={r.id}>{lookup.get(r.from).name} ↔ {lookup.get(r.to).name} · 기존 {links.filter(v=>[v.from,v.to].includes(r.from)&&[v.from,v.to].includes(r.to)).map(v=>v.label).join(', ')} / 제안 {r.label}{[true,false].map(accept=><button key={String(accept)} onClick={()=>update({pending:data.pending.filter(v=>v.id!==r.id),relations:accept?[...data.relations,r]:data.relations})}>{accept?'별도 관계로 추가':'기존만 유지'}</button>)}</article>)}
 {can&&chars.length>1&&<fieldset><legend>관계 연결</legend><div className="literary-meta">{form('from',names,'인물')}{form('to',names,'연결할 인물')}{form('kind',kinds.map(k=>[k,k]),'유형')}{form('evidence',evidence.map(k=>[k,k]),'근거')}{form('scope',Object.entries(levels),'공개 범위')}{edge.scope==='reading'&&<label>공개할 쪽<input type="number" min="1" value={edge.page} onChange={e=>setEdge({...edge,page:e.target.value})}/></label>}</div>
 {['label','event'].map(k=><label key={k}>{k==='label'?'관계 설명':'연결된 사건'}<input value={edge[k]} onChange={e=>setEdge({...edge,[k]:e.target.value})}/></label>)}
 <button disabled={!lookup.has(edge.from)||!lookup.has(edge.to)||edge.from===edge.to||!edge.label.trim()||(edge.scope==='reading'&&!(+edge.page>0))} onClick={()=>{const next={...edge,id:edge.id||crypto.randomUUID(),editedAt:new Date().toISOString()};update({relations:edge.id?data.relations.map(r=>r.id===edge.id?next:r):[...data.relations,next]});setEdge(blank)}}>{edge.id?'관계 수정 적용':'관계 추가'}</button></fieldset>}
 </details>
}
