import {miniatureMaterial} from './miniatureMaterials.js'
import React from 'react'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {canReachEvent} from './interactionReach.js'
import {BOOKMARK_DISPLAYS} from './cafeGoodsDisplay.js'
function Oval({p,s,c='#eee2cb'}){return <mesh position={p} scale={s}><BlenderPropGeometry kind="sphere" args={[1,16,10]}/><primitive object={miniatureMaterial(c,'paper')} attach="material" dispose={null}/></mesh>}
export default function CharacterBookmarks({onSelect}){
 return <group>{BOOKMARK_DISPLAYS.map(({kind,position,rotation})=><group key={kind} position={position} rotation={rotation} scale={[1,1,.2]} onClick={e=>{e.stopPropagation();if(canReachEvent(e))onSelect(kind+' 눈사람 책갈피')}}>
 <Oval p={[0,-.10,0]} s={[.20,.16,.013]}/><Oval p={[0,.09,0]} s={[.15,.14,.013]}/><Oval p={[0,.27,0]} s={[.12,.12,.013]}/>
 {[-1,1].map(a=><Oval key={a} p={[a*.045,.28,.017]} s={[.012,.018,.007]} c="#2f2922"/>)}
 <Oval p={[.02,.24,.02]} s={[.035,.012,.008]} c="#be783c"/>
 {kind==='여우'&&<>{[-1,1].map(a=><group key={a}><mesh position={[a*.1,.39,0]}><BlenderPropGeometry kind="cone" args={[.07,.13,3]}/><meshStandardMaterial color="#b87838"/></mesh><mesh position={[a*.045,.28,.025]} rotation={[0,0,-.12]}><BlenderPropGeometry kind="torus" args={[.033,.006,5,16]}/><meshStandardMaterial color="#463a2b"/></mesh></group>)}</>}
 {kind==='래브라도'&&<>{[-1,1].map(a=><Oval key={a} p={[a*.13,.25,0]} s={[.055,.10,.013]} c="#cfb18b"/>)}<Oval p={[0,.36,.01]} s={[.13,.05,.017]} c="#a53330"/></>}
 {kind==='유령 캐릭터'&&[-2,-1,0,1,2].map(a=><Oval key={a} p={[a*.07,-.20,0]} s={[.055,.055,.013]}/>)}
 </group>)}</group>
}
