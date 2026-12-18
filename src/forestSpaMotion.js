import {spaPoolPose,SPA_ONSEN,GARDEN_BATHS} from './forestSpaLayout.js'
import {SPRING_POOL} from './basementLayout.js'
// Updated without rerendering the water meshes while the swimmer moves.
export const waterPosition={x:0,z:0}
const mix=(a,b,t)=>a+(b-a)*t
const basinFor=id=>id==='spring-bath'?SPRING_POOL:id==='spa-forest-bath'?SPA_ONSEN:GARDEN_BATHS.find(b=>b.seat.id===id)
// A margin inside the actual (sometimes concave) shore keeps the head and
// shoulders clear of the rockwork. The large pool also has steps at its end.
export function insideBath(pool,x,z){
 x-=pool.x;z-=pool.z
 if(pool.round)return (x/(pool.rx-.52))**2+(z/(pool.rz-.52))**2<=1
 if(!pool.outline)return Math.abs(x)<pool.rx-.5&&z>1.94-pool.rz&&z<pool.rz-.55
 let inside=false
 const pts=pool.outline
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){
  const [a,b]=pts[j],[c,d]=pts[i],dx=c-a,dz=d-b
  if((b>z)!==(d>z)&&x<a+dx*(z-b)/dz)inside=!inside
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  if((x-a-dx*t)**2+(z-b-dz*t)**2<.58**2)return false
 }
 return inside
}
function clearWater(pool,a,b){
 const steps=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.09)
 for(let i=1;i<=steps;i++)if(!insideBath(pool,mix(a.x,b.x,i/steps),mix(a.z,b.z,i/steps)))return false
 return true
}
// Remember only turns which cannot be skipped on the way back to the step.
function wade(w,pose,dt,input){
 const pool=w.pool
 let {x,z,rotation}=w.last
 const home=w.route[0]
 let dx=input?.x||0,dz=input?.z||0
 if(w.returning){
  const goal=w.route.at(-1)
  dx=goal.x-x;dz=goal.z-z
  if(Math.hypot(dx,dz)<.004&&w.route.length>1)w.route.pop()
 }
 const distance=Math.hypot(dx,dz),step=Math.min(distance,dt*(w.returning?1.85:1.24))
 let moved=false
 if(distance>.003&&step>0){
  const tx=x+step*dx/distance,tz=z+step*dz/distance
  const next=[{x:tx,z:tz},{x:tx,z},{x,z:tz}].find(p=>Math.hypot(p.x-x,p.z-z)>.0001&&insideBath(pool,p.x,p.z))
  if(next){
   const desired=Math.atan2(x-next.x,z-next.z)
   rotation+=Math.atan2(Math.sin(desired-rotation),Math.cos(desired-rotation))*Math.min(1,dt*10)
   if(!w.returning){
    if(!clearWater(pool,w.route.at(-1),next))w.route.push({x,z})
    while(w.route.length>1&&clearWater(pool,w.route.at(-2),next))w.route.pop()
   }
   x=next.x;z=next.z;moved=true
  }
 }
 const back=w.returning&&w.route.length===1&&Math.hypot(x-home.x,z-home.z)<.005
 if(back)rotation+=Math.atan2(Math.sin(pose.rotation-rotation),Math.cos(pose.rotation-rotation))*Math.min(1,dt*9)
 w.stride=Math.min(1,Math.max(0,w.stride+dt*(moved?3:-2.2)))
 w.last={...pose,x,z,rotation,walking:moved,amount:1-w.stride,bathFeet:1-w.stride,
  y:mix(pose.y,pose.y-.235,w.stride)}
 return back&&!w.stride&&Math.cos(pose.rotation-rotation)>.998
}
export function requestSpaReturn(seating,exit=false){
 if(!seating?.spaWater)return false
 const w=seating.spaWater
 if(!w.returning){w.returning=true;w.returnElapsed=0;w.from=w.last?{...w.last}:null}
 w.exit=w.exit||exit;return true
}
export function advanceSpaWater(seating,pose,dt,input){
 if(seating?.seat?.bathing&&seating.phase==='seated'&&!seating.spaWater&&input&&Math.hypot(input.x,input.z)>.08){
  const pool=basinFor(seating.seat.id)
  if(pool)seating.spaWater={mode:'free',pool,route:[{x:pose.x,z:pose.z}],last:pose,stride:0,elapsed:0}
 }
 const w=seating?.spaWater;if(!w||seating.phase!=='seated')return {pose,exit:false}
 const step=Math.max(0,Math.min(.1,dt));w.elapsed+=step
 if(w.mode==='free'){
  if(wade(w,pose,step,input)){
   delete seating.spaWater
   return {pose,exit:w.exit}
  }
  return {pose:w.last,exit:false}
 }
 let target=spaPoolPose(w.mode,w.elapsed)
 if(w.returning){w.from??={...target};w.returnElapsed+=step;const t=Math.min(1,w.returnElapsed/3),smooth=t*t*(3-2*t);target={...pose};for(const k of ['x','y','z','amount','recline'])target[k]=mix(w.from[k]||0,pose[k]||0,smooth);target.rotation=w.from.rotation+Math.atan2(Math.sin(pose.rotation-w.from.rotation),Math.cos(pose.rotation-w.from.rotation))*smooth;target.bathing=true;if(t===1){const exit=w.exit;delete seating.spaWater;return {pose,exit}}}
 else{const t=Math.min(1,w.elapsed/2),smooth=t*t*(3-2*t);for(const k of ['x','z','y','amount','recline'])target[k]=mix(pose[k]||0,target[k]||0,smooth)
 target.rotation=pose.rotation+Math.atan2(Math.sin(target.rotation-pose.rotation),Math.cos(target.rotation-pose.rotation))*smooth}
 w.last=target;return {pose:{...pose,...target},exit:false}
}
