import renovation from './atticRenovation.json'
import {TERRACE_GUARD as GUARD} from './spaceFinishes.js'
import {ATTIC_DECK_FLOORS,ATTIC_DECK_PLANKS,slab} from './floorSurfaces.js'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {ATTIC_SCREEN,ATTIC_SCREEN_SLOPE,atticRoofY} from './atticLayout'
import {useFrame} from '@react-three/fiber'
import React,{useEffect,useMemo,useState,useRef,useContext} from 'react'
import {SeasonContext} from './SeasonContext.js'
import {hasSnowCover} from './seasonPalette.js'
import {Html,useTexture} from '@react-three/drei'
import CafeFilmPlayer from './CafeFilmPlayer.jsx'
import * as THREE from 'three'
import {Box as B} from './GroundFloor'
import CozyTerrace from './CozyTerrace'
import StaticBatch from './StaticBatch'
export default function AtticTerraceCinema({time,weather}){
 const dusk=['evening','night'].includes(time)
 const season=useContext(SeasonContext),snow=hasSnowCover(season,weather)
 const earth=useTexture(import.meta.env.BASE_URL+'screens/attic-earth.webp')
 const [video,setVideo]=useState(''),[near,setNear]=useState(false),screen=useRef(),last=useRef(false),poll=useRef(0),point=useMemo(()=>new THREE.Vector3(),[])
 // Only the embedded movie needs a proximity check; the static screen does not.
 useFrame(({camera},dt)=>{if(!video||!screen.current)return;poll.current+=dt;if(poll.current<.1)return;poll.current=0;let visible=true;for(let o=screen.current;o;o=o.parent)visible=visible&&o.visible;const next=visible&&camera.position.distanceToSquared(screen.current.getWorldPosition(point))<400;if(next!==last.current){last.current=next;setNear(next)}})
 useEffect(()=>{const play=e=>setVideo(e.detail||'');window.addEventListener('library-cinema-video',play);return()=>window.removeEventListener('library-cinema-video',play)},[])
 const stars=useMemo(()=>Float32Array.from(Array.from({length:220},(_,i)=>{const a=i*2.399,h=.25+(i%31)/40,r=Math.sqrt(1-h*h)*42;return [Math.cos(a)*r,8+h*42,8+Math.sin(a)*r]}).flat()),[])
 const q=useMemo(()=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(-1,ATTIC_SCREEN_SLOPE,0).normalize(),new THREE.Vector3(-ATTIC_SCREEN_SLOPE,-1,0).normalize())),[])
 return <group>
  <CozyTerrace time={time}/>
  <StaticBatch revision={time+snow}>
  {ATTIC_DECK_FLOORS.map((rect,i)=><B key={'deck-'+i} {...slab(rect,0,.28)} c="#775944"/>)}
  {ATTIC_DECK_PLANKS.map(({rect,color},i)=><B key={'plank-'+i} {...slab(rect,.0205,.025)} c={color}/>)}
  {[-7.9,7.9].map(x=><group key={x}><B p={[x,.62,(6.7+renovation.deckFront)/2]} s={[.06,1.24,renovation.deckFront-6.7]} c="#d0b998" opacity={GUARD.glassOpacity}/><B p={[x,1.2,(6.7+renovation.deckFront)/2]} s={[.055,GUARD.capThickness,renovation.deckFront-6.7]} c="#a88551"/>{[6.8,9.2,11.6,renovation.deckFront-.05].map(z=><B key={z} p={[x,.6,z]} s={[.1,1.2,.1]} c="#52483c"/>)}</group>)}
  <B p={[0,1.2,renovation.deckFront-.05]} s={[15.9,GUARD.capThickness,.055]} c="#a88551"/>
  {snow&&<group name="terrace-rail-snow" userData={{noCameraCollision:true}}>{[-7.9,7.9].map(x=><B key={x} p={[x,1.2+GUARD.capThickness/2+.025,(6.7+renovation.deckFront)/2]} s={[.12,.05,renovation.deckFront-6.7]} c="#edf2ef"/>)}<B p={[0,1.2+GUARD.capThickness/2+.025,renovation.deckFront-.05]} s={[15.9,.05,.12]} c="#edf2ef"/></group>}
  {Array.from({length:GUARD.posts},(_,i)=><B key={i} p={[-7.9+i*(15.8/(GUARD.posts-1)),.6,renovation.deckFront-.05]} s={[GUARD.postWidth,1.2,GUARD.postWidth]} c="#52483c"/>)}
  {[-5.9,5.9].map(x=><B key={'rear-guard'+x} p={[x,.6,6.65]} s={[4,1.2,.10]} c="#775944"/>)}
  <B p={[0,.60,renovation.deckFront-.05]} s={[15.8,1.15,.025]} c="#cfdee0" opacity={GUARD.glassOpacity}/>

  {[-4.5,3.5].map(x=><mesh key={x} position={[x,.12,renovation.deckFront-.55]}><BlenderPropGeometry kind="box" args={[.22,.18,.22]}/><meshStandardMaterial color="#e9c58b" emissive="#ffc778" emissiveIntensity={dusk?1.5:.15}/></mesh>)}
  </StaticBatch>
  {dusk&&weather==='sunny'&&<points><bufferGeometry><bufferAttribute attach="attributes-position" args={[stars,3]}/></bufferGeometry><pointsMaterial size={.085} color="#fff0d1" sizeAttenuation/></points>}
  {/* Suspended frame follows the roof slope and stays above the circulation aisle. */}
  {[-1.85,1.85].map(z=>{const top=atticRoofY(ATTIC_SCREEN[0])-.06,h=top-ATTIC_SCREEN[1];return <B key={'hanger'+z} p={[ATTIC_SCREEN[0],(top+ATTIC_SCREEN[1])/2,ATTIC_SCREEN[2]+z]} s={[.025,h,.025]} c="#8a7755"/>})}
  <group ref={screen} position={ATTIC_SCREEN} quaternion={q}>
   <B p={[0,0,-.06]} s={[4.65,2.7,.12]} c="#352f2a"/>
   <mesh><BlenderPropGeometry kind="plane" args={[4.48,2.52]}/><meshBasicMaterial map={earth} toneMapped={false}/></mesh>
   {video&&near&&<Html transform position={[0,0,.015]} scale={.186667} occlude={false}><CafeFilmPlayer config={{filmUrl:'https://www.youtube.com/watch?v='+video,screenImage:import.meta.env.BASE_URL+'screens/attic-earth.webp'}} fixed idleWhenPaused fallbackLabel="우주에서 바라본 지구"/></Html>}
  </group>
 </group>
}
