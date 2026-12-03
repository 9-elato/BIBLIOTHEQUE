import {MeshPhysicalMaterial,Color,DoubleSide} from 'three'
export const EYE_COLOR=[.006048833,.005605392,.005181517]
export function avatarEyeMaterial(){return new MeshPhysicalMaterial({name:'Shared onyx eyes',color:new Color().fromArray(EYE_COLOR),roughness:.315,metalness:0,sheen:0,side:DoubleSide})}
export function eyeOpenness(time,relax=0){return (1-.85*Math.max(0,Math.min(1,relax)))*(1-Math.max(0,1-Math.abs(time%4.9-4.72)/.105)**2*.9)}
