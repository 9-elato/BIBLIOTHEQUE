import React,{useEffect,useRef,useState} from 'react'
export default function MovementControls({disabled=false,onChange}){
 const held=useRef(new Map()),change=useRef(onChange),last=useRef({x:0,y:0}),[active,setActive]=useState({x:0,y:0});change.current=onChange
 const publish=()=>{let x=0,y=0;for(const v of held.current.values()){x+=v.x;y+=v.y}x=Math.sign(x);y=Math.sign(y);const length=Math.max(1,Math.hypot(x,y));const next={x:x/length,y:y/length};if(next.x===last.current.x&&next.y===last.current.y)return;last.current=next;setActive(next);change.current(next)}
 const stop=()=>{held.current.clear();publish()}
 const release=id=>{held.current.delete(id);publish()}
 useEffect(()=>{if(disabled)stop()},[disabled])
 useEffect(()=>{const hidden=()=>{if(document.hidden)stop()};window.addEventListener('blur',stop);document.addEventListener('visibilitychange',hidden);return()=>{window.removeEventListener('blur',stop);document.removeEventListener('visibilitychange',hidden);held.current.clear();change.current({x:0,y:0})}},[])
 if(disabled)return null
 return <div className="movement-pad button-pad" role="group" aria-label="방향 버튼" onContextMenu={e=>e.preventDefault()}>
  {[['앞으로',0,1,'up','▲'],['왼쪽',-1,0,'left','◀'],['오른쪽',1,0,'right','▶'],['뒤로',0,-1,'down','▼']].map(([label,x,y,d,symbol])=><button key={d} className={'pad-direction '+d} aria-label={label} aria-pressed={x?Math.sign(active.x)===x:Math.sign(active.y)===y}
   onPointerDown={e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();e.currentTarget.setPointerCapture(e.pointerId);held.current.set(e.pointerId,{x,y});publish()}}
   onPointerUp={e=>release(e.pointerId)} onPointerCancel={e=>release(e.pointerId)} onLostPointerCapture={e=>release(e.pointerId)}
   onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();held.current.set(d,{x,y});publish()}}} onKeyUp={()=>release(d)} onBlur={()=>release(d)}>{symbol}</button>)}
  <button className="pad-stop" aria-label="이동 멈추기" onClick={()=>{stop();window.dispatchEvent(new Event('library-cancel-walk'))}}>■</button>
 </div>
}
