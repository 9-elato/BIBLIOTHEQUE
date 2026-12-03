// Static, shallow tailoring: preserve the perimeter and underside used by seat physics.
export function cushionDimple(geometry,size,depth=.018){
 const [w,h,d]=size,p=geometry.attributes.position,amount=Math.min(Math.max(depth,0),h*.08)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const edgeX=Math.max(0,1-(x/(w*.48))**2),edgeZ=Math.max(0,1-(z/(d*.48))**2)
  const top=Math.max(0,Math.min(1,(y/h-.1)/.35))
  p.setY(i,y-amount*edgeX**2*edgeZ**2*top)
 }
 p.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere()
 return geometry
}
