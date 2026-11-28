import {BufferGeometry,Float32BufferAttribute} from 'three'
import shells from './generated/furnitureShells.json' with {type:'json'}
export function furnitureShell(size,radius=.035,soft=false){
 if(!Array.isArray(size)||size.length!==3||size.some(n=>!Number.isFinite(n)||n<=0))throw new RangeError('Furniture dimensions must be positive')
 const key=soft?'soft_cushion':'wood_shell',source=shells[key],baseRadius=soft?.22:.035,inner=.5-baseRadius,r=Math.max(.0001,Math.min(radius,...size.map(n=>n*.49)))
 const p=Float32Array.from(source.position)
 for(let i=0;i<p.length;i++){const value=p[i],sign=Math.sign(value);p[i]=sign*(size[i%3]/2-r)+(value-sign*inner)*r/baseRadius}
 const geometry=new BufferGeometry();geometry.setAttribute('position',new Float32BufferAttribute(p,3));geometry.setAttribute('normal',new Float32BufferAttribute(source.normal,3));geometry.setAttribute('uv',new Float32BufferAttribute(source.uv,2));geometry.computeBoundingBox();geometry.computeBoundingSphere();geometry.userData.blenderAsset=key
 return geometry
}
