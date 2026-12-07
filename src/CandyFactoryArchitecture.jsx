import React from 'react'
import * as THREE from 'three'
import {Box,Ball,Tube,Ring} from './AlleyPrimitives.jsx'
import {SoftBlock,FactoryLabel,CandyJar,Parcel,Valve,CurvedPipe} from './CandyFactoryPrimitives.jsx'
import {FACTORY_PALETTE as P,FACTORY_SOLIDS,GALLERY_SHELVES,FACTORY_WORKBENCHES,SECRET_GATE,FACTORY_RETURN} from './candyFactoryLayout.js'
import {CANDY_MENU,MAGIC_CANDIES,magicCandyAvailable} from './candyFactoryState.js'
import {interiorShell} from './alleyInteriorLayout.js'
import {CandyTree,Lollipop} from './CandyGardenDetails.jsx'
import StaticBatch from './StaticBatch.jsx'

function Chandelier({z,height,scale=1}){const top=14.5+2.7*scale;return <><Tube p={[0,(top+(height-.1))/2,z]} r={.035} h={(height-.1)-top} c={P.brass}/><group name="glass-candy-chandelier" position={[0,14.5,z]} scale={scale} userData={{noCameraCollision:true}}>
 <Tube p={[0,1.2,0]} r={.09} h={3} c={P.brass} metal={.8}/>
 {[3.1,2,.85].map((r,j)=><group key={r} position={[0,-j*.85,0]}><Ring r={r} t={.09} c={P.brass} rot={[Math.PI/2,0,0]}/>{Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,x=Math.sin(a)*r,z=Math.cos(a)*r;return <group key={i} position={[x,0,z]}><Tube p={[0,-.2,0]} r={.015} h={.4} c={P.brass}/><mesh position={[0,-.65,0]} scale={[.17,.45,.17]}><octahedronGeometry args={[1]}/><meshPhysicalMaterial color={['#f0c4d3','#d4eee3','#f7df99'][i%3]} metalness={.2} roughness={.12} transparent opacity={.65} depthWrite={false} emissive="#f1d6ae" emissiveIntensity={.35}/></mesh></group>})}</group>)}
 </group></>}
function GardenPromenade(){return <group name="candy-garden-promenade">
 {Array.from({length:36},(_,i)=>{const z=3+i*.84,x=Math.sin(z*.15)*.7;return <SoftBlock key={i} p={[x,.028,z]} s={[3.6,.055,.88]} c={i%4?P.cocoa:'#ab794d'}/>})}
 {[-1,1].flatMap(a=>[14,23].map((z,i)=><group key={a+':'+z}>
  <CandyTree item={{x:a*6.5,z,fruit:i?'strawberry':'pear'}}/>
  {[0,1,2,3,4].map(j=><Ball key={j} p={[a*(7.5+(j%2)*1.2),.5,z+(j-2)*.85]} s={[.9,.55,.8]} c={j%2?P.pink:P.mint}/>)}
  {[-1,1].map(b=><Lollipop key={b} item={{x:a*4.6,z:z+b*2,height:2.7,size:1.3,color:i?P.pink:P.butter}}/>)}
 </group>))}
 {[-1,1].flatMap(a=>Array.from({length:12},(_,i)=>{const x=a*(4.1+(i%3)*2),z=12+i*1.5;return <mesh key={a+':'+i} position={[x,.4,z]} rotation={[.2,i,.3]} scale={[.22,.34,.18]}><icosahedronGeometry args={[1,0]}/><meshPhysicalMaterial color={CANDY_MENU[i%6].color} transparent opacity={.74} roughness={.08} metalness={.12} clearcoat={1}/></mesh>}))}
 </group>}
function Gallery(){return <group name="circular-candy-gallery">
 <mesh position={[0,.019,-23]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[9.5,64]}/><meshStandardMaterial color="#b5d2c3" roughness={.55}/></mesh>
 {[9.1,8.8,3.4].map(r=><Ring key={r} p={[0,.045,-23]} r={r} t={.04} c={P.brass} rot={[Math.PI/2,0,0]}/>)}
 {GALLERY_SHELVES.map((s,i)=><group key={s.id} name={s.id} position={[s.x,0,s.z]} rotation={[0,s.turn+Math.PI,0]}>
  <SoftBlock p={[0,6,-.32]} s={[3.2,12,.12]} c={i%2?P.pink:P.mint}/>
  {[-1.55,1.55].map(x=><Tube key={x} p={[x,6,0]} r={.09} h={12} c={P.brass} metal={.4}/>)}
  {[.8,2.45,4.1,5.75,7.4,9.05,10.7].map((y,j)=><group key={y}><SoftBlock p={[0,y,0]} s={[3.2,.12,.7]} c={P.cream}/>{[-1,0,1].map((x,k)=><group key={x} position={[x,y+.06,.03]} scale={.72}><CandyJar color={CANDY_MENU[(i+j+k)%6].color} label={j<2?CANDY_MENU[(i+j+k)%6].name:undefined}/></group>)}</group>)}
 </group>)}
 <group name="jewel-candy-case" position={[0,0,-23]}><Tube p={[0,.45,0]} r={2.15} h={.9} c={P.cocoa}/><Tube p={[0,1,0]} r={2.2} h={.15} c={P.brass} metal={.7}/>
  <mesh position={[0,2.65,0]}><cylinderGeometry args={[2.1,2.1,3.2,32,1,true]}/><meshPhysicalMaterial color="#ddf1ef" transparent opacity={.09} roughness={.08} depthWrite={false} side={THREE.DoubleSide}/></mesh>
  {[1.12,2.25,3.4,4.28].map((y,i)=><group key={y}><Ring p={[0,y,0]} r={2.1} t={.045} c={P.brass} rot={[Math.PI/2,0,0]}/>{i<3&&Array.from({length:8},(_,j)=>{const a=j*Math.PI/4;return <mesh key={j} position={[Math.sin(a)*1.5,y+.28,Math.cos(a)*1.5]} rotation={[.2,j,.4]}><octahedronGeometry args={[.3]}/><meshPhysicalMaterial color={CANDY_MENU[j%6].color} roughness={.12} metalness={.3} clearcoat={1}/></mesh>})}</group>)}
  <FactoryLabel text="THE BONBON JEWELS" sub="빛과 향을 담은 사탕" p={[0,1.6,2.13]} w={2.4} h={.55}/>
 </group>
 {[-1,1].map(a=><group key={a} position={[a*7,0,-12.8]}><Parcel p={[0,0,0]} scale={1.7} color={P.pink}/><Parcel p={[a*.5,.9,-.2]} scale={1.3} color={P.mint}/></group>)}
 <FactoryLabel text="보석 사탕 진열실" sub="THE BONBON GALLERY" p={[0,10,-13]} w={8} h={1.4}/>
 </group>}
function SecretRoom({ticket,time,season}){return <group name="magic-sweets-room">
 <Box p={[-18.7,.03,-24]} s={[14.3,.02,15.8]} c="#413447" finish="fabric"/>
 {FACTORY_SOLIDS.filter(p=>p.id.startsWith('secret-')).map(p=><SoftBlock key={p.id} p={[p.x,6,p.z]} s={[p.w,12,p.d]} c="#574858"/>)}
 <Box p={[-18.7,12,-24]} s={[14.4,.18,16]} c="#3d364c"/>
 <SoftBlock p={[SECRET_GATE.x,8.5,-24]} s={[.3,7,5]} c="#574858"/>
 <group name="golden-ticket-door" position={[SECRET_GATE.x,0,-24]}>{[-1,1].map(a=><group key={a} position={[0,0,a*2.5]} rotation={[0,ticket?a*Math.PI/2:0,0]}>
  <SoftBlock p={[0,2.5,-a*1.25]} s={[.20,5,2.5]} c="#70614f"/>
  {[-.65,.65].map(d=><SoftBlock key={d} p={[.13,2.5,-a*1.25+d]} s={[.035,4.5,.06]} c={P.brass} metal={.6}/>)}
 </group>)}</group>
 <FactoryLabel text="비밀의 과자실" sub={ticket?'황금 티켓의 손님을 환영합니다':'GOLDEN TICKET HOLDERS'} p={[-11.25,5.5,-24]} turn={Math.PI/2} w={4.4} h={.8}/>
 {MAGIC_CANDIES.map((c,i)=>{const x=i<2?-21.5:-15.5,z=i%2?-19:-29,visible=magicCandyAvailable(c.id,time);return <group key={c.id} name={'magic-display-'+c.id} position={[x,0,z]}>
  <Tube p={[0,.75,0]} r={.82} top={.65} h={1.5} c="#886b85"/><Ring p={[0,1.53,0]} r={.72} t={.045} c={P.brass} rot={[Math.PI/2,0,0]}/>
  <mesh position={[0,1.55,0]}><sphereGeometry args={[.75,20,12,0,Math.PI*2,0,Math.PI/2]}/><meshPhysicalMaterial color="#c7d3ec" transparent opacity={.14} roughness={.08} depthWrite={false}/></mesh>
  {visible&&<mesh name={'magic-candy-'+c.id} position={[0,1.87,0]} rotation={[.2,i,.3]}><icosahedronGeometry args={[c.id==='starlight'?.25:.35,c.id==='blossom'?2:0]}/><meshPhysicalMaterial color={c.id==='seasonal'?({spring:P.pink,summer:P.butter,autumn:P.copper,winter:P.mint})[season]:c.color} roughness={.12} metalness={.3} emissive={c.color} emissiveIntensity={.22}/></mesh>}
  <FactoryLabel text={c.name} sub={visible?c.when:c.when+'에 나타납니다'} p={[0,1.1,.74]} w={1.5} h={.42}/>
 </group>})}
 <FactoryLabel text="작은 마법 수집실" sub="시간과 계절에 귀를 기울여 보세요" p={[-18.25,4,-31.8]} w={7} h={1.3} color="#51445e" ink="#ecddbe"/>
 </group>}
export default function CandyFactoryArchitecture({shop:s,ticket,time,season}){return <group>
 <StaticBatch revision={ticket+season+time}>
 {interiorShell(s).map(p=><Box key={p.id} name={'interior-shell-'+p.id} p={p.p} s={p.s} c={p.role==='ceiling'?'#ecdccc':p.role==='floor'?'#dac9b8':P.cream} finish="plaster"/>)}
 {Array.from({length:26*34},(_,i)=>{const x=i%26,z=Math.floor(i/26);return <Box key={i} p={[-25+x*2,.008,-33+z*2]} s={[1.98,.016,1.98]} c={(x+z)%6===0?'#ead3d8':(x+z)%3===0?'#e8dcc0':'#f0e4d2'} finish="plaster"/>})}
 {[-1,1].map(a=><group key={a}>
  <SoftBlock p={[a*25.65,.55,0]} s={[.4,1.1,67.7]} c={P.pink}/><SoftBlock p={[a*25.7,8,0]} s={[.32,.35,67.7]} c={P.brass}/>
  {[-28,-16,-4,8,20,31].map(z=><group key={z}><SoftBlock p={[a*25.5,(s.height-.6)/2,z]} s={[.7,s.height-.6,.8]} c={P.mint}/><SoftBlock p={[a*25.2,11.8,z+3]} s={[.15,5.8,3.2]} c="#c8dcd7"/>{[-1,0,1].map(d=><SoftBlock key={d} p={[a*25.08,11.8,z+3+d*1.2]} s={[.12,5.8,.08]} c={P.brass}/>)}</group>)}
  <CurvedPipe points={[[a*24,2,28],[a*24,7,28],[a*24,8,14],[a*24,8,-12],[a*24,3,-18]]} r={.18}/>
  {[15,-4,-12].map(z=><Valve key={z} p={[a*23.7,6.8,z]} turn={-a*Math.PI/2}/>)}
 </group>)}
 {[-24,-10,5,21].map(z=><CurvedPipe key={z} points={Array.from({length:17},(_,i)=>[-25+i*3.125,s.height-5+Math.sin(i/16*Math.PI)*4.4,z])} r={.12} color={P.brass}/>)}
 <GardenPromenade/><Gallery/><SecretRoom ticket={ticket} time={time} season={season}/>
 <Chandelier height={s.height} z={16}/><Chandelier height={s.height} z={-7} scale={.8}/><Chandelier height={s.height} z={-23} scale={.75}/>
 {FACTORY_WORKBENCHES.map((b,i)=><group key={b.id} position={[b.x,0,b.z]}><SoftBlock p={[0,.65,0]} s={[4.8,1.3,3.2]} c={b.color}/><SoftBlock p={[0,1.36,0]} s={[5,.12,3.4]} c={P.cream}/>{[-1.5,0,1.5].map((x,j)=><group key={x} position={[x,1.42,0]}><CandyJar color={CANDY_MENU[(i+j)%6].color} kind={CANDY_MENU[(i+j)%6].id}/></group>)}<FactoryLabel text={b.label} p={[0,.95,1.62]} w={3} h={.55}/><Tube p={[1.7,1.55,.9]} r={.07} h={1.2} rot={[0,0,Math.PI/2]} c={P.cocoa}/><SoftBlock p={[-1.6,1.55,.9]} s={[.55,.06,.45]} c={P.brass} metal={.5}/></group>)}
 {[-8,0,8].map((z,i)=><FactoryLabel key={z} text={['Grandmother’s Toffee','The Sugar Notebook','Rose & Lemon Drops'][i]} sub="설탕  ·  인내  ·  아주 작은 마법" p={[25.84,4.5,z]} turn={-Math.PI/2} w={5.5} h={2.6} color="#e8d9ba"/>)}
 <FactoryLabel text="CHOCOLATERIE" sub="구리 솥에서 금박 포장까지" p={[-19.5,6,11]} w={10} h={1.6}/>
 <FactoryLabel text="사탕 작업실" sub="JELLIES · TOFFEE · LOLLIPOPS" p={[19.5,6,12]} w={9} h={1.5}/>
 <FactoryLabel text="Bonbon & Co." sub="작은 문 너머, 끝없이 달콤한 세계" p={[0,8.5,25]} w={12} h={2}/>
 {[-4.5,4.5].map(x=><Tube key={x} p={[x,(s.height-.1+9.5)/2,25]} r={.025} h={s.height-.1-9.5} c={P.brass}/>)}
 <FactoryLabel text="작은 골목으로" p={[0,2.8,s.d/2-.17]} turn={Math.PI} w={2.05} h={.32}/>
 <FactoryLabel text="포장을 마치고 상점으로" p={[25.7,3.2,FACTORY_RETURN.z]} turn={-Math.PI/2} w={3.5} h={.6}/>
 <SoftBlock p={[25.7,1.5,FACTORY_RETURN.z]} s={[.15,3,2.4]} c={P.cocoa}/>
 </StaticBatch>
 <ambientLight intensity={.18} color="#ffe4d4"/>
 {[[0,7,16,250,'#fff0d9',70],[0,7,-20,190,'#ffe6cc',45],[-20,5,0,150,'#ffc778',35],[19,5,0,145,'#fff0d7',35],[18,4,-25,80,'#ffdc9f',24],[-18,3.5,-24,30,'#c7a8e9',16]].map(([x,y,z,intensity,color,distance])=><pointLight key={x+':'+z} position={[x,y,z]} intensity={intensity} color={color} distance={distance} decay={2}/>)}
 </group>}
