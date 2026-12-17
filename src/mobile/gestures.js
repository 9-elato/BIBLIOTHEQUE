const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
export const sheetRatio=(height,available)=>clamp(height/Math.max(1,available),.36,1)

const xy=e=>({x:e.clientX,y:e.clientY})
function pair(pointers){
 const [a,b]=pointers.values()
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
}

// Absolute, not incremental. A second finger discards any pending single-finger edit.
// After a pinch the remaining finger can only pan until every finger is lifted.
export function surfacePointers(){
 const pointers=new Map()
 let start=null,pinching=false,dragged=false
 const restart=()=>{
  start=pointers.size>1?pair(pointers):pointers.values().next().value
 }
 return {
  down(e){
   if(e.button!==0||pointers.has(e.pointerId)||pointers.size>=2)return
   if(!pointers.size){pinching=false;dragged=false}
   pointers.set(e.pointerId,xy(e))
   if(pointers.size===2)pinching=true
   restart()
   return pinching?'pinch':'single'
  },
  move(e){
   if(!pointers.has(e.pointerId))return
   pointers.set(e.pointerId,xy(e))
   const end=pointers.size===2?pair(pointers):xy(e)
   if(!pinching&&!dragged&&Math.hypot(end.x-start.x,end.y-start.y)<4)return
   dragged=true
   return {start,end,factor:start.distance?end.distance/start.distance:1,pinching}
  },
  end(e){
   if(!pointers.delete(e.pointerId))return
   restart()
   return pinching?(pointers.size?'resume':'pinch'):dragged?'drag':'tap'
  },
  reset(){pointers.clear();start=null;pinching=false;dragged=false}
 }
}

export function zoomView(view,gesture,min,max){
 const {start,end,factor}=gesture
 const {x,y,zoom,unit,cx,cy}=view
 const next=clamp(zoom*factor,min,max)
 // Keep the content under the initial midpoint under the moving fingers.
 return {zoom:next,
  x:x+unit*((start.x-cx)-(end.x-cx)*zoom/next),
  y:y+unit*((start.y-cy)-(end.y-cy)*zoom/next)}
}

export function zoomScroll(view,gesture,min=1,max=3){
 const {start,end,factor}=gesture
 const zoom=clamp(view.zoom*factor,min,max)
 return {zoom,
  left:(view.left+start.x-view.x)*zoom/view.zoom-(end.x-view.x),
  top:(view.top+start.y-view.y)*zoom/view.zoom-(end.y-view.y)}
}
