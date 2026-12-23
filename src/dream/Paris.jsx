import React,{useMemo} from 'react'
import {CanvasTexture,SRGBColorSpace,Vector2} from 'three'
import {SKY_LEVEL} from './atlas.js'
import VoyageNature from '../VoyageNature.jsx'
import {bookcases,lamps,parisBlocks,shops} from './routes.js'
import StaticBatch from '../StaticBatch.jsx'
import {Ball,Box,Post,Ring,Rod,Table,Book,wood,cream,gold} from './Workshop.jsx'

const row=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const iron='#2d3332',pine='#304a40',wine='#92302c',pale='#c5b8a4',amber='#ffcf80'
const limestone=['#a9937e','#a1978a','#a89f8e','#908576','#b5a28b']
const binding=['#764232','#4a5947','#986445','#654a3a','#572c2d','#454554']
const stoneShader=`
 uniform vec2 lamps[8];
 uniform float light,wet,day;
 varying vec2 xz;
 float hash(vec2 a){return fract(43758.5453*sin(dot(a,vec2(53.13,67.8))));}
 void main(){
  vec2 uv=xz*vec2(1.86,3.2);
  uv.x+=.51*mod(floor(uv.y),2.);
  vec2 p=abs(fract(uv)-.5);
  float grit=hash(floor(xz*40.));
  float h=hash(floor(uv));
  float seam=smoothstep(.39,.51,max(p.x,p.y)+.078*min(p.x,p.y));
  vec3 base=vec3(.294,.285,.287)*(.61+.4*h+.1*grit)*(1.-seam*.53)*day;
  vec3 lamp=vec3(1.,.52,.137);
  for(int i=0;i<8;i++){
   vec2 delta=lamps[i]-xz;
   base+=lamp*light*.34/(1.+dot(delta,delta)*.54);
   vec2 reflection=mix(lamps[i],cameraPosition.xz,3.1/(3.1+max(.4,cameraPosition.y-${SKY_LEVEL}.)));
   vec2 axis=normalize(cameraPosition.xz-lamps[i]+vec2(.00001));
   vec2 d=xz-reflection;
   float side=dot(d,vec2(axis.y,-axis.x))+.24*(h-.5);
   float shine=exp(-side*side*4.6-.23*pow(abs(dot(d,axis)),2.));
   base+=lamp*wet*light*shine*(.25+grit*.76+h*.52)*(1.-seam*.82);
  }
  gl_FragColor=vec4(base,1.);
  #include <colorspace_fragment>
 }`
function Paving({lit,wet,time}){
 const uniforms=useMemo(()=>({lamps:{value:lamps.map(([x,z])=>new Vector2(x,z))},
  light:{value:lit?1:.08},day:{value:time==='night'?.13:lit?.39:.94},wet:{value:wet?1:.11}}),[lit,wet,time])
 return <mesh rotation={[-Math.PI/2,0,0]} receiveShadow>
  <planeGeometry args={[60,60]}/><shaderMaterial uniforms={uniforms} vertexShader="varying vec2 xz; void main(){xz=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}" fragmentShader={stoneShader}/>
 </mesh>
}
function Sign({p,label,w=2,poster=false}){
 const texture=useMemo(()=>{
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=poster?640:134
  const ctx=canvas.getContext('2d')
  ctx.fillStyle=poster?'#e1c495':pine;ctx.fillRect(0,0,512,canvas.height)
  ctx.strokeStyle=ctx.fillStyle=poster?'#732e25':'#edca87'
  ctx.lineWidth=7;ctx.strokeRect(11,11,490,canvas.height-22)
  ctx.textAlign='center';ctx.font='bold 62px Georgia';ctx.fillText(label,256,91,458)
  if(poster){
   ctx.font='italic 36px Georgia';ctx.fillText('Paris  ·  1832',256,154)
   for(let j=0;j<18;j++)ctx.fillRect(48,201+j*22,j%5===4?246:415,6)
  }
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace
  return map
 },[label,poster])
 React.useEffect(()=>()=>texture?.dispose(),[texture])
 return <mesh position={p}><boxGeometry args={[w,w*(poster?1.25:.261),.06]}/><meshStandardMaterial map={texture} color={texture?'white':pine}/></mesh>
}
function Building({bounds,index,lit}){
 const [x,z,w,d,n]=bounds,front=z<-21,width=front?w:d
 const paint=limestone[index%5],cols=Math.max(2,Math.round(width/2.5))
 return <group name={'building:paris-'+index} position={[x,0,z]} rotation={[0,front?0:x<0?Math.PI/2:-Math.PI/2,0]}>
  <Box p={[0,n*1.48,0]} s={[width,n*2.96,front?d:w]} c={paint}/>
  <Box p={[0,n*2.96+.48,0]} s={[width+.23,1,front?d+.22:w+.22]} c="#534c49"/>
  <group position={[0,0,(front?d:w)/2]}>
   {row(n,y=><group key={y} position={[0,y*2.96,0]}>
    <Box p={[0,2.92,0]} s={[width+.12,.14,.43]} c={pale}/>
    {row(cols,i=><group key={i} position={[(i+.5-cols*.5)*width/cols,1.55,0]}>
     <Box s={[1.28,1.96,.21]} c="#564137"/>
     <Box p={[0,0,.13]} s={[1.1,1.73,.08]} c={lit&&(i+index+y)%3===1?amber:'#37413f'} m={lit&&(i+index+y)%3===1?'lit':undefined}/>
     <Box p={[0,0,.2]} s={[.081,1.77,.07]} c={pine}/>
     <Box p={[0,.25,.2]} s={[1.12,.07,.07]} c={pine}/>
     {[-1,1].map(k=><Box key={k} p={[k*.814,0,.08]} s={[.36,1.85,.14]} c={pine}/>)}
     <Box p={[0,-1,.14]} s={[1.54,.14,.38]} c={pale}/>
     {y%2===1&&<group position={[0,-.94,.45]}>
      {y===1&&i%2===0&&<VoyageNature model="BalconyIvy" plants={[[0,.77,.52,0,.97]]}/>}
      <Box s={[1.68,.12,.95]} c={pale}/>
      <Box p={[0,.82,.42]} s={[1.68,.063,.08]} c={iron}/>
      {row(8,j=><Box key={j} p={[j*.22-.77,.42,.42]} s={[.038,.79,.047]} c={iron}/>)}
      {[-1,1].map(k=><Box key={k} p={[k*.77,.82,0]} s={[.07,.068,.91]} c={iron}/>)}
     </group>}
    </group>)}
   </group>)}
   {index%2===0&&<Sign p={[.01,1.48,.32]} label="AVIS" poster w={1.08}/>}
  </group>
 </group>
}
function Lantern({p,lit}){
 return <group name={'fixture:lamp-'+p[0]} position={p}>
  <Post p={[0,1.44,0]} r={.054} b={.091} h={2.89} c={iron}/>
  <Post p={[0,.26,0]} r={.12} b={.24} h={.51} c={iron}/>
  <Post p={[0,3.08,0]} r={.285} b={.185} h={.61} n={4} c={lit?amber:'#bdb39c'} m={lit?'lit':undefined}/>
  <Post p={[0,3.54,0]} r={.05} b={.34} h={.34} n={4} c={iron}/>
  {row(4,i=><group key={i} rotation={[0,i*1.57,0]}><Rod a={[0,2.76,.182]} b={[0,3.38,.291]} r={.019} c={iron}/></group>)}
  <Ball p={[0,3.75,0]} r={.08} c={gold}/>
 </group>
}
function Cafe(){
 return <>
  <group name="fixture:fireplace"><Box p={[-12.4,1.54,5.1]} s={[3.41,3.08,1.02]} c="#56433b"/>
  <Box p={[-12.4,.81,5.69]} s={[2.1,1.62,.24]} c="#392927"/>
  <Box p={[-12.4,1.95,5.69]} s={[3.78,.21,.5]} c="#ac8461"/>
  {row(7,i=><Post key={i} p={[-13+i*.217,.48,5.86]} h={.64+i%3*.29} r={0} b={.21} c={i%2?'#ff9543':'#ffdd82'} m="lit"/>)}
  </group><pointLight position={[-12.4,1.1,6.2]} intensity={6} distance={6} color="#fe9344"/>
  <group name="fixture:cafe-seating" position={[-12.42,0,7.77]}>
   <Table r={1}/><Book open p={[0,.96,0]}/>
   {[-1,1].map(k=><group key={k} position={[1.34*k,0,0]}>
    <Box p={[0,.51,0]} s={[.61,.11,.62]} c={wood}/><Box p={[k*.27,.86,0]} s={[.09,1.12,.62]} c={wood}/>
    {[-1,1].map(j=><Post key={j} p={[0,.24,j*.22]} r={.064} h={.51} c={wood}/>)}
   </group>)}
  </group>
  <group name="fixture:counter" position={[-9,0,13.6]} rotation={[0,Math.PI,0]}>
   <Box p={[0,.56,0]} s={[2.4,1.12,1.43]} c={wood}/>
   {row(6,i=><Post key={i} p={[i*.32-.81,1.31,-.29]} r={.094} b={.121} h={.38} c={i%2?pine:cream}/>)}
   <Sign p={[0,2.58,-1.19]} label="LES AMIS" w={2.84}/>
  </group>
  <group position={[-14.81,2.27,10.6]} rotation={[0,1.57,0]}>
   <Box s={[3.48,2.27,.096]} c={cream}/>
   {row(12,i=><Box key={i} p={[(i%4-1.5)*.71,.69-Math.floor(i/4)*.64,.08]} rot={[0,0,i*2.43]} s={[1.17,.039,.012]} c={i%4?wood:wine}/>)}
   <Sign label="LA PRESSE" p={[2.51,.08,.08]} w={1.05} poster/>
  </group>
 </>
}
function Bindery(){
 return <>
 {bookcases.map(([x,z],i)=><group name={'fixture:bookcase-'+i} key={i} position={[x,0,z]} rotation={[0,-Math.PI/2,0]} scale={[.91,1,1]}>
  <Box p={[0,2,0]} s={[2.49,4,.5]} c={wood}/>
  {row(7,j=><group key={j} position={[0,.22+.54*j,.27]}>
   <Box s={[2.48,.081,.62]} c="#7b5238"/>
   {row(16,k=><Box key={k} p={[-1.086+.145*k,.246,.128]} s={[.13,.34+(k+j)%3*.068,.31]} c={binding[(k*7+j*5+i)%6]}/>)}
  </group>)}
 </group>)}
 <group name="fixture:typesetting" position={[7.81,0,-5.37]}>
  <Box p={[0,.59,0]} s={[4,1.18,.9]} c={wood}/>
  {row(21,i=><Box key={i} p={[-1.83+i*.18,1.22,.1]} s={[.14,.11,.51]} c={i%2?iron:pale}/>)}
  {row(3,i=><Sign key={i} label={['LE LIVRE','PARIS','LIRE'][i]} p={[i*1.2-1.1,2.38,-.31]} w={.93} poster/>)}
 </group>
 </>
}
function Shop({shop}){
 const {id,left,right,north,south,door,side}=shop
 const x=(left+right)/2,z=(north+south)/2,w=right-left,d=south-north
 const facade=side===1?right:left,cafe=id==='cafe'
 return <>
  <group name={'building:'+id}><Box p={[x,.016,z]} s={[w,.032,d]} c="#825f49"/>
  <Box p={[x,4.26,z]} s={[w,.2,d]} c="#73503b"/>
  {[north,south].map(a=><Box key={a} p={[x,2.1,a]} s={[w,4.2,.18]} c="#966958"/>)}
  <Box p={[side===1?left:right,2.1,z]} s={[.21,4.2,d]} c="#896f5d"/>
  {[[north,door-1.31],[door+1.31,south]].map(([a,b])=><group key={a} position={[facade,0,(a+b)/2]} rotation={[0,side*1.57,0]}>
   <Box p={[0,.55,0]} s={[b-a,1.1,.23]} c={pine}/>
   <Box p={[0,2.21,0]} s={[b-a,2.23,.059]} c="#ffcd93" m="glass"/>
   {row(5,i=><Box key={i} p={[(b-a)*(.25*i-.5),2.21,0]} s={[.092,2.32,.18]} c={pine}/>)}
   <Box p={[0,3.84,0]} s={[b-a,1.07,.23]} c={pine}/>
  </group>)}
  <group position={[facade,0,door]} rotation={[0,side*1.57,0]}>
   <Box p={[0,3.86,0]} s={[2.7,1.06,.23]} c={pine}/>
   <Sign p={[0,3.83,.22]} w={3.58} label={cafe?'CAFÉ  ·  ABC':'IMPRIMERIE'}/>
   <Box p={[0,3.21,.63]} rot={[.29,0,0]} s={[4.35,.13,1.35]} c={cafe?wine:'#745537'}/>
  </group>
  </group><pointLight position={[x,2.83,z]} color="#ffb974" intensity={13} distance={7}/>
  <Rod a={[x,4.2,z]} b={[x,2.98,z]} r={.026} c={iron}/><Ball p={[x,2.98,z]} r={.21} c={amber} m="lit"/>
  {cafe?<Cafe/>:<Bindery/>}
 </>
}
function Square(){
 return <>
 <group name="fixture:barricade" position={[-6.9,0,-15.6]}>
  {row(7,i=><group key={i} position={[i*.81-2.5,.49,(i%2)*.65-.39]} rotation={[0,i*.83,.07*i]}>
   <Box s={[1,.97,1]} c={binding[i%5]}/>
   <Box s={[.14,1.02,1.07]} c={wood}/>
  </group>)}
  {row(6,i=><Box key={i} s={[3.5,.23,.34]} p={[-1.41+i*.38,1+i*.11,.18]} rot={[0,.06*i,i%2?.51:-.42]} c={binding[i]}/>)}
  <group position={[-1,1.42,0]} rotation={[0,0,1.21]}><Table r={.86}/></group>
  <Post p={[0,2.52,0]} r={.05} h={5} c={wood}/>
  {row(14,i=><Box key={i} p={[.092+i*.143,4.32-i*.019,Math.sin(i*.58)*.17]} s={[.16,1.25,.09]} c={i%6<3?wine:'#b23832'}/>)}
 </group>
 <group name="building:church" position={[0,0,-21.4]}>
  <Box p={[0,5.22,-2]} s={[11.38,10.5,4.22]} c={pale}/>
  {[-1,1].map(k=><group key={k} position={[4.69*k,0,0]}>
   <Box p={[0,6.26,0]} s={[2.5,12.52,1.54]} c="#958b7d"/>
   <Post p={[0,15.21,0]} r={0} b={1.86} h={5.4} n={8} c="#384149"/>
   <Box p={[0,10.64,.81]} s={[1.09,2.28,.18]} c={iron}/>
   <Post p={[0,10.48,1]} r={.21} b={.54} h={.79} c={gold}/>
   <Box p={[0,12.34,0]} s={[2.88,.4,1.96]} c={pale}/>
  </group>)}
  <Post p={[0,11.41,.1]} r={0} b={4.6} h={3.99} n={4} c="#655e54"/>
  <Box p={[0,2.56,.34]} s={[4.34,4.78,.38]} c="#543629"/>
  {[-1,1].map(k=><group key={k}>
   <Box p={[k,2.68,.54]} s={[1.94,4.12,.05]} c="#664334"/>
   <Ring p={[k*.31,2.37,.61]} r={.15} rot={[0,0,0]} w={.04} c={gold}/>
   {[1.49,3.79].map(y=><Box key={y} p={[k*1.32,y,.58]} s={[1.53,.082,.043]} c={iron}/>)}
   <Box p={[k*2.31,2.68,.41]} s={[.31,5.33,.5]} c="#776556"/>
   {row(5,i=><Box key={i} p={[k*3.52,1.28+i*1.88,.22]} s={[.23,1.77,.55]} c={pale}/>)}
  </group>)}
  {[-1,1].map(k=><Box key={k} p={[k*1.06,5.01,.57]} rot={[0,0,-k*.77]} s={[3.18,.28,.26]} c="#84766b"/>)}
  <group position={[0,8.22,.29]}>
   <Ball r={2.02} s={[1,1,.14]} c={iron}/>
   {row(12,i=><group key={i} rotation={[0,0,i*.524]}>
    <Ball p={[0,1.2,.27]} r={1} s={[.235,.643,.075]} c={['#78aaca','#ae5961',amber][i%3]} m="lit"/>
   </group>)}
   <Ring p={[0,0,.24]} r={1.99} rot={[0,0,0]} w={.14} c={wood}/>
   <Ball p={[0,0,.29]} r={.42} m="lit" c={amber}/>
  </group>
  {row(5,i=><Box key={i} p={[0,.09*i,1.56-i*.27]} s={[6.84-i*.48,.18*(i+1),.51]} c={limestone[i]}/>)}
 </group>
 </>
}
export default function Paris({time,weather}){
 const lit=time==='night'||time==='evening'
 return <>
 <Paving time={time} lit={lit} wet={weather!=='sunny'||time==='evening'}/>
 <StaticBatch revision={time}>
  {parisBlocks.map((bounds,i)=><Building key={i} bounds={bounds} index={i} lit={lit}/>)}
  {lamps.map(([x,z])=><Lantern key={x} p={[x,0,z]} lit={lit}/>)}
  {shops.map(shop=><Shop key={shop.id} shop={shop}/>)}
  {[-7.91,4.19].map((z,j)=><group key={j} position={[j?-.38:1.16,3.21,z]}>
   <Ring r={j?5.15:4.76} arc={Math.PI} rot={[0,0,0]} w={.42} c="#988777"/>
   <Box p={[0,5.26,0]} s={[11.6,.47,.82]} c={pale}/>
   {row(19,i=><Box key={i} p={[(i-9)*.51,5.94,0]} s={[.058,1.14,.058]} c={iron}/>)}
   <Box p={[0,6.46,0]} s={[11.3,.071,.086]} c={iron}/>
  </group>)}
  <Square/>
 </StaticBatch></>
}
