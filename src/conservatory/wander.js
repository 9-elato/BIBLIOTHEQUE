// Home ranges are inset from the walkable edge of the planted beds. The
// larger clearances include a swinging tail, not just the body's centre.
export const ranges={
 // west, east, north, south, pace, personal space
 giant:[33.56,35.68,-46.59,-46.01,.45,2.66],
 drink:[28.69,35.11,-36.26,-35.97,.73,2.46],
 runners:[28.69,35.1,-40.01,-39.59,1.33,2.49],
 moss:[12.32,14.1,-45.42,-43.32,.26,1.04],
 coil:[15.42,16.79,-35.24,-32.99,.57,.99]
}
// The same XYZ points build each sloping branch and support the feet.
// The first segment is a run over turf before the climb.
export const boughs={
 twin:[[28.4,.24,-37.81],[30.63,.24,-38.01],[33.39,1.12,-37.92],[35.43,1.29,-38.11]],
 gecko:[[14.51,.23,-46.3],[15.62,.23,-45.18],[16.13,1.34,-44.04],[16.23,2.32,-43.96],[17,2.93,-44.12]],
 lunar:[[14.8,.23,-47.64],[13.31,.23,-47.02],[12.38,1.83,-47.16],[12.37,2.12,-45.48]],
 crown:[[12.28,.24,-33.1],[12.73,.24,-34.91],[12.85,1.18,-36.6],[14.08,2.61,-36.69],[14.8,2.71,-35.44]]
}
export function newWalker(id){
 const branch=boughs[id],bounds=ranges[id]
 const [x,h,z]=branch?.[0]||[bounds[0],.24,bounds[2]]
 return {id,x,z,h,yaw:0,slope:0,phase:0,wait:0,speed:0,index:0,sign:1,goal:null,seed:id.charCodeAt(0)*83+id.length}
}
const random=s=>((s.seed=Math.imul(s.seed,1664525)+1013904223>>>0)/4294967296)
function target(s){
 const path=boughs[s.id]
 if(path){
  if(s.index===path.length-1)s.sign=-1
  if(!s.index)s.sign=1
  s.index+=s.sign
  return path[s.index]
 }
 const [l,r,n,b]=ranges[s.id]
 const split=s.x<(l+r)/2
 return [l+(split?.61:0)*(r-l)+.39*(r-l)*random(s),.24,n+(b-n)*random(s)]
}
export function roam(s,player,elapsed){
 const dt=Math.min(.1,elapsed),bounds=ranges[s.id]
 const pace=bounds?.[4]??(s.id==='twin'?.98:.39),space=bounds?.[5]??(s.id==='twin'?2.1:.86)
 if(!s.goal)s.goal=target(s)
 const [x,h,z]=s.goal,dx=x-s.x,dz=z-s.z,dh=h-s.h,d=Math.hypot(dx,dz,dh)
 const turn=Math.atan2(-dz,dx)-s.yaw,angle=Math.atan2(Math.sin(turn),Math.cos(turn))
 const close=Math.hypot(player.x-s.x,player.z-s.z)<space+1.42
 const approaching=(player.x-s.x)*dx+(player.z-s.z)*dz>0
 const avoid=close&&approaching&&!!bounds
 if(avoid&&s.wait<=0){
  s.goal=[(bounds[0]+bounds[1])*.5,.24,(bounds[2]+bounds[3])*.5]
  s.wait=.36
 }
 const moving=s.wait<=0&&!avoid&&Math.abs(angle)<.42
 if(s.wait<=0){
  s.yaw+=Math.sign(angle)*Math.min(Math.abs(angle),dt*(pace>.41?2.88:1.98))
  s.slope+=(Math.atan2(dh,Math.hypot(dx,dz))-s.slope)*Math.min(1,dt*6)
 }else s.wait-=dt
 s.speed+=(moving?pace*(close?.65:1)-s.speed:-s.speed)*Math.min(1,dt*6)
 const stride=moving?Math.min(d,s.speed*dt):0
 if(d>.001){
  s.x+=stride*dx/d;s.z+=stride*dz/d;s.h+=stride*dh/d
  s.phase+=stride
 }
 if(d<=.015&&!avoid){
  s.goal=null;s.wait=random(s)*1.13+(boughs[s.id]&&s.index!==0?.13:.48)
 }
 return s
}
