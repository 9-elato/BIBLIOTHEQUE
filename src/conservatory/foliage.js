import {BufferGeometry,Float32BufferAttribute,Color} from 'three'
import {beds,habitats} from './plan.js'

// The whole understory is a single indexed mesh. Fold each leaf along its
// midrib, with a lighter edge and a tip that can flex independently in wind.
export function foliage(season,night,open){
 const pos=[],rgb=[],weights=[],ix=[]
 let seed=927
 const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647)
 const {cos,sin,PI}=Math, tau=2*PI
 const palette=['#426852','#497761','#72945c','#9fab64','#679678','#789b59','#456449','#427c72']
 if(season==='autumn')palette.splice(2,2,'#c98850','#d5b452')
 const tones=palette.map(c=>new Color(c)),bark=new Color('#725239')
 const blossoms=(night?['#eeeac5','#97d6cb']:['#ceaabd','#eed1ae','#faf4d8','#ab9bcf']).map(c=>new Color(c))
 function v(x,y,z,c,l=1,w=0){
  pos.push(x,y,z);rgb.push(c.r*l,c.g*l,c.b*l);weights.push(w)
  return weights.length-1
 }
 function stem(x,y,z,X,Y,Z,w,c=bark){
  const n=weights.length
  for(let j=0;j<6;j++){
   const dx=cos(tau*j/6)*w,dz=sin(tau*j/6)*w
   v(x+dx,y,z+dz,c,.72);v(X+dx*.76,Y,Z+dz*.76,c)
   const a=n+j*2,b=n+(j+1)%6*2
   ix.push(a,a+1,b,b,a+1,b+1)
  }
 }
 function leaf(x,y,z,a,len,rise,bend,width,c){
  const X=cos(a),Z=sin(a)
  let prev
  for(let k=0;k<=4;k++){
   const t=k/4,f=sin(t*PI),d=width*f*(1.18-t*.4)
   const cx=x+X*t*len,cz=z+Z*t*len,cy=y+rise*t+bend*f
   const n=v(cx-Z*d,cy-d*.33,cz+X*d,c,.63+t*.43,t)
   v(cx,cy,cz,c,1.13+t*.32,t);v(cx+Z*d,cy-d*.27,cz-X*d,c,.57+t*.42,t)
   if(k)for(let j=0;j<2;j++)ix.push(prev+j,n+j,prev+j+1,prev+j+1,n+j,n+j+1)
   prev=n
  }
 }
 function palm(x,y,z,height,r){
  const m=height>1.6
  if(height>.05)stem(x,y,z,x,y+height,z,m?.13:.025)
  const count=m?18:season==='summer'?13:9
  for(let i=0;i<count;i++){
   const a=i*2.4+rnd()*.32,s=(.56+rnd()*.57)*r
   leaf(x,y+height,z,a,s,s*(rnd()*(m?1.2:1.1)-(m?.85:.11)),s*.31,s*(m?.1:.19),tones[Math.floor(rnd()*8)])
  }
 }
 function flower(x,y,z){
  const c=blossoms[Math.floor(rnd()*blossoms.length)]
  stem(x,y-.44,z,x,y,z,.012,tones[0])
  for(let i=0;i<6;i++)leaf(x,y,z,i*tau/6,.125,.083,.014,.059,c)
 }
 function vine(x,y,z,length){
  const count=Math.ceil(length*5),phase=rnd()*6
  let X=x,Z=z,Y=y
  for(let i=1;i<=count;i++){
   const b=x+sin(phase+i*.49)*.12,c=z+cos(phase+i*.57)*.11,h=y-length*i/count
   stem(b,h,c,X,Y,Z,.018,tones[0])
   leaf(b,h,c,phase+i*2.7,.29,-.24,.08,.145,tones[i%6])
   X=b;Y=h;Z=c
  }
 }
 for(const [l,r,n,s] of [...beds,...Object.values(habitats)]){
  const habitat=l>10&&r-l>4
  for(let j=0;j<(r-l)*(s-n)*2;j++){
   const x=l+(r-l)*rnd(),z=n+(s-n)*rnd()
   if(habitat&&Math.min(x-l,r-x,z-n,s-z)>.53)continue
   palm(x,.24,z,0,.39+rnd()*(habitat?.27:.69))
   if(rnd()<(season==='spring'?.71:night?.41:.22))flower(x,.79+rnd()*.41,z)
  }
 }
 for(const [x,z,h] of [[-27.3,-43,5.5],[-27.1,-36,4.3],[-24.46,-46.8,3.4],[-15.6,-37.5,5.8],[-20.1,-48.4,4.7],[-19.2,-31.7,3.4],[-11.26,-47.24,3.49],[-7.64,-33,5.13],[5.43,-48.87,7.38],[-8.75,-37.4,4.3],[2.8,-33.8,3.1],[20.5,-34.8,4.4],[17.42,-47.96,3.6],[15.17,-32.5,2.9],[37.4,-47.2,5.25],[36.84,-37,4.3],[35.15,-32,3.6],[31.52,-48.56,5],[30,-42.05,3.54]]){
  palm(x,.23,z,h,2.38)
  if(x!==-15.6)palm(x,.24,z,h*.6,1.53)
 }
 // Ground cover stays low through the middle of the feeding range.
 for(const [l,r,n,s] of Object.values(habitats)){
  for(let i=0;i<(r-l)*(s-n)*2.9;i++){
   const x=l+.18+rnd()*(r-l-.36),z=n+.18+rnd()*(s-n-.36)
   if(Math.hypot(x-31.92,z+34.95)<1.47||Math.hypot(x-14.55,z+45.33)<1.99)continue
   const hh=.055+.109*rnd()
   for(let j=0;j<4;j++)leaf(x,.24,z,j*1.62+z,.123,hh,.052,.034,tones[(i+j)%8])
  }
 }
 for(let x=-27;x<12;x+=3){
  vine(x,7.38,-49.56,2+rnd()*4)
  if(Math.abs(x)>5.6)vine(x,7.38,-30.79,1.9+rnd()*4)
 }
 for(let x=-10.9;x<12;x+=1.9){
  if(x>3&&x<7)continue
  vine(x,4.6,-43,1.4+rnd()*.8)
  palm(x,6.67,-44.5,.05,.94)
  vine(x,6.69,-44.5,.52+rnd()*.99)
 }
 for(let i=0;i<21;i++){
  if(open&&i>6&&i<14)continue
  vine(-5.33,7.1,-49.68+i*.32,2.57+rnd()*.51)
 }
 // Tree ferns along the bank. The nearer fronds should hang lower than
 // the crowns beyond them, leaving a view between trunks at eye level.
 for(let i=0;i<37;i++){
  const side=i<14?-1:i<28?1:0
  const x=side?12.82+(i%14)*2.18+rnd()*.61:39.64+rnd()*.84
  const z=side?-40.15+side*(10.39+rnd()*.95):-49.76+(i-28)*2.45
  const h=4.23+rnd()*3.92,lean=rnd()*1.33-.66
  stem(x,0,z,x+lean,h,z,.23+rnd()*.19)
  for(let j=0;j<4;j++){
   const a=i+j*1.57,dx=cos(a),dz=sin(a)
   stem(x+dx*1.2,.03,z+dz*1.2,x,1.42,z,.135)
   const X=x+lean+dx*1.17,Z=z+dz*1.17,Y=h-.7+rnd()
   stem(x+lean*.63,h*.62,z,X,Y,Z,.096)
   for(let k=0;k<9;k++)leaf(X,Y,Z,a+k*2.4,1.84+rnd(),rnd()*1.4-1.1,.42,.44,tones[(k+i)%6])
   if(j===0&&i%2)vine(X,Y,Z,1.8+rnd()*1.82)
  }
  palm(x,.18,z,.89+rnd()*1.01,1.93)
  palm(x-.31,.18,z,0,1.44)
 }
 const g=new BufferGeometry()
 g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setAttribute('color',new Float32BufferAttribute(rgb,3))
 g.setAttribute('flex',new Float32BufferAttribute(weights,1));g.setIndex(ix);g.computeVertexNormals()
 return g
}
