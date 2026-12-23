import React,{useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import {DoubleSide,MathUtils} from 'three'
import {lockHint,passage} from './discoveries.js'

export function Inspect({item,children,turn=item.turn||0}){
 return <group name={item.name} position={[item.x,0,item.z]} rotation={[0,turn,0]}
  onClick={e=>{e.stopPropagation();window.dispatchEvent(new CustomEvent('dream-object',{detail:item.id}))}}>
  {children}
 </group>
}
// A single lensed disc keeps the void readable at grazing angles, without a
// screen copy or an extra render pass for each portal.
export function Threshold({item,state}){
 const disc=useRef(),locked=!!lockHint(item.id,state)
 const uniforms=React.useMemo(()=>({t:{value:0},closed:{value:0},pulse:{value:0}}),[])
 useFrame(({clock},dt)=>{
  const open=passage.opening===item.id
  uniforms.t.value=clock.elapsedTime*(locked?.22:.8)
  uniforms.closed.value=+locked
  uniforms.pulse.value=MathUtils.damp(uniforms.pulse.value,open?1:0,6,dt)
  disc.current.scale.setScalar(1+uniforms.pulse.value*.32)
 })
 return <group position={[0,1.38,.08]}>
  <mesh ref={disc}>
   <planeGeometry args={[3.48,3.48]}/>
   <shaderMaterial uniforms={uniforms} transparent depthWrite={false} side={DoubleSide} toneMapped={false}
    vertexShader="varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
    fragmentShader={`varying vec2 v;uniform float t,closed,pulse;
     void main(){
      vec2 p=mat2(.985,-.172,.172,.985)*v;
      float r=length(p),a=atan(p.y,p.x);
      float warp=pow(max(.0,1.-abs(p.x)*1.48),1.45);
      float belt=abs(p.y-(p.y>0.? .51:-.48)*warp);
      float ring=exp(-abs(r-.437)*73.);
      float mist=exp(-abs(r-.475)*11.);
      float swirl=.66+.17*sin(8.*a+47.*r-t*2.)+.17*sin(14.*a-83.*r+t*4.);
      float light=exp(-belt*23.)*smoothstep(.38,.46,r)*(1.-smoothstep(.6,.99,r));
      float glow=ring+mist*swirl+.56*light+.47*exp(-belt*99.)*smoothstep(.42,.46,r);
      vec3 c=mix(vec3(.68,.42,.99),vec3(1.,.59,.21),.52+.45*cos(a-t*.6));
      c=mix(c,vec3(.26,.36,.42),closed);
      vec3 rgb=vec3(.004,.003,.012)+c*glow*(1.4+pulse)+vec3(.75,.7,.52)*ring;
      float alpha=max(1.-smoothstep(.421,.47,r),min(1.,glow*2.35))*(1.-smoothstep(.89,1.,r));
      gl_FragColor=vec4(rgb,alpha);
      #include <colorspace_fragment>
     }`}/>
  </mesh>
  {!locked&&<pointLight position={[0,0,.64]} color="#ffc793" intensity={2.3} distance={3.6}/>}
 </group>
}
