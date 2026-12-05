import {cameraOrbitDelta} from './cameraPreferences.js'
// Own only pointers that began on the canvas. A joystick finger must never
// clear a look finger, become part of a pinch, or turn a cancelled drag into a tap.
export function createCameraGestures({canvas,enabled,mode,settings,orbit,zoom,tap,locked=()=>false,now=()=>performance.now()}){
 const pointers=new Map();let active=null,pinched=false,suppressUntil=0
 const distance=()=>{const [a,b]=pointers.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
 const reset=()=>{for(const id of pointers.keys())try{if(canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id)}catch{}pointers.clear();active=null;pinched=false}
 const down=e=>{if(!enabled()||![0,2].includes(e.button))return;const rect=canvas.getBoundingClientRect(),touch=e.pointerType==='touch';const p={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false,touch,button:e.button,look:!touch||mode()!=='third'&&mode()!=='first'||e.clientX>=rect.left+rect.width*.42};pointers.set(e.pointerId,p);if(pointers.size>1){pinched=true;active=null;suppressUntil=now()+500}else active=e.pointerId;canvas.setPointerCapture?.(e.pointerId);if(e.button===2)e.preventDefault?.()}
 const move=e=>{
  if(!enabled())return
  if(locked()&&e.pointerType!=='touch'){const d=cameraOrbitDelta(e.movementX||0,e.movementY||0,'mouse',settings());orbit(d);suppressUntil=now()+200;return}
  const p=pointers.get(e.pointerId);if(!p)return;const before=distance(),dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY
  if(Math.hypot(p.x-p.startX,p.y-p.startY)>(p.touch?9:5))p.moved=true
  if(pointers.size>1){const after=distance();if(before>4&&after>4)zoom((after/before)**settings().zoomSpeed);return}
  if(active!==e.pointerId||pinched||!p.look||!p.moved)return
  orbit(cameraOrbitDelta(dx,dy,p.touch?'touch':'mouse',settings()));suppressUntil=now()+200
 }
 const up=e=>{const p=pointers.get(e.pointerId);if(!p)return;const rect=canvas.getBoundingClientRect(),valid=enabled()&&!pinched&&!p.moved&&p.button===0&&e.type!=='pointercancel'&&e.type!=='lostpointercapture'&&e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom;pointers.delete(e.pointerId);if(active===e.pointerId)active=null;if(!pointers.size)pinched=false;if(valid)tap(e);try{if(canvas.hasPointerCapture?.(e.pointerId))canvas.releasePointerCapture(e.pointerId)}catch{}}
 const wheel=e=>{if(!enabled())return;e.preventDefault?.();const unit=e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1;zoom(Math.exp(Math.max(-.45,Math.min(.45,-e.deltaY*unit*(e.ctrlKey?.009:.0018)*settings().zoomSpeed))))}
 return {down,move,up,wheel,reset,dragging:()=>active!==null||pointers.size>1,suppressClick:()=>pinched||now()<suppressUntil}
}
