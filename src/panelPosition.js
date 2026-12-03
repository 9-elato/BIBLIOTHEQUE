export function clampPanelOffset(rect,current,next,viewport,margin=8){
 const left=rect.left-current.x,top=rect.top-current.y
 const minX=viewport.left+margin-left,minY=viewport.top+margin-top
 const maxX=Math.max(minX,viewport.left+viewport.width-margin-rect.width-left)
 const maxY=Math.max(minY,viewport.top+viewport.height-margin-rect.height-top)
 return {x:Math.max(minX,Math.min(maxX,next.x)),y:Math.max(minY,Math.min(maxY,next.y))}
}
export function panelKeyDelta(key,shift=false){
 const step=shift?40:12
 return {ArrowLeft:{x:-step,y:0},ArrowRight:{x:step,y:0},ArrowUp:{x:0,y:-step},ArrowDown:{x:0,y:step}}[key]||null
}
