export const SPRING_TEA={x:16.15,z:2.2,rect:[15.65,16.65,1.8,2.6],approach:{x:16.15,z:1,level:-5.2}}
export const SPRING_TOWELS={x:23,z:-.7,approach:{x:23,z:.35,level:-5.2}}
// A visit is transient; no private account data is added for a towel animation.
export const springVisit={stored:false,returned:false,dryStarted:null}
export function beginSpringVisit(){springVisit.stored=true;springVisit.returned=false;springVisit.dryStarted=null}
export function leaveSpringVisit(now=Date.now()){springVisit.dryStarted=now}
export function springDryProgress(now=Date.now()){
 if(springVisit.dryStarted===null)return null
 const t=(now-springVisit.dryStarted)/3200
 if(t<0||t>=1)return null
 return t
}
