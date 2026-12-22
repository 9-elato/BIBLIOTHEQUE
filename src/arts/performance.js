import {COURSES,station} from './plan.js'
import {EXERCISES,artsSnapshot,appendRecord} from './collection.js'
let live=null
const subs=new Set()
export const performanceSnapshot=()=>live
export const subscribePerformance=fn=>{subs.add(fn);return()=>subs.delete(fn)}
function update(next){live=next;subs.forEach(fn=>fn());return live}
export const stopPerformance=()=>update(null)
export function startPerformance(kind,course=0,now=performance.now()){
 const at=station(kind)
 if(!at||!Object.hasOwn(EXERCISES,kind)||!COURSES[course])return
 const beat=kind==='dance'?artsSnapshot().music==='minuet'?.6:.5:kind==='barre'?.625:kind==='weights'?.55:kind==='stretch'?.9:.75
 return update({...at,kind,beat,course,start:now,last:now,step:0,score:0,tapped:-1,feedback:'',duration:beat*(kind==='dance'?24:16)})
}
export const seconds=(live,now=performance.now())=>Math.max(0,(now-live.start)*.001)
export function tapBeat(session,now){
 const beat=seconds(session,now)/session.beat,n=Math.round(beat)
 if(n<1||n>16||n===session.tapped||Math.abs(n-beat)>.3)return session
 return {...session,hits:[...session.hits||[],n],score:session.score+1,tapped:n,feedback:'좋아요'}
}
export function playAction(lane,now=performance.now()){
 if(!live||live.finished)return
 if(live.kind==='barre')update(tapBeat(live,now))
 else if(live.kind==='climb'){
  const correct=COURSES[live.course].route[live.step]===lane
  update(correct?{...live,step:live.step+1,last:now,feedback:'한 칸 올랐어요'}:{...live,feedback:'빛나는 돌의 위치를 확인하세요'})
 }
}
export function finishIfDue(now=performance.now()){
 if(!live||live.finished)return
 const {kind,course,step,score,duration}=live
 if(kind==='climb'?step!==COURSES[course].route.length||now-live.last<680:seconds(live,now)<duration+.24)return
 const detail=Math.round(seconds(live,now))+'초'+(kind==='climb'?' · '+COURSES[course].name+' 완등':kind==='barre'?' · '+score+'/16박':'')
 update({...live,finished:true,feedback:detail})
 const routines={dance:['전진','옆걸음','모으기','후진','옆걸음','모으기'],barre:['플리에','다리 들기','도약','회전'],weights:['무릎 굽히기','들어 올리기'],pilates:['무릎 접기','다리 뻗기'],stretch:['왼쪽으로','오른쪽으로'],yoga:['호흡','상체 기울이기','중심으로','팔 펴기']}
 const routine=routines[kind]||[]
 const steps=kind==='climb'?COURSES[course].route.map(n=>['왼쪽','가운데','오른쪽'][n]+' 홀드'):
  Array.from({length:kind==='dance'?24:16},(_,i)=>routine[(kind==='barre'?Math.floor(i/4):i)%routine.length]+(kind==='barre'?(live.hits?.includes(i+1)?' · 성공':' · 놓침'):''))
 appendRecord('sessions',EXERCISES[kind],detail,{},steps)
}
// A song can also be started at the gramophone or wardrobe. Cross the
// distance during the first and last measure without moving the navigation anchor.
export function stagePose(session,now,player){
 const pose=movementPose(session,now)
 pose.x+=session.x
 pose.z+=session.z
 if(session.kind==='dance'&&player){
  const beat=seconds(session,now)/session.beat
  const t=Math.max(0,Math.min(1,beat/3,(24-beat)/3))
  const center=t*t*(3-2*t)
  pose.x=player.x+(pose.x-player.x)*center
  pose.z=player.z+(pose.z-player.z)*center
  pose.y*=center
  pose.turn+=Math.atan2(Math.sin(player.bodyYaw),Math.cos(player.bodyYaw))*(1-center)
 }
 return pose
}

export function movementPose(session,now){
 const {kind,beat,course,step,last}=session,elapsed=seconds(session,now)
 const phase=elapsed/beat*Math.PI,wave=Math.sin(phase),slow=Math.sin(phase/3),lift=(1-Math.cos(phase))/2
 const p={kind,x:0,y:.064,z:0,turn:0,roll:0,lean:0,amount:0,reach:.52,raise:.88,forward:.22,step:0}
 if(session.finished&&kind!=='climb')return p
 if(kind==='dance'){
  // Eight three-beat measures. Ease into the first step and return to
  // the mark on both feet, facing the same way, before the final rest.
  const beats=Math.min(24,elapsed/beat)
  const edge=Math.min(1,beats,24-beats),weight=edge*edge*(3-2*edge)
  const turn=2*Math.PI*(beats-Math.sin(beats*Math.PI/12)*12/Math.PI)/12
  const step=wave*weight,sway=Math.sin(phase*2/3)*weight
  Object.assign(p,{
   x:.64*Math.sin(turn),z:.49*(1-Math.cos(turn)),turn,
   roll:.062*sway,lean:.026*step,y:.035+.029*step*step,
   step,reach:.47+.1*weight,raise:.66+.29*weight+.075*sway,
   forward:.22+.11*weight,flourish:weight*Math.cos(phase/3)
  })
 }
 if(kind==='barre'){
  const figure=Math.floor(elapsed/(4*beat))%4
  Object.assign(p,{amount:figure===0?.45*lift:0,step:figure===1?lift:0,raise:.8+.65*lift,turn:figure===3?(phase-12*Math.PI)/2:0,roll:figure===1?-.22*lift:0,y:figure===2?.36*lift:.045})
 }
 if(kind==='yoga')Object.assign(p,{turn:Math.PI,lean:.21*slow,raise:1.25+.32*slow,reach:.31,roll:Math.sin(phase/4)*.21})
 if(kind==='stretch')Object.assign(p,{turn:Math.PI,roll:slow*.47,reach:.64,raise:1.24+.15*slow})
 if(kind==='pilates')Object.assign(p,{turn:-Math.PI/2,z:1.37,x:.37*slow,y:.59,lean:.52+.38*slow,amount:.74,forward:.59,reach:.32})
 if(kind==='weights')Object.assign(p,{turn:Math.PI,raise:.89+.55*lift,reach:.47,forward:.37,amount:.13*(1-lift)})
 if(kind==='climb'){
  const lane=i=>i<0?0:(COURSES[course].route[i]-1)*1.4
  const u=Math.min(1,(now-last)/470),t=u*u*(3-2*u)
  Object.assign(p,{y:.07+Math.max(0,step-1+t)*.51,z:-.32,x:step?lane(step-2)*(1-t)+lane(step-1)*t:0,raise:1.29,forward:.55,reach:.35,step:Math.sin(t*Math.PI)*(step%2?1:-1)})
 }
 return p
}
