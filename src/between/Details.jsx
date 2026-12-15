import React,{useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import {B,Orb,Rod,Hoop,Link,seq,gold,ivory,wood,sage,iron} from '../arts/Decor.jsx'
import {Print} from '../arts/Exhibits.jsx'

export const tap=id=>e=>{e.stopPropagation();window.dispatchEvent(new CustomEvent('between-object',{detail:id}))}
export function Touch({id,children,...props}){
 return <group {...props} userData={{noBatch:true}} onClick={tap(id)}>{children}</group>
}
export function Plaque({p,w,h,text,turn=0,tone=iron,ink=ivory}){
 const map=useMemo(()=>{
  const paper=document.createElement('canvas'),width=768,height=Math.round(width*h/w)
  paper.width=width;paper.height=height
  const c=paper.getContext('2d')
  c.fillStyle=tone;c.fillRect(0,0,width,height);c.strokeStyle='#c3a56e';c.lineWidth=4;c.strokeRect(9,9,width-18,height-18)
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
  const lines=text.split('|'),line=(height-24)/lines.length
  lines.forEach((v,i)=>{c.font='600 '+Math.min(82,line*.57)+'px Georgia, "Malgun Gothic", serif';c.fillText(v,width/2,14+(i+.5)*line,width-64)})
  const m=new T.CanvasTexture(paper);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4
  return m
 },[w,h,text,tone,ink])
 useEffect(()=>()=>map.dispose(),[map])
 return <group position={p} rotation={[0,turn,0]}><B p={[0,0,-.047]} s={[w+.055,h+.055,.08]} c={wood}/>
  <mesh><planeGeometry args={[w,h]}/><meshBasicMaterial map={map} toneMapped={false}/></mesh>
 </group>
}
export function Clock({p,turn=0,size=.35,offset=0,reverse=false,stopped=false}){
 const minute=useRef(),hour=useRef(),second=useRef()
 useFrame(({clock})=>{
  const seconds=stopped?18*3600:Date.now()/1000+offset*60-new Date().getTimezoneOffset()*60
  const t=reverse?-clock.elapsedTime*7:seconds
  second.current.rotation.z=-t*Math.PI/30;minute.current.rotation.z=-t*Math.PI/1800;hour.current.rotation.z=-t*Math.PI/21600
 })
 return <group position={p} rotation={[0,turn,0]} scale={size} userData={{noBatch:true}}>
  <Rod p={[0,0,0]} h={.21} w={1} c={ivory} r={[Math.PI/2,0,0]}/><Hoop p={[0,0,.09]} w={1} t={.105}/>
  {seq(12,i=><group key={i} rotation={[0,0,i*Math.PI/6]}><B p={[0,.78,.12]} s={[.05,i%3?.1:.19,.02]} c={wood}/></group>)}
  {[hour,minute,second].map((ref,i)=><group key={i} ref={ref}><B p={[0,.2+i*.083,.15+.028*i]} s={[.084-i*.031,.49+i*.16,.024]} c={i===2?'#9e5337':iron}/></group>)}
  <Orb p={[0,0,.24]} s={[.085,.085,.07]} c={gold}/>
 </group>
}
export function Picture({p,turn=0,w=1.4,id='basin',kind='land',children}){
 const h=w*.75
 return <group position={p} rotation={[0,turn,0]}>
  <B p={[0,0,0]} s={[w+.26,h+.26,.09]} c={wood}/><B p={[0,0,.05]} s={[w+.19,h+.19,.045]} c={gold}/>
  <B p={[0,0,.077]} s={[w+.115,h+.115,.024]} c={ivory}/>
  <Print work={{id,kind}} w={w} h={h}/>{children}
 </group>
}
export function Portal({id,p,turn=0,w=1.5,h=2.8,c=iron,light=false}){
 return <Touch id={id} position={p} rotation={[0,turn,0]}>
  <Rod p={[0,h-w/2,0]} h={.09} w={w/2} c={c} r={[Math.PI/2,0,0]}/>
  <B p={[0,(h-w/2)/2,0]} s={[w,h-w/2,.115]} c={c}/>
  <Hoop p={[0,h-w/2,.05]} w={w/2} t={.046*w} arc={Math.PI} c={wood}/>
  <Hoop p={[0,h-w/2,.063]} w={w*.42} t={.016*w} arc={Math.PI}/>
  {[-1,1].map(a=><group key={a}>
   <B p={[a*w*.5,(h-w/2)/2,.056]} s={[.085*w,h-w/2,.13]} c={wood}/>
   <B p={[a*w*.22,(h-w/2)*.5,.068]} s={[.39*w,(h-w/2)*.82,.035]} c={gold}/>
   <B p={[a*w*.22,(h-w/2)*.5,.093]} s={[.34*w,(h-w/2)*.79,.028]} c={c}/>
  </group>)}
  <Orb p={[0,h-w*.43,.06]} s={[w*.135,w*.135,.037]} c={light?'#ffdc92':'#a9c9bc'} lit={light}/>
  <Orb p={[w*.31,h*.43,.153]} s={[.062*w,.062*w,.066*w]} c={gold}/>
  <B p={[0,.031,.105]} s={[w*.96,.046,.06]} c="#ffde99" lit/>
 </Touch>
}
export function Blossom({p,c=ivory,size=1}){
 return <group position={p} scale={size}>
  <Rod p={[0,.26,0]} w={.014} h={.53} c={sage}/>
  {[-1,1].map(a=><Orb key={a} p={[a*.094,.24+a*.05,0]} s={[.142,.049,.06]} r={[0,0,.5*a]} c={sage}/>)}
  <group position={[0,.54,0]} rotation={[-.72,0,0]}>
   {seq(5,i=><group key={i} rotation={[0,0,i*1.257]}><Orb p={[0,.083,0]} s={[.078,.116,.048]} c={c}/></group>)}
   <Orb p={[0,0,.065]} s={[.055,.055,.039]} c="#e8b85f"/>
  </group>
 </group>
}
export function Tree({p,size=1,leaf='#789459',snow=false}){
 return <group position={p} scale={size}>
  <Rod p={[0,1.55,0]} h={3.1} w={.56} top={.32} c="#634a37"/>
  {seq(7,i=><group key={i} rotation={[0,2.4*i,0]}>
   <Link a={[0,1.8+i*.17,0]} b={[1.35,3.15+i*.19,0]} c={wood} w={.14}/>
   <Orb p={[1.1,3.36+i*.23,0]} s={[1.43,1.24,1.55]} c={i%3?leaf:sage}/>
   {snow&&<Orb p={[1.1,4.04+i*.23,0]} s={[1.34,.69,1.44]} c="#ecf6fa"/>}
  </group>)}
 </group>
}
export function Lantern({p,lit=true}){
 return <group position={p}>
  <Rod p={[0,1.22,0]} h={2.44} w={.078} top={.049} c={iron}/><Rod p={[0,.22,0]} h={.44} w={.2} top={.12} c={iron}/>
  <Rod p={[0,2.61,0]} h={.54} w={.157} top={.226} c={lit?'#ffdf9d':ivory}/>
  <B p={[0,2.62,0]} s={[.32,.48,.32]} c={lit?'#ffc978':ivory} lit={lit}/>
  <Rod p={[0,2.97,0]} h={.24} w={.35} top={.056} c={iron}/>
  <Orb p={[0,3.14,0]} s={[.062,.101,.062]} c={gold}/>
  {[-1,1].flatMap(a=>[-1,1].map(b=><Link key={a+'-'+b} a={[.14*a,2.34,.14*b]} b={[.194*a,2.9,.194*b]} c={iron} w={.024}/>))}
 </group>
}
export function Folio({p,scale=1}){
 return <group position={p} scale={scale}>
  {[-1,1].map(a=><group key={a} position={[a*.215,0,0]} rotation={[0,0,.12*a]}>
   <B p={[0,.04,0]} s={[.438,.064,.59]} c={iron}/><B p={[0,.104,0]} s={[.394,.092,.55]} c={ivory}/>
   {seq(7,i=><B key={i} p={[0,.153,i*.051-.15]} s={[i===6?.15:.263,.005,.012]} c="#957452"/>)}
  </group>)}
  <B p={[0,.101,.25]} s={[.047,.044,.28]} c="#ac4f3a"/>
 </group>
}
