import {BufferGeometry,Float32BufferAttribute} from 'three'
// Roof and wall are a single folded surface with continuous sky coordinates.
export const ATTIC_WINDOW={x:-4.05,bottom:1.36,eave:4.499,highX:-.5,highY:7.235,back:-.4,front:5.9}
export function atticWindowGeometry(){
 const w=ATTIC_WINDOW,g=new BufferGeometry()
 g.setAttribute('position',new Float32BufferAttribute([
  w.x,w.bottom,w.back,w.x,w.eave,w.back,w.highX,w.highY,w.back,
  w.x,w.bottom,w.front,w.x,w.eave,w.front,w.highX,w.highY,w.front,
 ],3))
 g.setAttribute('uv',new Float32BufferAttribute([0,0,.4,0,1,0,0,1,.4,1,1,1],2))
 g.setIndex([0,1,3,3,1,4,1,2,4,4,2,5]);g.computeVertexNormals();return g
}
