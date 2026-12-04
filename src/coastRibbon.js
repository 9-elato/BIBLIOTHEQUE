import * as THREE from 'three'
import {VERANDA_INLET,STUDY_INLET} from './coastTerrainMath.js'

// Follow the actual cut-outs in the ground, including their vertical side banks.
// Shared corner rows close the former holes between north/west cliffs and inlets.
export const SHORE_RIM=[[-38,34],[-38,-34],[VERANDA_INLET[0],-34],
 [VERANDA_INLET[0],VERANDA_INLET[3]],[VERANDA_INLET[1],VERANDA_INLET[3]],
 [STUDY_INLET[0],STUDY_INLET[3]],[STUDY_INLET[1],STUDY_INLET[3]],
 [STUDY_INLET[1],-34],[120,-34]]
const smooth=t=>t*t*(3-2*t)
export function coastRibbonGeometry(grass,snow=false){
 const normals=SHORE_RIM.slice(1).map(([x,z],i)=>{const [px,pz]=SHORE_RIM[i],l=Math.hypot(x-px,z-pz);return [(z-pz)/l,-(x-px)/l]})
 const offsets=SHORE_RIM.map((_,i)=>{
  const a=normals[Math.max(0,i-1)],b=normals[Math.min(i,normals.length-1)],dot=1+a[0]*b[0]+a[1]*b[1]
  return [(a[0]+b[0])/dot,(a[1]+b[1])/dot]
 })
 const rows=[]
 for(let i=0;i<SHORE_RIM.length-1;i++){
  const a=SHORE_RIM[i],b=SHORE_RIM[i+1],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.8)
  for(let j=0;j<count;j++){const f=j/count;rows.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,...offsets[i].map((n,k)=>n+(offsets[i+1][k]-n)*f)])}
 }
 rows.push([...SHORE_RIM.at(-1),...offsets.at(-1)])
 const p=[],colors=[],indices=[],steps=20,top=new THREE.Color(snow?'#e3ebe7':grass),stone=new THREE.Color('#858675'),wet=new THREE.Color('#535f59')
 rows.forEach(([x,z,nx,nz],i)=>{
  // Keep the window's central sea corridor open; broader erosion outside the bay.
  const outside=Math.max(0,-24-x,x-7.8),width=1.6+9.4*smooth(Math.min(1,outside/16))
  for(let j=0;j<=steps;j++){
   const t=j/steps,erosion=Math.sin(x*.71+z*.43)*.14*Math.sin(Math.PI*t)
   p.push(x+nx*(width*t+erosion),-.07-7.28*smooth(t),z+nz*(width*t+erosion))
   const c=top.clone().lerp(stone,smooth(Math.min(1,t/.55))).lerp(wet,smooth(Math.max(0,(t-.68)/.32)))
   c.multiplyScalar(1+.025*Math.sin(x*2+z*1.3)*Math.sin(Math.PI*t));colors.push(c.r,c.g,c.b)
   if(i&&j){const d=i*(steps+1)+j,a=d-steps-2;indices.push(a,d,a+1,a,d-1,d)}
  }
 })
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();return g
}
