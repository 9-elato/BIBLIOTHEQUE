import React,{useEffect,useMemo} from 'react'
import * as THREE from 'three'
import {canReachEvent} from './interactionReach.js'
export const open=(e,station)=>{e.stopPropagation();if(canReachEvent(e))window.dispatchEvent(new CustomEvent('forest-spa-open',{detail:station}))}
export function SpaPlaque({text,position,rotation=[0,0,0],width=1.3,station}){
 const map=useMemo(()=>{const c=document.createElement('canvas');c.width=768;c.height=192;const x=c.getContext('2d');x.fillStyle='#e9ddc5';x.fillRect(0,0,768,192);x.strokeStyle='#a38b61';x.lineWidth=5;x.strokeRect(10,10,748,172);x.fillStyle='#3f3426';x.font='600 69px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,384,96,715);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t},[text]);useEffect(()=>()=>map.dispose(),[map])
 return <mesh position={position} rotation={rotation} onClick={station?e=>open(e,station):undefined}><planeGeometry args={[width,width/4]}/><meshBasicMaterial map={map} toneMapped={false}/></mesh>
}
