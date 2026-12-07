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

// Shift normal projection only when there is room; never widen the lens to fit
// a popup gap. Raycasting and floor taps continue to use the same camera.
export function frameInRect(bounds,rect,width,height){
 const neutral={zoom:1,offsetX:0,offsetY:0}
 if(!rect||![...Object.values(bounds),width,height].every(Number.isFinite)||width<=0||height<=0)return neutral
 const bw=bounds.right-bounds.left,bh=bounds.bottom-bounds.top,rw=rect.right-rect.left,rh=rect.bottom-rect.top
 // A nearby wall can put part of the avatar behind the near plane. Never turn
 // those enormous projected bounds into an ultrawide lens to fit a tiny gap.
 if(bw<=0||bh<=0||bw>width*1.5||bh>height*1.5||rw<Math.max(120,bw)||rh<Math.max(120,bh))return neutral
 const cx=(bounds.left+bounds.right)/2,cy=(bounds.top+bounds.bottom)/2
 const clamp=(v,limit)=>Math.max(-limit,Math.min(limit,v))
 return {zoom:1,offsetX:clamp(cx-(rect.left+rect.right)/2,width*.18),offsetY:clamp(cy-(rect.top+rect.bottom)/2,height*.18)}
}
