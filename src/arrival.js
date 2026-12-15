export const HALL=[0,5.5,0,0]
export function lastVisit(storage){
 try{
  const {x,z,level,yaw,bodyYaw}=JSON.parse(storage.getItem('mll-last-visit')||'null')
  if([x,z,level,yaw,bodyYaw].every(Number.isFinite)&&Math.abs(x)<2000&&Math.abs(z)<2000&&Math.abs(level)<30)return [x,z,level,yaw,bodyYaw]
 }catch{}
 return HALL
}
export function arrivalStep(run,dt,door){
 const step=Math.max(0,Math.min(.55,dt))
 // Pause on the garden landing until the actual two-leaf door has cleared the path.
 run.t=Math.min(5.8,(run.t||0)+step)
 if(run.t>=2.5&&door.amount<.99)run.t=2.5
 const t=run.t,u=Math.min(1,t/2.5),v=Math.max(0,(t-2.5)/3.3)
 const z=23-8.6*u-8.9*v
 return {z,open:t>1.9,finished:t>=5.8,camera:[2.5*(1-u)**2,2.4+4.2*(1-u)**2,z+3.3+6*(1-u)**2],target:[0,1.3+2.8*(1-u),z-2.8]}
}
