import {BufferGeometry,Color,Float32BufferAttribute} from 'three'
import {STATION} from '../transportLayout.js'

// Adjacent stones use the same pair of edge points on each bend. This avoids
// overlapping, coplanar boxes and keeps the outside of a turn closed.
export function pathSections(n,curve,width,step){
 return Array.from({length:n+1},(_,i)=>{
  const t=i-.5
  return {x:curve(t),z:t*step,a:Math.atan((curve(t+1)-curve(t-1))/(2*step)),r:width*(.94+.107*Math.sin(.41*t))/2}
 })
}

// Pass between the flowerbed and the station. End perpendicular to the
// platform, with the last edge exactly on the seam, clear of its markers.
const radius=1.1,corner=STATION.x+radius,edge=STATION.rect[2]
export const stationWalk=[
 ...Array.from({length:8},(_,i)=>({x:corner*i/8,z:edge-radius,a:-Math.PI/2,r:.67})),
 ...Array.from({length:5},(_,i)=>{
  const a=(i-4)*Math.PI/8
  return {x:corner-radius*Math.cos(a),z:edge+radius*Math.sin(a),a,r:.67}
 })
]
export function atFork(z){return Math.abs(z-stationWalk[0].z)<1.25}

export function pathGeometry(sections,wet,mainStart){
 const positions=[],colors=[],c=new Color()
 const point=({x,z,a},offset,y)=>[x+Math.cos(a)*offset,y,z-Math.sin(a)*offset]
 function face(a,b,d,e,tint){
  c.set(tint)
  for(const v of [a,d,b,b,d,e]){positions.push(...v);colors.push(c.r,c.g,c.b)}
 }
 for(let i=0;i<sections.length-1;i++){
  const s=sections[i],t=sections[i+1],h=.018
  face(point(s,-s.r,h),point(s,s.r,h),point(t,-t.r,h),point(t,t.r,h),wet?'#928d7f':['#dec9ab','#d7c5ab','#d3bea3','#cbb596'][i%4])
  for(const sign of [-1,1]){
   const inner=p=>sign*p.r,outer=p=>sign*(p.r+.13)
   const z=point(s,inner(s),0)[2]
   const crossing=(mainStart!==undefined&&sign===-1&&atFork(z+mainStart))||(sections===stationWalk&&s.x> -2.5)
   const curb=crossing?h:.034
   const start=sign===1?s:t,end=sign===1?t:s
   const at=(offset,y)=>[point(start,offset(start),y),point(end,offset(end),y)]
   const [a,b]=at(inner,h),[u,v]=at(inner,curb),[l,r]=at(outer,curb),[p,q]=at(outer,-.108)
   if(curb>h)face(a,u,b,v,'#906e56')
   face(u,l,v,r,curb===h?'#d3bea3':i%3?'#ae8566':'#c09470')
   face(l,p,r,q,'#906e56')
  }
 }
 const g=new BufferGeometry()
 g.setAttribute('position',new Float32BufferAttribute(positions,3))
 g.setAttribute('color',new Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}
