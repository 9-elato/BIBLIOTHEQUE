export function startFloorTap(event){return {id:event.pointerId,x:event.clientX,y:event.clientY,threshold:event.pointerType==='touch'?14:8,moved:false}}
export function updateFloorTap(tap,event){
 if(tap&&tap.id===event.pointerId&&Math.hypot(event.clientX-tap.x,event.clientY-tap.y)>tap.threshold)tap.moved=true
 return Boolean(tap?.moved)
}
export function isFloorTap(tap,event,rect){
 return Boolean(tap&&tap.id===event.pointerId&&!tap.moved&&Math.hypot(event.clientX-tap.x,event.clientY-tap.y)<=tap.threshold&&event.type!=='pointercancel'&&event.clientX>=rect.left&&event.clientX<=rect.left+rect.width&&event.clientY>=rect.top&&event.clientY<=rect.top+rect.height)
}
