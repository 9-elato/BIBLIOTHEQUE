import {BufferGeometry,Float32BufferAttribute} from 'three'
import parts from './generated/propPrimitives.json' with {type:'json'}
export function propGeometry(kind,args=[]){
 const sourceKey=kind==='sphere'&&args[1]<=12?'sphere_low':kind==='sphere'&&args[1]<=20?'sphere_mid':(kind==='cylinder'&&args[3]<=10)||(kind==='cone'&&args[2]<=10)?'cylinder_low':kind==='cone'?'cylinder':kind
 const source=parts[sourceKey]
 if(!source)throw new Error('Unknown Blender part: '+kind)
 const positions=[],normals=[],uv=[],a=args,TAU=Math.PI*2
 for(let tri=0;tri<(source.index?.length/3??source.position.length/9);tri++){
  const cap=Math.abs(source.normal[(source.index?.[tri*3]??tri*3)*3+1])>.99
  const open=kind==='cone'?a[4]:a[5]
  if((kind==='cylinder'||kind==='cone')&&open&&cap)continue
  for(let j=0;j<3;j++){
   const i=source.index?.[tri*3+j]??tri*3+j,k=i*3;let x=source.position[k],y=source.position[k+1],z=source.position[k+2],nx=source.normal[k],ny=source.normal[k+1],nz=source.normal[k+2],u=source.uv[i*2],v=source.uv[i*2+1]
   if(kind==='box'){x*=a[0]??1;y*=a[1]??1;z*=a[2]??1}
   else if(kind==='plane'){x*=a[0]??1;y*=a[1]??1}
   else if(kind==='sphere'){
    const phi=(a[3]??0)+source.angle[i]/TAU*(a[4]??TAU),theta=(a[5]??0)+Math.acos(Math.max(-1,Math.min(1,y)))/Math.PI*(a[6]??Math.PI),r=a[0]??1
    nx=-Math.cos(phi)*Math.sin(theta);ny=Math.cos(theta);nz=Math.sin(phi)*Math.sin(theta);x=nx*r;y=ny*r;z=nz*r
   }else if(kind==='cylinder'||kind==='cone'){
    const cone=kind==='cone',rt=cone?0:(a[0]??1),rb=cone?(a[0]??1):(a[1]??1),h=(cone?a[1]:a[2])??1,start=(cone?a[5]:a[6])??0,length=(cone?a[6]:a[7])??TAU,theta=start+source.angle[i]/TAU*length,rad=Math.hypot(x,z)*((rt+rb)/2+(rt-rb)*y)
    x=Math.sin(theta)*rad;z=Math.cos(theta)*rad;y*=h
    if(!cap){const slope=(rb-rt)/h,len=Math.hypot(1,slope);nx=Math.sin(theta)/len;ny=slope/len;nz=Math.cos(theta)/len}
   }else if(kind==='torus'){
    const theta=source.angle[i]/TAU*(a[4]??TAU),minor=Math.atan2(z,Math.hypot(x,y)-1),r=a[0]??1,t=a[1]??.4
    nx=Math.cos(theta)*Math.cos(minor);ny=Math.sin(theta)*Math.cos(minor);nz=Math.sin(minor);x=(r+t*Math.cos(minor))*Math.cos(theta);y=(r+t*Math.cos(minor))*Math.sin(theta);z=t*Math.sin(minor)
   }else if(kind==='circle'||kind==='ring'){
    const ring=kind==='ring',rad=ring?(a[0]??.5)+(Math.hypot(x,y)-.5)*2*((a[1]??1)-(a[0]??.5)):Math.hypot(x,y)*(a[0]??1),theta=((ring?a[4]:a[2])??0)+source.angle[i]/TAU*((ring?a[5]:a[3])??TAU)
    x=rad*Math.cos(theta);y=rad*Math.sin(theta);z=0;nx=0;ny=0;nz=1
   }
   positions.push(x,y,z);normals.push(nx,ny,nz);uv.push(u??0,v??0)
  }
 }
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(positions,3));g.setAttribute('normal',new Float32BufferAttribute(normals,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.computeBoundingBox();g.computeBoundingSphere();g.parameters={width:a[0]??1,height:a[1]??1,depth:a[2]??1};g.userData.blenderAsset=kind;return g
}
