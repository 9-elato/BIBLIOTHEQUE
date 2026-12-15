import React,{useRef,useSyncExternalStore} from 'react'
import {useFrame} from '@react-three/fiber'
import {MathUtils} from 'three'
import {ATTIC_DOOR_Z} from '../atticAccess.js'
import {ATTIC_EXPANSION} from '../atticLayout.js'
import StaticBatch from '../StaticBatch.jsx'
import {DREAM_SEATS,MANOR_STOPS,atticCentre} from './atlas.js'
import {subscribeDream,dreamSnapshot,knowsCastle} from './discoveries.js'
import {Ball,Box,Post,Ring,Rod,Star,Table,Book,Bottle,GlassOrb,Telescope,Sparkles,gold,cream,wood,ink} from './Workshop.jsx'
import {Inspect,Threshold} from './Threshold.jsx'
import {FlowerPot,GardenBench,Fountain} from './Garden.jsx'
import {Falling} from './Sky.jsx'

function LandingDoor({player}){
 const leaf=useRef()
 useFrame((_,dt)=>{
  const {x,z}=player.current
  leaf.current.rotation.y=MathUtils.damp(leaf.current.rotation.y,Math.hypot(x+11.45,z-ATTIC_DOOR_Z)<1.9?-1.57:0,7,dt)
 })
 return <group position={[-11.49,0,ATTIC_DOOR_Z-.68]} userData={{noCameraCollision:true}}>
 <group ref={leaf}>
 {[0,1,2,3,4,5].map(i=><Box key={i} p={[0,1.35,.115+i*.225]} s={[.081,2.7,.222]} m="wood" c={i%2?'#75513d':wood}/>)}
 {[.27,2.4].map(y=><Box key={y} p={[0,y,.67]} s={[.118,.093,1.28]} c="#452b20"/>)}
 <Star p={[-.06,1.9,.67]} rot={[0,-Math.PI/2,0]} r={.16}/>
 <Ball p={[-.09,1.08,1.17]} r={.071} c={gold}/>
 </group></group>
}
function Lounge(){
 return <group position={[atticCentre,0,0]} scale={[ATTIC_EXPANSION,1,1]}>
 <group position={[-2.56,0,2.52]} rotation={[0,Math.PI/2,0]}>
 {[-1,0,1].map(i=><group position={[i*.57,0,Math.abs(i)*.073]} rotation={[0,-i*.24,0]} key={i}>
 <Box p={[0,.3,0]} s={[.61,.4,.92]} c="#655238" m="wood"/>
 <Ball p={[0,.511,0]} r={1} s={[.44,.134,.55]} c="#808253" m="velvet"/>
 <Ball p={[0,.76,-.398]} r={1} s={[.43,.635,.19]} c="#70794e" m="velvet"/>
 {i!==0&&<Ball p={[0,.842,-.11]} r={1} s={[.29,.265,.12]} rot={[-.18,0,-i*.33]} c={i<0?'#803e4b':cream} m="knit"/>}
 </group>)}
 </group>
 <Ball p={[.24,.175,1.06]} r={1} s={[.435,.148,.431]} c="#843d45" m="velvet"/>
 <Ring p={[.24,.19,1.06]} r={.421} w={.017}/>
 <group position={[3.54,1.205,.71]} rotation={[0,-1.57,0]}>
 <Book open p={[0,.045,0]}/>
 <Bottle p={[-.48,0,.04]} scale={.59} color="#5e6c91"/>
 <Rod a={[-.48,.19,.04]} b={[-.67,.66,-.06]} c={gold} r={.009}/>
 <Ball p={[-.656,.578,-.043]} s={[.47,1.9,.16]} rot={[0,0,.42]} r={.122} c={cream}/>
 </group>
 <group position={[-2.64,.862,-2.14]}><Post p={[0,.154,0]} r={.153} h={.083} rot={[1.57,0,0]} c={gold}/><Post p={[0,.154,.044]} r={.129} h={.009} rot={[1.57,0,0]} c={cream}/><Rod a={[0,.154,.057]} b={[.071,.23,.057]} r={.009} c={ink}/></group>
 <group position={[0,0,8.35]}>
 {[-1,1].map(k=><group key={k}>{Array.from({length:11},(_,i)=>{
 const pos=i=>[k*1.64,2.93+.244*Math.cos(i*1.256),-2.38+.463*i]
 return <group key={i}>{i<10&&<Rod a={pos(i)} b={pos(i+1)} r={.012} c={wood}/>}
 <group position={pos(i)}><Ball r={.052} c="#ffdd96" m="lit"/>{i%2===0&&<><Rod a={[0,0,0]} b={[0,-.342,0]} r={.008}/><Star p={[0,-.407,0]} r={.114}/></>}</group></group>
 })}</group>)}
 </group>
 </group>
}
function Tea({low,consoleTop}){
 const h=low?.52:consoleTop?1.02:.79
 return <>{!consoleTop&&<Table r={low?.464:.405} h={h}/>}
 <group position={[0,h,0]}>
 <Post p={[.09,.016,.138]} r={.135} h={.032} c={cream}/>
 <Post p={[.09,.11,.138]} r={.096} b={.066} h={.168} c={cream}/>
 <Post p={[.09,.195,.138]} r={.086} h={.006} c="#723d28"/>
 <Ring p={[.198,.122,.138]} r={.046} w={.012} rot={[0,0,0]} c={cream}/>
 {low?<group scale={.52} position={[-.145,.035,-.097]}><Book open/></group>:
 [-1,0,1].map(i=><Ball key={i} p={[-.123+i*.121,.048,-.127]} r={.066} s={[1,.74,1]} c={['#f3b19d','#cf955e','#f6de9b'][i+1]}/>)}
 </group></>
}
function SecretShelf({open}){
 const shelf=useRef()
 useFrame((_,dt)=>{shelf.current.rotation.y=MathUtils.damp(shelf.current.rotation.y,open?-1.4:0,5,dt)})
 return <>
 {open&&<group position={[0,0,.063]}>
 <Box p={[0,.98,0]} s={[1.36,1.96,.038]} c={ink}/>
 <Ball p={[0,1.958,0]} r={.677} s={[1,1,.03]} c={ink}/>
 <Ring p={[0,1.98,.029]} rot={[0,0,0]} r={.671} w={.028} arc={Math.PI}/>
 <Sparkles p={[0,1.23,.14]} span={[1.3,2.45,.24]} color="#c8d6ff"/>
 <Star p={[0,1.56,.069]} r={.23}/>
 </group>}
 <group ref={shelf} position={[-.69,0,.076]}>
 {[0,1,2,3].map(j=><group key={j} position={[0,.064+j*.611,0]}>
 <Box p={[.69,0,0]} s={[1.37,.078,.143]} c={wood}/>
 {Array.from({length:8},(_,i)=>{const chosen=i===4&&j===2
 return <group key={i} position={[.112+i*.165,.26,chosen?.134:0]}>
 <Box s={[.148,.44+i%3*.039,.162]} c={chosen?gold:['#455e4b',ink,'#723437','#8c6e48'][(i+j)%4]} m={chosen?'lit':undefined}/>
 <Box p={[0,.132,.085]} s={[.139,.022,.01]} c={gold}/></group>})}
 </group>)}</group>
 {!open&&<Sparkles p={[.08,1.56,.34]} span={[.48,.8,.45]} count={13}/>}
 </>
}
function ManorItem({item,state,season,weather}){
 switch(item.kind){
 case 'door':return <Threshold item={item} state={state}/>
 case 'book':return <SecretShelf open={state.shelf}/>
 case 'case':return <group position={[.62,1.98,-.21]}>
 <Box s={[1.72,.064,.46]} c={wood}/><Box p={[0,.272,0]} s={[1.69,.52,.45]} c="#9cb9cb" m="glass"/>
 {state.display.map((id,i)=><group key={id} position={[-.68+.271*i,.05,0]}>
 <Post p={[0,.042,0]} r={.109} h={.081} c={gold}/>
 {/star|chart|journal|Map/.test(id)?<Star p={[0,.239,0]} r={.132}/>:<Bottle p={[0,.079,0]} color={['#bea2ff','#a7dcbe','#ffd17a'][id.length%3]} scale={.89}/>}
 </group>)}</group>
 case 'orb':return <GlassOrb p={[0,1.29,0]} active={state.orb}/>
 case 'planter':return <FlowerPot season={season} weather={weather} i={1} scale={1.18}/>
 case 'plate':return <group position={[0,1.11,0]} rotation={[.42,0,0]}>
 <Post r={.32} h={.085} c={ink}/><Ring p={[0,.045,0]} r={.287} w={.026}/>
 {[0,1,2,3,4,5].map(k=><Star key={k} p={[.214*Math.sin(k*1.1),.058,.211*Math.cos(k*1.1)]} rot={[-1.57,0,0]} r={.041}/>)}
 <Star p={[0,.08,0]} rot={[-1.57,0,0]} r={.103} c={knowsCastle(state)?'#ffee9e':gold}/>
 </group>
 case 'scope':return item.id==='roofScope'?<>
 <Post r={.792} h={.06} n={32} c="#a09782" m="stone"/>
 <Ring p={[0,.033,0]} r={.73} w={.019}/><Ring p={[0,.033,0]} r={.644} w={.01}/>
 <Telescope turn={1.1}/></>:<Telescope scale={.87} turn={-.76}/>
 case 'spring':return <group scale={.346}><Fountain run={state.fountain}/></group>
 case 'table':case 'tea':return <Tea low={item.kind==='table'} consoleTop={item.id==='tea'}/>
 case 'orrery':return <><Table r={.39}/><Ring p={[0,.922,0]} r={.312} w={.034} rot={[1,0,0]}/><Rod a={[0,.92,0]} b={[0,1.31,-.23]}/><Star p={[0,1.32,-.23]}/></>
 case 'atlas':return <group rotation={[0,1.57,0]}>
 <Box p={[0,1.33,0]} s={[1.57,1.51,.11]} c={gold}/><Box p={[0,1.33,.069]} s={[1.48,1.4,.03]} c={ink}/>
 {[.33,.57].map(r=><Ring key={r} p={[0,1.32,.097]} rot={[0,0,0]} r={r} w={.009}/>)}
 <Star p={[0,1.32,.114]} r={.117}/>
 {Array.from({length:9},(_,i)=><Star key={i} p={[.564*Math.cos(i*2.1),1.32+.54*Math.sin(i*2.1),.113]} r={.047}/>)}</group>
 case 'starDoor':return <>
 {[-1,1].map(k=><Post key={k} p={[k*1.33,1.17,0]} r={.071} h={2.34} c={wood}/>)}
 <Ring p={[0,2.34,0]} rot={[0,0,0]} r={1.335} w={.077} arc={Math.PI}/>
 <Star p={[0,3.43,-.08]} r={.261}/>{state.bridge&&<Sparkles p={[0,1.62,0]} span={[2.42,3.2,.32]}/>}
 </>
 }
}
export default function AtticDiscoveries({time,weather,season,player}){
 const state=useSyncExternalStore(subscribeDream,dreamSnapshot),night=['night','evening'].includes(time)
 return <>
 {[10.6,7.8].map(level=><group key={level} position={[0,level,0]}>
 {MANOR_STOPS.filter(s=>s.level===level).map(item=><Inspect key={item.id} item={item}><ManorItem item={item} state={state} season={season} weather={weather}/></Inspect>)}
 {DREAM_SEATS.filter(s=>s.level===level&&!['attic-cushion','attic-settee'].includes(s.id)).map(seat=><GardenBench key={seat.id} seat={seat}/>)}
 {level===10.6?<><LandingDoor player={player}/><StaticBatch><Lounge/></StaticBatch>
 {night&&<pointLight position={[atticCentre,2.93,8.47]} color="#ffc780" intensity={6} distance={6}/>}
 {state.roofLight&&<group position={[atticCentre,0,13.7]}><StaticBatch>
 {Array.from({length:20},(_,i)=><Ball key={i} p={[i*.81-7.7,1.13,0]} r={.067} m="lit" c="#ffd993"/>)}
 </StaticBatch>{night&&<pointLight position={[0,1.4,-1.22]} color="#ffd192" intensity={6} distance={7}/>}</group>}
 </>:<>
 <StaticBatch revision={season+weather}>
 {Array.from({length:16},(_,i)=>i!==4&&<FlowerPot key={i} p={i<8?[-8.38+.078*Math.sin(i*7),0,-.77-i*1.2+.22*Math.sin(i*11)]:[-16.4+(i-8)*.92+.21*Math.sin(i),0,-9.52+.1*Math.cos(i*33)]} i={i} scale={.72+i%3*.11} season={season} weather={weather}/>)}
 </StaticBatch>
 <Falling p={[-12.5,0,-4.61]} span={[9,6,10]} weather={weather}/>
 {night&&[-2,-5.3,-8.62].map(z=><pointLight key={z} position={[-8.57,.44,z]} color="#ffd48c" intensity={.89} distance={2.51}/>)}
 {night&&<Sparkles p={[-10,1.29,-4.55]} span={[2.63,2.26,9]} color="#fff589"/>}
 {knowsCastle(state)&&<Sparkles p={[-13.12,.38,-8.36]} span={[6.3,.6,.72]} count={43}/>}
 </>}
 </group>)}
 </>
}
