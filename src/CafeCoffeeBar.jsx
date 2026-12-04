import CafePickup from './CafePickup.jsx'
import {isReferenceMenu} from './menuPresentation.js'
import {miniatureMaterial} from './miniatureMaterials.js'
import {CAFE_SERVICE} from './cafeLayout.js'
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
export default function CafeCoffeeBar({onOpen,menu,Sign}){
 const referenceMenu=useTexture(goodsAsset('menu-2026'))
 const inspect=text=>e=>{e.stopPropagation();if(!canReachEvent(e))return;onOpen({type:'cafe-sign',text})}
 const texture=useMemo(()=>{const canvas=document.createElement('canvas');canvas.width=600;canvas.height=800;const c=canvas.getContext('2d');c.fillStyle='#f5f0e6';c.fillRect(0,0,600,800);c.fillStyle='#232323';c.textAlign='center';c.font='48px Georgia';c.fillText('BOOk',300,76);c.font='18px Georgia';c.fillText('BOOKS & COFFEE',300,112);c.strokeStyle='#b9aa8c';c.strokeRect(18,18,564,764);menuItems(menu).slice(0,12).forEach((item,i)=>{c.textAlign='left';c.font='20px sans-serif';c.fillText(item.name,38,170+i*50,400);c.textAlign='right';c.font='17px sans-serif';c.fillText(item.price,560,170+i*50,110)});const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;return t},[menu]);useEffect(()=>()=>texture.dispose(),[texture]);
 return <group><CafeBarDetails onOpen={onOpen}/><CafePickup onOpen={onOpen}/>
 <group position={CAFE_SERVICE.grinder} onClick={inspect('그라인더 · 원두 호퍼, 분쇄도 조절 다이얼, 토출구와 받침으로 구성됩니다. 음료는 작은 메뉴판에서 주문해주세요.')}><B p={[0,.25,0]} s={[.32,.5,.3]} c="#252525"/><B p={[.18,.35,0]} s={[.18,.08,.12]} c="#b1a48d"/><mesh position={[.25,.09,0]}><BlenderPropGeometry kind="cylinder" args={[.1,.1,.17,16]}/><meshStandardMaterial color="#e5dac3"/></mesh></group>
 {CAFE_SERVICE.drips.map(p=><group key={p[2]} position={p} onClick={inspect('핸드드립 · 저울 위 서버에 드리퍼와 종이 필터를 올려 천천히 추출합니다.')}><B p={[0,0,0]} s={[.38,.05,.4]} c="#b19a78"/><mesh position={[0,.16,0]}><BlenderPropGeometry kind="cylinder" args={[.09,.13,.27,18]}/><meshStandardMaterial color="#d0c2a5" roughness={.22}/></mesh><mesh position={[0,.37,0]} rotation={[Math.PI,0,0]}><BlenderPropGeometry kind="cone" args={[.17,.23,24,1,true]}/><primitive object={miniatureMaterial('#f1e7d3','ceramic')} attach="material" dispose={null}/></mesh></group>)}
 <group position={CAFE_SERVICE.kettle} onClick={inspect('드립 주전자 · 긴 주둥이로 가는 물줄기를 조절하며 커피 가루를 적십니다.')}><mesh><BlenderPropGeometry kind="sphere" args={[.2,20,12]}/><meshStandardMaterial color="#343332" roughness={.3} metalness={.65}/></mesh><mesh rotation={[0,0,-.6]} position={[.22,.12,0]}><BlenderPropGeometry kind="torus" args={[.2,.025,8,20,2]}/><meshStandardMaterial color="#343332" metalness={.65} roughness={.3}/></mesh></group>
 <group position={CAFE_SERVICE.menu} rotation={[0,0,0]} onClick={e=>{e.stopPropagation();if(!canReachEvent(e))return;onOpen('cafe-menu')}}><B p={[0,0,0]} s={[.49,.72,.035]} c="#222323"/><mesh position={[0,0,.022]}><BlenderPropGeometry kind="plane" args={[.45,.68]}/><meshBasicMaterial map={isReferenceMenu(menu)?referenceMenu:texture}/></mesh><B p={[0,-.37,0]} s={[.34,.04,.2]} c="#222323"/></group>
 {Sign&&<>
 <Sign text="ORDER · 주문" position={[CAFE_SERVICE.menu[0],1.05,20.406]} size={[.95,.26]} dark compact action="cafe-menu"/>
 <Sign text="PICK UP · 수령" position={[-17.2,1.05,20.406]} size={[.95,.26]} dark compact action={{type:'cafe-sign',text:'음료 수령\n받침 위의 준비된 잔을 클릭하거나, 수령대 앞에서 E를 눌러 받아주세요.'}}/>
 </>}
 </group>}
