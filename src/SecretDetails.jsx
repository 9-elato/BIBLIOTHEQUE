import {PASSAGE_CEILING,STUDY_CEILING} from './fixtureMounts'
import StaticBatch from './StaticBatch'
import React from 'react'
import {CarvedBox as B,ReadingChair,AntiqueLamp,WovenRug,Folios,Quill,WallSconce} from './StorybookDecor'
import {STUDY_CHAIR} from './roomFurniture'
import {STUDY_LAMP_TABLE as table} from './studyFurnitureLayout.js'
import {STUDY_EXIT} from './eastMeadowLayout.js'
export default function SecretDetails({open,prepare=false,time}){
 if(!open&&!prepare)return null
 return <group visible={open}><StaticBatch revision={time}>
  <B p={[0,PASSAGE_CEILING.y,-17]} s={[3.1,PASSAGE_CEILING.thickness,4.1]} c="#baa584"/>
  {[-15.4,-17,-18.7].map(z=><group key={z}>
   <B p={[0,5.76,z]} s={[2.9,.18,.18]} c="#6a4a35"/>
   {[-1,1].map(a=><group key={a}><B p={[a*1.31,2.87,z]} s={[.12,5.75,.14]} c="#77533c"/><WallSconce p={[a*1.29,2.2,z+.35]} turn={-a*Math.PI/2} time={time}/></group>)}
  </group>)}
  <WovenRug p={[0,.035,-17]} size={[1.4,3.7]} color="#6c3545"/>
  <B p={[0,STUDY_CEILING.y,-24.3]} s={[14.6,STUDY_CEILING.thickness,10.7]} c="#c4af90"/>
  {[-28.8,-26.6,-23.5,-20].map(z=><B key={z} p={[0,7.45,z]} s={[14.4,.22,.18]} c="#71513a"/>)}
  {[-1,1].map(a=><group key={a}>
   {[.15,1.25,7.35].flatMap(y=>(a<0||y>3?[[-29.5,-19.1]]:[[-29.5,STUDY_EXIT.z-1],[STUDY_EXIT.z+1,-19.1]]).map(([b,f])=><B key={`${y}:${b}`} p={[a*7.06,y,(b+f)/2]} s={[.12,.12,f-b]} c="#b09262"/>))}
   {[-28.8,-22.8,-24.3,-20.8,-19.8].filter(z=>a<0||Math.abs(z-STUDY_EXIT.z)>1.1).map(z=><B key={z} p={[a*7.07,.7,z]} s={[.1,1,.045]} c="#98764f"/>)}
   <WallSconce p={[a*7.02,2.8,a>0?-19.7:-21.2]} turn={-a*Math.PI/2} time={time}/>
   <Folios p={[a*5.55,1.18,-28.8]}/><Folios p={[a*5.55,1.93,-28.8]}/>
  </group>)}
  <ReadingChair item={STUDY_CHAIR}/>
  <B p={[table.x,table.top-.055,table.z]} s={[.74,.11,.74]} c="#77543b"/>
  {[-.26,.26].flatMap(x=>[-.26,.26].map(z=><B key={`${x}:${z}`} p={[table.x+x,(table.top-.11)/2,table.z+z]} s={[.065,table.top-.11,.065]} c="#503d30"/>))}
  <AntiqueLamp p={[table.x,table.top,table.z]} time={time}/>


 </StaticBatch></group>
}
