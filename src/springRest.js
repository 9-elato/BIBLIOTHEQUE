export const SPRING_TEA={x:16.15,z:2.2,rect:[15.65,16.65,1.8,2.6],approach:{x:16.15,z:1,level:-5.2}}
export const SPRING_TOWELS={x:15.1,z:-.7,approach:{x:15.1,z:.35,level:-5.2}}
export const SPRING_HERB={name:'레몬밤 허브차',color:'#b6af6b',note:'은은한 풀 향과 감귤을 떠올리는 향의 따뜻한 차'}
export const SPRING_CUP_SHELF={position:[16.15,1.08,1.98],size:[.68,.06,.34],cup:[16.15,1.115,1.98]}
export const SPRING_DROP_TIMES=[0,.05,.12,.22,.36,.53,.75,1.03,1.39,1.85,2.42,3.1]
export function springDropFrame(age){
 if(age<0||age>.65)return {visible:false,fall:0,opacity:0}
 return {visible:true,fall:.35*age+1.8*age*age,opacity:.48*(1-age/.65)}
}
export const springTea={stage:'shelf',started:0}
export function springTeaAction(action,now=Date.now()){
 const next=action==='lift'&&springTea.stage==='shelf'?'lifting':action==='sip'&&springTea.stage==='ready'?'sipping':action==='place'&&springTea.stage==='ready'?'placing':null
 if(next){springTea.stage=next;springTea.started=now}
 return springTea.stage
}
export function advanceSpringTea(now=Date.now()){
 const duration=springTea.stage==='sipping'?2400:800
 if(['lifting','placing','sipping'].includes(springTea.stage)&&now-springTea.started>=duration)springTea.stage=springTea.stage==='placing'?'shelf':'ready'
 return springTea.stage
}
export function restSpringCup(){springTea.stage='shelf';springTea.started=0}
export function springCupShelfBlend(stage,elapsed){
 const t=Math.max(0,Math.min(1,elapsed/.8)),smooth=t*t*(3-2*t)
 return stage==='lifting'?1-smooth:stage==='placing'?smooth:stage==='shelf'?1:0
}
// A visit is transient; no private account data is added for a towel animation.
export const springVisit={stored:false,returned:false,dryStarted:null}
export function beginSpringVisit(){springVisit.stored=true;springVisit.dryStarted=null}
export function toggleSpringTowel(){if(springVisit.stored)springVisit.returned=true;springVisit.stored=!springVisit.stored;return springVisit.stored}
export function leaveSpringVisit(now=Date.now()){springVisit.dryStarted=now}
export function springDryProgress(now=Date.now()){
 if(springVisit.dryStarted===null)return null
 const t=(now-springVisit.dryStarted)/3200
 if(t<0||t>=1)return null
 return t
}
