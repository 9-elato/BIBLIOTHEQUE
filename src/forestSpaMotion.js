import {spaPoolPose} from './forestSpaLayout.js'
// Updated without rerendering the water meshes while the swimmer moves.
export const waterPosition={x:0,z:0}
const mix=(a,b,t)=>a+(b-a)*t
export function requestSpaReturn(seating,exit=false){
 if(!seating?.spaWater)return false
 const w=seating.spaWater
 if(!w.returning){w.returning=true;w.returnElapsed=0;w.from=w.last?{...w.last}:null}
 w.exit=w.exit||exit;return true
}
export function advanceSpaWater(seating,pose,dt){
 const w=seating?.spaWater;if(!w||seating.phase!=='seated')return {pose,exit:false}
 const step=Math.max(0,Math.min(.1,dt));w.elapsed+=step
 let target=spaPoolPose(w.mode,w.elapsed)
 if(w.returning){w.from??={...target};w.returnElapsed+=step;const t=Math.min(1,w.returnElapsed/3),smooth=t*t*(3-2*t);target={...pose};for(const k of ['x','y','z','amount','recline'])target[k]=mix(w.from[k]||0,pose[k]||0,smooth);target.rotation=w.from.rotation+Math.atan2(Math.sin(pose.rotation-w.from.rotation),Math.cos(pose.rotation-w.from.rotation))*smooth;target.bathing=true;if(t===1){const exit=w.exit;delete seating.spaWater;return {pose,exit}}}
 else{const t=Math.min(1,w.elapsed/2),smooth=t*t*(3-2*t);for(const k of ['x','z','y','amount','recline'])target[k]=mix(pose[k]||0,target[k]||0,smooth)
 target.rotation=pose.rotation+Math.atan2(Math.sin(target.rotation-pose.rotation),Math.cos(target.rotation-pose.rotation))*smooth}
 w.last=target;return {pose:{...pose,...target},exit:false}
}
