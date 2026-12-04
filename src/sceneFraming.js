// Find a clear rectangle rather than guessing which side a draggable panel uses.
export function clearSceneRect(width,height,blockers,margin=12){
 const screen={left:margin,top:margin,right:width-margin,bottom:height-margin}
 let spaces=[screen]
 for(const b of blockers){
  const cut={left:b.left-margin,top:b.top-margin,right:b.right+margin,bottom:b.bottom+margin}
  const next=[]
  for(const r of spaces){
   if(cut.left>=r.right||cut.right<=r.left||cut.top>=r.bottom||cut.bottom<=r.top){next.push(r);continue}
   if(cut.left>r.left)next.push({...r,right:cut.left})
   if(cut.right<r.right)next.push({...r,left:cut.right})
   if(cut.top>r.top)next.push({...r,bottom:cut.top})
   if(cut.bottom<r.bottom)next.push({...r,top:cut.bottom})
  }
  spaces=next.filter((r,i,a)=>r.right-r.left>24&&r.bottom-r.top>24&&!a.some((q,j)=>j!==i&&q.left<=r.left&&q.right>=r.right&&q.top<=r.top&&q.bottom>=r.bottom&&(j<i||q.left<r.left||q.right>r.right||q.top<r.top||q.bottom>r.bottom)))
 }
 const score=r=>Math.min((r.right-r.left)/1.05,(r.bottom-r.top)/1.25)**2
 return spaces.sort((a,b)=>score(b)-score(a)||Math.abs((a.left+a.right)/2-width/2)-Math.abs((b.left+b.right)/2-width/2))[0]||null
}

export function drivingView(riding){return riding?{distance:10.5,elevation:.78}:{distance:6,elevation:null}}

// Pixel bounds are measured with the normal camera projection. Fit and shift
// that projection, leaving raycasting and floor taps on the same camera.
export function frameInRect(bounds,rect,width,height){
 const scale=Math.min(1,(rect.right-rect.left)/Math.max(1,bounds.right-bounds.left),(rect.bottom-rect.top)/Math.max(1,bounds.bottom-bounds.top))
 const cx=width/2+((bounds.left+bounds.right)/2-width/2)*scale
 const cy=height/2+((bounds.top+bounds.bottom)/2-height/2)*scale
 return {zoom:scale,offsetX:cx-(rect.left+rect.right)/2,offsetY:cy-(rect.top+rect.bottom)/2}
}
