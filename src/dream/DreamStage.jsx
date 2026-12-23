import {Rover,Skiff} from './Expedition.jsx'
import StoryItem from './StoryItem.jsx'
import DragonFlight from './DragonFlight.jsx'
import React,{lazy,useSyncExternalStore} from 'react'
import {REALMS,SKY_LEVEL} from './atlas.js'
import {subscribeDream,dreamSnapshot,dreamClimate} from './discoveries.js'
import {Inspect,Threshold} from './Threshold.jsx'
import Sky from './Sky.jsx'
import {Ball,Box,Post,Ring,Rod,Star,Book,FlyingBook,Bottle,GlassOrb,Table,Orrery,Telescope,Sparkles,gold,wood,ink} from './Workshop.jsx'
import {Fountain,Tree,GardenBench} from './Garden.jsx'
import {Wizard,Dragon} from './Guardians.jsx'

const loaders={
 interior:()=>import('./Interiors.jsx'),snowwood:()=>import('./SnowWood.jsx'),
 cuba:()=>import('./Caribbean.jsx'),paris:()=>import('./Paris.jsx'),
 tower:()=>import('./Tower.jsx'),island:()=>import('./Islands.jsx'),
 bridge:()=>import('./Islands.jsx').then(m=>({default:m.SkyBridge})),
 clouds:()=>import('./CloudGarden.jsx'),valley:()=>import('./Valley.jsx'),
 cosmos:()=>import('./Cosmos.jsx'),planet:()=>import('./Planets.jsx')
}
const familyFor=realm=>realm==='dome'?'tower':REALMS[realm].family||realm
export const loadScene=realm=>loaders[familyFor(realm)]()
const scenes=Object.fromEntries(Object.entries(loaders).map(([name,load])=>[name,lazy(load)]))
function Spiral(){
 return <group><Post p={[0,2.78,0]} r={.135} h={5.56} c={gold}/>
 {Array.from({length:26},(_,i)=><group key={i} rotation={[0,i*.337,0]}>
 <Box p={[.63,.13+i*.211,0]} s={[1.23,.16,.48]} c={i%2?wood:'#835843'}/>
 <Post p={[1.14,.56+i*.211,0]} r={.026} h={.9} c={gold}/>
 <Ball p={[1.14,1.03+i*.211,0]} r={.052} c="#f2c486" m="lit"/></group>)}
 </group>
}

function Relic({kind,found}){
 const stone=kind==='stone',nest=kind==='nest',key=kind==='key',chest=kind==='chest'
 const y=key?1.32:stone?.92:.36
 return <>
 {nest?Array.from({length:6},(_,i)=><Ring key={i} p={[0,.11+i*.052,0]} r={.62+.06*i} w={.105} rot={[1.57,0,.092*Math.sin(i)]} c={i%2?'#b68755':wood}/>):chest?
 <><Box p={[0,.33,0]} s={[1.3,.66,.74]} c={wood} m="wood"/>
 <group position={[0,.66,-.37]} rotation={[found?-1.36:0,0,0]}><Box p={[0,.145,.37]} s={[1.31,.29,.75]} c="#8f502b"/>
 <Box p={[0,0,.78]} s={[.21,.26,.045]} c={gold}/></group>
 {[-1,1].map(k=><Box key={k} p={[k*.43,.33,0]} s={[.104,.68,.78]} c={gold}/>)}
 {found&&<Star p={[0,.92,0]} r={.26}/>}</>:<Post p={[0,y/2,0]} r={.42} b={.69} h={y} n={7} c="#5a5366"/>}
 {key?<group position={[0,2.03,0]} rotation={[0,.72,.52]}>
 <pointLight position={[0,.18,.17]} color="#ffca73" intensity={1.68} distance={2.58}/>
 <Ring r={.17} w={.041} rot={[0,0,0]} c="#ffe29a" m="lit"/><Post p={[0,-.4,0]} h={.5} r={.04} c={gold} m="lit"/>
 <Box p={[.07,-.6,0]} s={[.15,.083,.09]} c={gold} m="lit"/></group>:!chest&&
 [-1,0,1].map(i=><group key={i} position={[.21*i,y,0]} rotation={[0,0,-i*.31]}>
 <Post p={[0,.27,0]} r={.136} b={.08} h={.55} n={5} c="#928fce"/>
 <Post p={[0,.535,0]} b={.136} r={.01} h={.43-i*i*.17} n={5} c={stone?'#ffce86':nest?'#7bd4c1':'#c08aff'} m="lit"/></group>)}
 <Sparkles p={[0,y+.5,0]} span={[1,1.3,1]} count={20}/>
 </>
}
function Instrument({token,active}){
 const solar=token==='moon'
 return <>
  <Post p={[0,.16,0]} r={.43} b={.59} h={.32} c="#56606b"/>
  <Post p={[0,.68,0]} r={.1} h={.8} c="#c6bba1"/>
  <group position={[0,1.12,0]} rotation={[solar?(active?-.785:-.25):-.16,0,0]}>
   {solar?<><Box s={[1.46,.91,.13]} c="#d2cbb9"/>
    {Array.from({length:15},(_,i)=><Box key={i} p={[(i%5-2)*.278,(Math.floor(i/5)-1)*.286,.07]} s={[.265,.27,.04]} c={i%2?'#283e65':'#374f78'}/>)}
    </>:<>
    <Post r={.51} h={.27} rot={[1.57,0,0]} c="#ede1c3"/>
    <Ring p={[0,0,.143]} r={.48} w={.051} rot={[0,0,0]}/>
    {Array.from({length:13},(_,i)=><group key={i} rotation={[0,0,(i-6)*.33]}>
     <Box p={[0,.36,.145]} s={[.023,i%3?.06:.108,.021]} c="#524a42"/>
    </group>)}
    <Rod a={[0,0,.18]} b={[active?0:-.24,active?.3:.12,.18]} r={.026} c="#a34939"/>
    <Ball p={[0,0,.19]} r={.06} c="#665649"/>
   </>}
  </group>
  <Ball p={[0,.42,.113]} r={.045} c={active?'#97fbbb':'#ffb64d'} m="lit"/>
 </>
}

function ObjectModel({item,state,player,season,weather,realm}){
 const {id,kind}=item
 if(id==='sample'&&item.token!=='opal')return <Instrument token={item.token} active={!!state.observations?.[realm]}/>
 switch(kind){
 case 'rover':return <group rotation={[0,Math.PI/2,0]}><Rover/></group>
 case 'boat':return <group position={[0,-.26,0]}><Skiff/></group>
 case 'hatch':case 'listener':case 'wardrobe':case 'lantern':case 'net':case 'log':
 case 'radio':case 'directory':case 'sprout':case 'debate':case 'volume':case 'press':case 'poster':case 'bell':
  return <StoryItem kind={kind} player={player} item={item}/>
 case 'door':case 'portal':return <Threshold item={item} state={state}/>
 case 'stairs':return <Spiral/>
 case 'wizard':return <Wizard/>
 case 'dragon':case 'hatchling':return <Dragon small={kind==='hatchling'} player={player} item={item}/>
 case 'book':return <FlyingBook/>
 case 'books':case 'chart':case 'journal':return <>
 <Table r={kind==='journal'?1.22:.55}/><Book open p={[0,.96,0]} rot={[0,kind==='books'?.67:0,0]} c={kind==='chart'?ink:wood}/>
 <Star p={[0,1.42,0]} r={.144}/><Bottle p={[-.41,.91,-.25]} color="#6e91bd" scale={.72}/>
 <Sparkles p={[0,1.48,0]} span={[.95,.88,.89]} count={17}/></>
 case 'alchemy':return <><Table r={1.24}/><Post p={[0,1.18,0]} r={.45} b={.28} h={.56} c="#ae6344"/><Post p={[0,1.46,0]} r={.41} h={.015} c={state.found.includes('elixir')?'#c29aff':'#90cba9'} m="lit"/>
 <Ring p={[0,1.47,0]} r={.45} w={.036}/><Sparkles p={[0,1.94,0]} span={[.74,1,.7]}/>
 {['#78d2cb','#eb9388','#c697de','#ffd476'].map((c,i)=><Bottle key={c} color={c} p={[.86*Math.cos(i*1.57),.91,.86*Math.sin(i*1.57)]} scale={1.36}/>)}</>
 case 'orb':return <><Table r={.54}/><GlassOrb p={[0,1,0]}/></>
 case 'scope':return <Telescope scale={id==='smallScope'?.86:1.46} turn={-.29}/>
 case 'orrery':return <Orrery scale={id==='planetMap'?1.76:1} spin={state.spin!==false}/>
 case 'pond':return <Fountain pond/>
 case 'tree':return <Tree p={[0,0,0]} season={season} weather={weather}/>
 case 'window':return <><Ring p={[0,2.92,0]} r={2.94} w={.11} rot={[0,0,0]}/><Ball p={[0,2.92,0]} r={2.92} s={[1,1,.026]} c="#7da5fd" m="glass"/><Rod a={[-2.9,2.92,0]} b={[2.9,2.92,0]}/><Rod a={[0,0,0]} b={[0,5.84,0]}/></>
 default:return <Relic kind={kind} found={state.found.includes(item.token||'compass')}/>
 }
}
export default function DreamStage({vehicle,realm,time,weather,season,player,dragonFlight,saddle}){
 const state=useSyncExternalStore(subscribeDream,dreamSnapshot),map=REALMS[realm]
 const local=dreamClimate(realm,time,weather,state),family=familyFor(realm),Scene=scenes[family]
 const props={realm,season,player,state,...local}
 return <>
 <Sky realm={realm} {...local} season={season} space={map.cosmic} storm={realm==='valley'} inside={family==='tower'||realm==='cosmos'}/>
 <group position={[0,SKY_LEVEL,0]}>
 <Scene {...props} saddle={saddle} dragonFlight={dragonFlight}/>
 {dragonFlight&&realm!=='valley'&&<DragonFlight saddle={saddle} ride={dragonFlight}/>}
 {map.stops.filter(item=>item.id!==vehicle).map(item=><Inspect key={item.id} item={item}><ObjectModel item={item} {...props}/></Inspect>)}
 {map.seats?.map(seat=><GardenBench key={seat.id} seat={seat}/>)}
 </group>
 </>
}
