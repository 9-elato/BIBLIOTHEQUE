import {CatmullRomCurve3,Vector3} from 'three'
import {beacons,sandFloor} from './terrain.js'

// This loop passes each thumper on the outer flank and threads between crags.
// Arc length keeps the saddle speed and spacing of the body rings constant.
const path=new CatmullRomCurve3([
 [-10,37],[-13,17],[-10,-7],[-11,-32],[-5,-48],[4,-50],[10,-37],
 [8,-16],[13,4],[9,19],[7,32],[4,44],[-3,48]
].map(([x,z])=>new Vector3(x,0,z)),true)
path.arcLengthDivisions=800
export const wormLength=path.getLength()
const unit=d=>((d%wormLength)+wormLength)%wormLength/wormLength
export const wormStops=beacons.map(([x,z])=>{
 let nearest=Infinity,stop=0
 for(let d=0;d<wormLength;d+=.25){
  const p=path.getPointAt(unit(d)),gap=Math.hypot(p.x-x,p.z-z)
  if(gap<nearest){nearest=gap;stop=d}
 }
 return stop
})
export function wormPoint(d,p=new Vector3()){
 path.getPointAt(unit(d),p)
 p.y=sandFloor(p.x,p.z)
 return p
}
