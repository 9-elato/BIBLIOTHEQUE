// Fit the Blender throw to the private chair's arm (x=.48..68, top=.925).
// Keep the hanging edge outside the arm even after adding cloth thickness.
export function fitPrivateThrow(geometry){
 const p=geometry.getAttribute('position')
 for(let i=0;i<p.count;i++){
  const x=.2+(p.getX(i)-.22)*1.16,z=p.getZ(i)
  const y=x<.72?.98+.006*Math.sin(z*24):Math.max(.34,p.getY(i)+.045)
  p.setXYZ(i,x,y,z)
 }
 p.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingBox();return geometry
}
export const PRIVATE_LAP_WIDTH_SCALE=.62
