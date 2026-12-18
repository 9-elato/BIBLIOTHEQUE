// World metres. Each shoreline starts at its shallow north landing. The same
// samples drive the Blender stonework, water, walkable shore and printed plan.
export const BATH_GARDEN=[5,28,27,45]
// Stone paths open onto one central landing and a loop around the herb bath.
export const gardenPaths=[
 [[19,27],[18.5,29.37],[13.22,30.14],[8.54,30.58]],
 [[18.5,29.37],[22.44,29.61],[25.15,30.36]],
 [[13.22,30.14],[13.25,33.73],[14.59,36.87],[11.65,37.97]],
 [[22.44,29.61],[22.09,34.2],[21.79,36.9],[20.42,37.57],[14.59,36.87]],
]
const contours={
 brook:[[0,-1],[.52,-.82],[.98,-.42],[.78,.03],[.91,.54],[.52,.9],[-.2,1],[-.46,.63],[-.92,.36],[-.98,-.36],[-.65,-.84]],
 milk:[[0,-1],[.73,-.94],[.96,-.66],[.99,.36],[.72,.86],[.03,.95],[-.6,.78],[-.96,.56],[-.96,-.54],[-.63,-.86]],
 herb:[[0,-1],[.59,-.88],[.94,-.57],[.95,.18],[.66,.87],[.21,.95],[-.21,.49],[-.72,.64],[-.99,.17],[-.79,-.53],[-.33,-.75]],
 bloom:[[0,-1],[.41,-.7],[.89,-.67],[.99,-.24],[.75,.12],[.87,.52],[.55,.93],[.04,.82],[-.41,.99],[-.82,.77],[-.77,.29],[-1,-.08],[-.84,-.54],[-.42,-.62]],
 dusk:[[0,-1],[.63,-.74],[.96,-.22],[.85,.41],[.43,.87],[-.15,1],[-.91,.69],[-.52,.26],[-.39,-.16],[-.64,-.69]],
}
function shore(key,rx,rz){
 const points=contours[key],n=points.length
 return points.flatMap((p,i)=>Array.from({length:6},(_,step)=>{
  const t=step/6
  return p.map((b,k)=>{
   const a=points[(i+n-1)%n][k],c=points[(i+1)%n][k],d=points[(i+2)%n][k]
   return (k?rz:rx)*(b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a))))
  })
 }))
}
const sites={
 brook:[8.54,34.28,2.36,2.57],milk:[11.65,41.18,3.25,2.08],
 herb:[18.5,32.63,3.02,2.12],bloom:[20.42,41.05,2.77,2.35],dusk:[25.15,34.38,2.05,2.89],
}
export function bathFootprint(id){
 const [x,z,rx,rz]=sites[id],outline=shore(id,rx,rz)
 const xs=outline.map(p=>p[0]+x),zs=outline.map(p=>p[1]+z)
 return {x,z,rx,rz,outline,barrier:[Math.min(...xs)-.5,Math.max(...xs)+.5,Math.min(...zs)-.5,Math.max(...zs)+.5]}
}
// Lowland birches, a red maple, clipped pines and mossy rock groups.
// Keep the two transverse paths open for walking between neighbouring baths.
export const groves=[
 [6.3,28.8,1.12],[9.7,28.5,.87],[13.56,28.18,1.05],[11.48,32.65,.65],[12.37,35.61,.65],
 [23.56,34.58,.67],[26.05,28.68,1.21],[17.12,35.41,.78],[20.35,35.98,.68],
 [6.53,40.2,.98],[7.66,43.66,1.18],[15.91,41.67,1.09],[17.75,44.05,.95],[23.84,43.83,.84],
 [25.6,40.08,1.26],[27.16,37.33,.66],[5.75,37.27,.65],
]
export function nearShore(x,z,pool,radius){
 const points=pool.outline
 x-=pool.x;z-=pool.z
 let inside=false
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [a,b]=points[j],[c,d]=points[i]
  if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))inside=!inside
  const dx=c-a,dz=d-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  if((x-a-dx*t)**2+(z-b-dz*t)**2<(radius+.41)**2)return true
 }
 return inside
}
