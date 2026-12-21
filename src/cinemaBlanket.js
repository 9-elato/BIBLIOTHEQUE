import {daybedHeight,DAYBED_QUILT_TOP} from './daybedContact.js'
import {BLANKETS} from './blanketStyles.js'
import {isFoxFamily,isDogFamily,isGhostFamily} from './avatarCharacters.js'
import {BufferGeometry,Float32BufferAttribute,Matrix4,Vector3} from 'three'
import {clothThickness} from './clothThickness.js'
import bookbarQuilt from './generated/bookbarQuilt.json' with {type:'json'}
// Fit once in avatar space. Conservatively rasterize the body's front surface;
// the fitted cloth follows the same recline transform as the body afterwards.
export function fitCinemaBlanket(model,inverse,character,profile='cinema',seatProfile=profile){
 const padded=profile==='bookbar',lying=profile==='lying',cut=BLANKETS[profile]||BLANKETS.cinema
 const nx=padded?bookbarQuilt.nx:24,ny=padded?bookbarQuilt.ny:18
 const half=(isGhostFamily(character)?.65:isFoxFamily(character)?.53:.57)+cut.width
 const top=profile==='cinema-snack'?.32:isDogFamily(character)?.67:padded&&isGhostFamily(character)?.56:.61,bottom=-cut.depth
 // Below the toes, roll the edge down to the support instead of leaving
 // an open arch at the foot of the bed. Z is height once the body reclines.
 const support=lying?(seatProfile==='bed'?daybedHeight(Math.PI/2,character)-DAYBED_QUILT_TOP:
  isGhostFamily(character)?.52:isDogFamily(character)?.387:.43):0
 const z=new Float32Array((nx+1)*(ny+1)),positions=[],indices=[],uv=[]
 // Anchor the centre over the knees and let the edges hang. The mattress
 // supports the long sleeping quilt once the body turns horizontal.
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const u=Math.abs(i*2/nx-1),t=j/ny
  z[j*(nx+1)+i]=(lying?.29+.13*Math.sin(t*Math.PI)-.17*t:.16+.49*t*t)-cut.fall*u**3
 }
 const matrix=new Matrix4(),v=new Vector3()
 model.updateWorldMatrix(true,true)
 model.traverse(mesh=>{
  if(!mesh.isMesh||!mesh.visible)return
  let node=mesh;while(node&&node!==model){if(/arm|forepaw|plume|tail|football/i.test(node.name))return;node=node.parent}
  matrix.multiplyMatrices(inverse,mesh.matrixWorld)
  const attr=mesh.geometry.attributes.position,verts=new Float32Array(attr.count*3)
  for(let i=0;i<attr.count;i++){v.fromBufferAttribute(attr,i).applyMatrix4(matrix);v.toArray(verts,i*3)}
  const index=mesh.geometry.index,count=index?.count||attr.count
  for(let k=0;k<count;k+=3){
   const a=(index?index.getX(k):k)*3,b=(index?index.getX(k+1):k+1)*3,c=(index?index.getX(k+2):k+2)*3
   const ax=verts[a],ay=verts[a+1],bx=verts[b],by=verts[b+1],cx=verts[c],cy=verts[c+1]
   const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(det)<1e-9)continue
   const loX=Math.max(0,Math.ceil((Math.min(ax,bx,cx)+half)/(2*half)*nx)),hiX=Math.min(nx,Math.floor((Math.max(ax,bx,cx)+half)/(2*half)*nx))
   const loY=Math.max(0,Math.ceil((top-Math.max(ay,by,cy))/(top-bottom)*ny)),hiY=Math.min(ny,Math.floor((top-Math.min(ay,by,cy))/(top-bottom)*ny))
   for(let j=loY;j<=hiY;j++)for(let i=loX;i<=hiX;i++){
    const x=-half+2*half*i/nx,y=top-(top-bottom)*j/ny,u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det,w=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det
    if(u>=-1e-6&&w>=-1e-6&&u+w<=1.000001)z[j*(nx+1)+i]=Math.max(z[j*(nx+1)+i],u*verts[a+2]+w*verts[b+2]+(1-u-w)*verts[c+2])
   }
  }
 })
 // A one-cell envelope and 5 cm clearance protect curved surfaces between samples.
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  let front=z[j*(nx+1)+i]
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)if(j+dj>=0&&j+dj<=ny&&i+di>=0&&i+di<=nx)front=Math.max(front,z[(j+dj)*(nx+1)+i+di])
  // On the fireplace sofas, drape in front of the rolled arms, not through them.
  const edge=Math.abs(i*2/nx-1)
  const fold=padded?bookbarQuilt.folds[j*(nx+1)+i]:(.008+cut.fall*.143*edge)*Math.sin(i*1.6+j*.3)**2
  const y=top-(top-bottom)*j/ny
  const tuck=lying?Math.max(0,Math.min(1,(-y-.12)/(cut.depth-.12))):0
  const drape=Math.max(profile==='lounge'||padded?.42:0,front+(padded?.075:.05)+fold)
  const close=tuck*tuck*(3-2*tuck)
  positions.push(-half+2*half*i/nx,y,drape*(1-close)+(.025-support)*close)
  uv.push(i/nx,j/ny)
  if(i<nx&&j<ny){const a=j*(nx+1)+i;indices.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
 }
 const source=new BufferGeometry();source.setAttribute('position',new Float32BufferAttribute(positions,3));source.setAttribute('uv',new Float32BufferAttribute(uv,2));source.setIndex(indices);source.computeVertexNormals()
 const result=clothThickness(source,padded?bookbarQuilt.thickness:cut.thickness);source.dispose();return result
}
