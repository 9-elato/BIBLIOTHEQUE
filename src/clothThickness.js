import {BufferGeometry,Float32BufferAttribute} from 'three'
// Close the perimeter of the existing Blender cloth without cloth simulation.
// Vertex UV seams are welded only for boundary detection, never for shading.
export function clothThickness(source,thickness=.018){
 const g=source.index?source.toNonIndexed():source,p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv
 const positions=[],normals=[],texcoords=[],edges=new Map()
 const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(6)).join(',')
 const vertex=(i,side,normal)=>{
  const xyz=[p.getX(i),p.getY(i),p.getZ(i)],nn=[n.getX(i),n.getY(i),n.getZ(i)]
  positions.push(...xyz.map((v,j)=>v+nn[j]*side*thickness/2));normals.push(...(normal||nn.map(v=>v*side)));texcoords.push(uv?.getX(i)||0,uv?.getY(i)||0)
 }
 for(let i=0;i<p.count;i+=3){
  for(const j of [i,i+1,i+2])vertex(j,1)
  for(const j of [i+2,i+1,i])vertex(j,-1)
  for(const [a,b] of [[i,i+1],[i+1,i+2],[i+2,i]]){const k=[key(a),key(b)].sort().join('|'),e=edges.get(k);if(e)e.count++;else edges.set(k,{a,b,count:1})}
 }
 for(const {a,b,count} of edges.values())if(count===1){
  const dx=p.getX(b)-p.getX(a),dy=p.getY(b)-p.getY(a),dz=p.getZ(b)-p.getZ(a),nx=n.getX(a),ny=n.getY(a),nz=n.getZ(a)
  const normal=[dy*nz-dz*ny,dz*nx-dx*nz,dx*ny-dy*nx],len=Math.hypot(...normal)||1;normal.forEach((v,i)=>normal[i]=v/len)
  for(const [i,s] of [[a,1],[a,-1],[b,-1],[a,1],[b,-1],[b,1]])vertex(i,s,normal)
 }
 const result=new BufferGeometry();result.setAttribute('position',new Float32BufferAttribute(positions,3));result.setAttribute('normal',new Float32BufferAttribute(normals,3));result.setAttribute('uv',new Float32BufferAttribute(texcoords,2));result.computeBoundingBox();result.computeBoundingSphere()
 if(g!==source)g.dispose();return result
}
