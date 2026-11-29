import {useTexture} from '@react-three/drei'
import {GHOST_MENU} from './ghostMenu.js'
import {goodsAsset} from './goodsReferences.js'
import BlenderPropGeometry from './BlenderPropGeometry.jsx'
import {canReachEvent} from './interactionReach.js'
import CafeBarDetails from './CafeBarDetails'
import React,{useMemo,useEffect} from 'react'
import * as THREE from 'three'
import {menuItems} from './cafeMenu'
import {Box as B} from './GroundFloor'
export default function CafeCoffeeBar({onOpen,menu}){
 const referenceMenu=useTexture(goodsAsset('menu-2026'))
 const inspect=text=>e=>{e.stopPropagation();if(!canReachEvent(e))return;onOpen({type:'cafe-sign',text})}
 const texture=useMemo(()=>{const canvas=document.createElement('canvas');canvas.width=600;canvas.height=800;const c=canvas.getContext('2d');c.fillStyle='#f5f0e6';c.fillRect(0,0,600,800);c.fillStyle='#232323';c.textAlign='center';c.font='48px Georgia';c.fillText('BOOk',300,76);c.font='18px Georgia';c.fillText('BOOKS & COFFEE',300,112);c.strokeStyle='#b9aa8c';c.strokeRect(18,18,564,764);menuItems(menu).slice(0,12).forEach((item,i)=>{c.textAlign='left';c.font='20px sans-serif';c.fillText(item.name,38,170+i*50,400);c.textAlign='right';c.font='17px sans-serif';c.fillText(item.price,560,170+i*50,110)});const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;return t},[menu]);useEffect(()=>()=>texture.dispose(),[texture]);
 return <group><CafeBarDetails onOpen={onOpen}/>
 <group position={[-17.3,1.43,17.3]} onClick={inspect('그라인더 · 원두 호퍼, 분쇄도 조절 다이얼, 토출구와 받침으로 구성됩니다. 음료는 작은 메뉴판에서 주문해주세요.')}><B p={[0,.25,0]} s={[.32,.5,.3]} c="#252525"/><B p={[.18,.35,0]} s={[.18,.08,.12]} c="#b1a48d"/><mesh position={[.25,.09,0]}><BlenderPropGeometry kind="cylinder" args={[.1,.1,.17,16]}/><meshStandardMaterial color="#e5dac3"/></mesh></group>
 {[-17.3,-17.8].map(x=><group key={x} position={[x,1.43,18.3]} onClick={inspect('핸드드립 · 저울 위 서버에 드리퍼와 종이 필터를 올려 천천히 추출합니다.')}><B p={[0,0,0]} s={[.38,.05,.4]} c="#b19a78"/><mesh position={[0,.16,0]}><BlenderPropGeometry kind="cylinder" args={[.09,.13,.27,18]}/><meshStandardMaterial color="#d0c2a5" roughness={.22}/></mesh><mesh position={[0,.37,0]}><BlenderPropGeometry kind="cone" args={[.17,.23,24,1,true]}/><meshStandardMaterial color="#f1e7d3" side={2}/></mesh></group>)}
 <group position={[-18.2,1.6,19.85]} onClick={inspect('드립 주전자 · 긴 주둥이로 가는 물줄기를 조절하며 커피 가루를 적십니다.')}><mesh><BlenderPropGeometry kind="sphere" args={[.2,20,12]}/><meshStandardMaterial color="#343332" roughness={.3} metalness={.65}/></mesh><mesh rotation={[0,0,-.6]} position={[.22,.12,0]}><BlenderPropGeometry kind="torus" args={[.2,.025,8,20,2]}/><meshStandardMaterial color="#343332" metalness={.65} roughness={.3}/></mesh></group>
 <group position={[-19.26,1.83,19.8]} rotation={[0,-Math.PI/2,0]} onClick={e=>{e.stopPropagation();if(!canReachEvent(e))return;onOpen('cafe-menu')}}><B p={[0,0,0]} s={[.49,.72,.035]} c="#222323"/><mesh position={[0,0,.022]}><BlenderPropGeometry kind="plane" args={[.45,.68]}/><meshBasicMaterial map={menu===GHOST_MENU?referenceMenu:texture}/></mesh><B p={[0,-.37,0]} s={[.34,.04,.2]} c="#222323"/></group>
 </group>}
