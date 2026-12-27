import {Color,Float32BufferAttribute,PlaneGeometry} from 'three'
import {meadowHeight} from './meadowLayout.js'
import {ALLEY_APPROACH,ALLEY_BOUNDS} from './villageLayout.js'
import {filmGround} from './filmAlley/places.js'

// Keep the two-metre field grid, but never interpolate a hillside triangle
// across a paved edge. The narrow bank east of the road rises in just 2.55 m.
function grid(from,to,edges){
 const points=new Set(edges.filter(n=>n>from&&n<to))
 for(let n=from;n<=to;n+=2)points.add(n)
 return [...points].sort((a,b)=>a-b)
}
const paving=[ALLEY_APPROACH,ALLEY_BOUNDS,filmGround]
const xs=grid(-110,110,[...paving.flatMap(r=>r.slice(0,2)),...[.5,1,1.5,2].map(d=>ALLEY_APPROACH[1]+d)])
const zs=grid(32,242,paving.flatMap(r=>r.slice(2)))

export function meadowGeometry(tint){
 const g=new PlaneGeometry(220,210,xs.length-1,zs.length-1)
 const {position,uv}=g.attributes,base=new Color(tint),colors=[]
 let i=0
 for(const z of zs)for(const x of xs){
  position.setXYZ(i,x,meadowHeight(x,z)-.015,z)
  uv.setXY(i,(x+110)/220,(242-z)/210)
  const k=.5+.25*Math.sin(x*.31+z*.19)+.25*Math.sin(z*.62-x*.13),light=.86+k*.22
  colors.push(base.r*light,base.g*light,base.b*light)
  i++
 }
 g.setAttribute('color',new Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}
