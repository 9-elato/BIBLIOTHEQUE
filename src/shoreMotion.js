import {seaSwell} from './oceanGeometry.js'
import {MathUtils,Vector3} from 'three'
import {BEACH,CAMP_SCALE,SEA_LEVEL,SHORE_STOPS} from './seaWalk.js'

const [dock,tent,van]=SHORE_STOPS
const {cos,sin,PI}=Math
export function createShoreMotion(){
 return {phase:0,row:0,stroke:0,recline:0,sight:0,eye:new Vector3(),aim:new Vector3()}
}

// A closed route, tangent to the open end of the pier. The bow always faces
// the tangent and the rower faces aft. A rest stroke eases both oars clear.
export function ferryPose(m,dt,time,aboard,rowing){
 const delta=Math.min(dt,.08)
 m.row=MathUtils.damp(m.row,rowing?1:0,4,delta)
 if(!aboard)m.phase=m.stroke=0
 else{
  m.stroke+=delta*m.row*3.45
  m.phase=(m.phase+delta*m.row*(.168+.036*sin(m.stroke)))%(2*PI)
 }
 const a=m.phase,x=dock.tx-18*sin(a),z=dock.tz-17*(1-cos(a))
 const swell=seaSwell(x,z,time)
 return {x,y:SEA_LEVEL+swell,z,yaw:Math.atan2(18*cos(a),17*sin(a)),
  pitch:.023*cos(time*1.27),roll:.029*sin(time*.95),
  sweep:.33*sin(m.stroke)*m.row,dip:.035+m.row*(.22+.216*cos(m.stroke))}
}

export function boardFerry(m,boat,avatar,pose,camera){
 const {dip,sweep}=boat
 const shaft=.72*cos(dip)
 pose.current={amount:.84,arts:{kind:'rowing',reach:.99-shaft*cos(sweep),raise:.403+.72*sin(dip),forward:.42+shaft*sin(sweep),step:0}}
 avatar.position.set(0,.337,.14).applyEuler(boat.rotation).add(boat.position)
 avatar.rotation.copy(boat.rotation)
 avatar.rotation.y+=PI
 avatar.rotation.x=-boat.pitch+.075*sin(m.stroke)*m.row
 avatar.rotation.z=-boat.roll
 const d=Math.max(1,Math.min(1.75,.94/camera.aspect))
 const angle=m.sight*1.43
 m.eye.set(3.45*cos(angle)*d,2.92*d,5.96*d-3.49*m.sight)
 m.aim.set(0,.83,-1.15)
 if(m.sight>.001){
  m.eye.lerp(m.aim.set(0,1.71,-.64),m.sight)
  m.aim.set(0,.83,-1.15-7*m.sight)
 }
 for(const v of [m.eye,m.aim])v.applyAxisAngle(vertical,boat.yaw).add(boat.position)
 camera.position.copy(m.eye)
 camera.lookAt(m.aim)
}
const vertical=new Vector3(0,1,0)
export function campPose(m,camper,avatar,pose,camera){
 const {tx:x,tz:z}=camper?van:tent
 const base=BEACH.y+CAMP_SCALE*(camper?.998:.223),r=m.recline
 const depth=CAMP_SCALE*(camper?1.97:1.2)-.62
 avatar.position.set(x,base+.09+r*.375,z-depth+r*.27)
 avatar.rotation.set((camper?.18:.16)*(1-r)+1.39*r,0,0,'YXZ')
 pose.current={amount:1-r*.76,privateRelax:r,recline:r*1.39,transport:r>.1?'bed':null}
 const d=Math.max(1,Math.min(1.58,.95/camera.aspect))
 m.eye.set(x+(camper?-.96:1.06)*(1-.45*r),base+1.49+r*.61,z-(depth+5.18*d-1.86*r))
 m.aim.set(x,base+.69-.18*r,z-depth+.28+.91*r)
 m.eye.lerp(look.set(x,base+1.29-r*.43,z-depth-.82),m.sight)
 m.aim.lerp(look.set(x+(camper?-1:1),base+.44,z-10),m.sight)
 camera.position.copy(m.eye);camera.lookAt(m.aim)
}
const look=new Vector3()
