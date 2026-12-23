import React,{useMemo,useRef} from 'react'
import {Color,Vector2} from 'three'
import {useFrame} from '@react-three/fiber'
import StaticBatch from '../StaticBatch.jsx'
import {SKY_LEVEL} from './atlas.js'
import VoyageNature from '../VoyageNature.jsx'
import {palms,huts} from './routes.js'
import {Skiff} from './Expedition.jsx'
import {Ball,Box,Post,Ring,Rod} from './Workshop.jsx'

const row=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const timber=['#835d42','#947053','#856349','#a27b57','#705540'],salt='#ddc9a6'
function Sand({time}){
 return <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,26]}>
  <planeGeometry args={[56,52]}/>
  <shaderMaterial uniforms={{light:{value:time==='night'?.19:time==='evening'?.59:1}}} vertexShader="varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
   fragmentShader={`uniform float light; varying vec2 v;
   float speck(vec2 p){return fract(41792.68*sin(dot(p,vec2(32.43,76.21))));}
   void main(){
    float dist=26.-v.y;
    float bank=dist-.35*sin(.62*v.x)-.19*sin(1.46*v.x);
    float grain=speck(floor(v*53.))-.5;
    vec3 tint=mix(vec3(.39,.24,.113),vec3(.72,.516,.318),smoothstep(.0,1.61,bank+.14*grain));
    tint+=vec3(grain*.056+.017*sin(v.x*.5+dist*17.+2.*sin(v.x*1.3)));
    float rut=abs(v.x-.68*sin(.48*dist));
    tint*=.91+.1*(1.-smoothstep(.5,2.,rut));
    gl_FragColor=vec4(tint*light,1.);
    #include <colorspace_fragment>
   }`}/>
 </mesh>
}
const vertex=`
 uniform float t,roughSea;
 varying vec3 p;
 float swell(vec2 a){
  return .065*sin(a.x*.39+t*1.2)+.035*sin(a.y*1.6-t*1.36)+.019*cos(a.x*1.32+a.y*1.1-t*2.);
 }
 void main(){
  p=position;
  p.y+=swell(p.xz)*roughSea;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`
const fragment=`
 uniform float t,twilight,exposure;
 uniform vec3 horizon;
 uniform vec2 boat;
 // A submerged silhouette, refracted by the short ripples. The sky and
 // highlights reflect over it, so the bill never projects out of the water.
 float marlin(vec2 uv,float wave){
  float a=t*.27;
  vec2 head=normalize(vec2(8.*cos(a),-3.*sin(a)));
  vec2 d=uv-boat-vec2(8.*sin(a),-7.+3.*cos(a));
  float x=dot(head,d);
  float y=dot(vec2(-head.y,head.x),d)+wave*.032;
  y+=sin(3.8*t+x)*.16*(1.-smoothstep(-2.,-.4,x));
  float body=length(vec2((x-.09)*.52,y*2.24));
  float bill=length(vec2((x-1.98)*.83,y*19.));
  float tail=length(vec2((x+1.81+abs(y)*.85)*6.3,y*1.18));
  float fins=length(vec2((x-.27+abs(y))*7.,y*1.07));
  return (1.-smoothstep(.68,1.32,min(min(body,bill),min(tail,fins))))*smoothstep(20.,33.,-boat.y);
 }
 varying vec3 p;
 void main(){
  vec2 uv=p.xz;
  float shoal=1.-smoothstep(-55.,0.,p.z+1.75*sin(p.x*.19));
  vec3 sea=mix(vec3(.018,.47,.389),vec3(.007,.159,.257),smoothstep(.0,.36,shoal));
  sea=mix(sea,vec3(.003,.024,.095),smoothstep(.29,1.,shoal));
  float waves=sin(uv.x*1.8+sin(uv.y*3.4-t)*1.8+t)+sin(uv.y*6.-2.*t+sin(uv.x*.89));
  float grain=sin(uv.y*19.+2.*waves+sin(uv.x*6.+t));
  vec3 eye=normalize(cameraPosition-vec3(p.x,p.y+${SKY_LEVEL}.,p.z));
  float path=exp(-12.*abs(eye.x-.445+.07*waves));
  float glitter=smoothstep(1.6,2.9,waves+grain);
  float shine=pow(1.-abs(eye.y),5.);
  vec3 c=sea*(1.+.061*waves+.036*grain);
  if(boat.y< -20.&&distance(boat,uv)<17.)c*=1.-.73*marlin(uv,waves);
  c=mix(c,horizon,.47*shine);
  c+=vec3(.68,.92,1.)*.31*glitter;
  c+=mix(vec3(1.,.88,.61),vec3(1.,.48,.15),twilight)*path*(.04+.31*glitter+pow(max(.0,.5+.5*grain),8.))*(.3+shine);
  float wash=sin(p.z*4.7+sin(p.x*.66)-t*1.69);
  c=mix(c,vec3(.82,.96,.93),smoothstep(-3.2,.0,p.z)*smoothstep(.4,1.,wash+.19*grain));
  c=mix(c*exposure,horizon,smoothstep(53.,112.,distance(cameraPosition.xz,p.xz)));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`
function Ocean({time,weather,player}){
 const uniforms=useMemo(()=>({
  boat:{value:new Vector2()},t:{value:0},roughSea:{value:weather==='rain'?1.48:1},
  twilight:{value:time==='evening'?1:0},exposure:{value:({night:.108,evening:.64,morning:.86})[time]||1},
  horizon:{value:new Color('#a1c5d8')}
 }),[time,weather])
 useFrame(({clock,scene})=>{
  uniforms.t.value=clock.elapsedTime
  uniforms.boat.value.set(player.current.x,player.current.z)
  if(scene?.fog)uniforms.horizon.value.copy(scene.fog.color)
 })
 return <mesh userData={{noCameraCollision:true}}>
  <planeGeometry args={[400,300,208,194]} onUpdate={geo=>{
   if(!geo.userData.flat){geo.rotateX(-Math.PI/2);geo.translate(0,-.26,-148);geo.userData.flat=true}
  }}/>
  <shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment}/>
 </mesh>
}
function Offshore({player}){
 const turtle=useRef(),school=useRef()
 useFrame(({clock})=>{
  const t=clock.elapsedTime,{x,z}=player.current
  const b=t%24,c=t%15
  turtle.current.visible=z< -16&&b<12
  turtle.current.position.set(x-8+b,-.39+.27*Math.sin(b*.26),z-5+Math.sin(t*.53))
  for(const k of [-1,1])turtle.current.children[k<0?2:3].rotation.x=k*.6*Math.sin(3*t)
  school.current.visible=z< -21&&c<4.6
  school.current.children.forEach((fish,i)=>{
   const d=c-i*.19
   fish.position.set(x+8-d*5.5,-.34+1.23*Math.sin(d*2.16),z-6-i*.71)
   fish.rotation.z=-.53*Math.cos(d*2.16)
  })
 })
 return <>
  <group ref={turtle}>
   <Ball r={1} s={[.65,.27,.46]} c="#56644a"/><Ball p={[.6,0,0]} r={.19} c="#909e66"/>
   {[-1,1].map(k=><Ball key={k} p={[.12,0,k*.55]} r={1} s={[.14,.067,.45]} rot={[0,-k*.5,0]} c="#718854"/>)}
   {row(5,i=><Ball key={i} r={.116} s={[1,.31,1]} p={[.31*Math.sin(i*1.26),.234,.19*Math.cos(i*1.26)]} c="#968961"/>)}
  </group>
  <group ref={school}>{row(8,i=><group key={i}>
   <Ball r={.1} s={[2.8,1,1]} c="#8fbec5"/>
   <Ball r={.12} s={[.92,.18,3.6]} c="#b7e5ee"/>
   <Post p={[.26,0,0]} rot={[0,0,1.57]} r={.02} b={.13} h={.23} c="#73a7bf"/>
  </group>)}</group>
 </>
}
function Cottage({bounds,index,lit}){
 const [x,z,w,d]=bounds,paint=['#678984','#baa67a','#b48469','#78928a'][index%4]
 return <group name={'building:hut-'+index} position={[x,0,z]}>
  <Box p={[0,1.51,0]} s={[w,3.02,d]} c={paint}/>
  {row(15,i=><Box key={i} p={[0,.19*i+.15,-d/2]} s={[w,.19,.076]} c={i%6===1?'#98765b':paint}/>)}
  <Box p={[0,1.17,-d/2-.09]} s={[1.31,2.34,.15]} c={timber[4]}/>
  {[-1,1].map(k=><group key={k}>
   <group position={[k*w*.31,1.59,-d/2-.11]}>
    <Box s={[1.21,1.27,.15]} c={salt}/>
    <Box p={[0,0,-.1]} s={[1.05,1.1,.07]} c={lit?'#ffc276':'#36413c'} m={lit?'lit':undefined}/>
    {row(4,i=><Box key={i} p={[0,i*.284-.39,-.16]} rot={[-.4,0,0]} s={[1.08,.124,.075]} c={paint}/>)}
   </group>
   <group position={[k*w*.265,3.33,0]} rotation={[0,0,-k*.32]}>
    <Box s={[w*.61,.18,d+.78]} c="#725042"/>
    {row(17,i=><Box key={i} p={[0,.11,(i-8)*d/16]} s={[w*.614,.09,.067]} c={timber[i%5]}/>)}
   </group>
   <Post p={[k*(w*.5-.11),1.56,-d/2-.1]} h={3.16} c={timber[2]}/>
  </group>)}
 </group>
}
export default function Caribbean({time,weather,player}){
 const lit=time==='evening'||time==='night'
 return <>
 <Ocean time={time} weather={weather} player={player}/><Offshore player={player}/>
 <VoyageNature model="CoconutPalm" plants={palms.map(([x,z],i)=>[x,0,z,i*1.86,.89+.19*(i%4)])}/>
 <StaticBatch revision={time}>
  <Box p={[0,-.613,26]} s={[56,1.2,52]} c="#ad865e"/>
  <Sand time={time}/>
  {row(63,i=><Ball key={i} p={[Math.cos(i*3.78)*(3.2+(i%15)*.87),.002,1+i%11*.7]} r={.062+i%4*.027} s={[1.17,.29,.89]} c={i%3?'#af936d':'#e3d5b9'}/> )}
  {row(42,i=><Ball key={i} r={1} p={[i*1.32-27,-.61,.46]} s={[2.16,.58,1.42+.51*Math.sin(i*.4)]} c={i%2?'#dbc692':'#e4ca99'}/>)}
  {huts.map((b,i)=><Cottage key={i} index={i} bounds={b} lit={lit}/>)}
  {row(40,i=><Box key={i} p={[0,-.053,-.34*i+.47]} s={[2.65+.077*Math.sin(i),.136,.317]} rot={[0,.009*Math.sin(i*12),0]} c={timber[i%5]}/>)}
  {[-1,1].map(k=><group key={k}>
   <Box p={[k,-.25,-6.18]} s={[.19,.27,13.1]} c={timber[0]}/>
   {row(6,i=><group key={i} position={[1.31*k,0,-.41-i*2.48]}>
    <Post r={.103} b={.143} h={1.93} c={timber[4]} n={9}/>
    {[0,1,2].map(j=><Ring key={j} p={[0,.67+.045*j,0]} r={.114} w={.029} c="#b0966b"/>)}
    {i<5&&!(k===1&&i===4)&&<><Rod a={[0,.69,0]} b={[0,.36,-1.22]} r={.024} c={salt}/><Rod a={[0,.69,-2.48]} b={[0,.36,-1.22]} r={.024} c={salt}/></>}
   </group>)}
  </group>)}
  {row(8,i=><group key={i} name={'fixture:crate-'+i} position={[5.05+(i%3)*.96,.345+.69*Math.floor(i/3),2.48]} rotation={[0,.048*Math.sin(3.4*i),0]}>
   <Box s={[.83,.66,.91]} c={timber[i%5]}/>
   {[-1,1].map(k=><Box key={k} p={[k*.34,0,0]} s={[.1,.69,.94]} c="#543827"/>)}
  </group>)}
  {row(6,i=><Ring key={i} p={[5,.06+i*.065,1.13]} r={.47} w={.048} c="#c1a36e"/>)}
  {row(5,i=><group key={i} position={[4.48+i*.74,.14,-.2]}><Ball r={.24} c={i%2?'#b85834':salt}/><Post r={.055} h={.71} c={timber[0]}/></group>)}
  {[-14,13].map(k=><group key={k} position={[k,-.27,-3]} rotation={[0,1.32,0]}><Skiff/></group>)}
 </StaticBatch>
 </>
}
