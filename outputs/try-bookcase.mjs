import React,{act} from 'react'
import {createRoot,extend} from '@react-three/fiber'
import {createRequire} from 'node:module'
const THREE=createRequire(import.meta.url)('three')
import {Bookcase} from './bookcase-component.mjs'
import {GENRES} from '../src/layout.js'
globalThis.IS_REACT_ACT_ENVIRONMENT=true
globalThis.document={createElement(){return {getContext:()=>({fillRect(){},strokeRect(){},fillText(){}})}}}
extend(THREE)
const canvas={width:400,height:400,addEventListener(){},removeEventListener(){}}
const gl={domElement:canvas,render(){},setSize(){},setPixelRatio(){},shadowMap:{},xr:{addEventListener(){},removeEventListener(){}},getContext(){return {}}}
const root=createRoot(canvas)
let state
await root.configure({gl,frameloop:'never',dpr:1,size:{width:400,height:400},onCreated:s=>{state=s}})
await act(async()=>{root.render(React.createElement(Bookcase,{item:{x:0,z:-4.9,number:1,books:[{id:'a',title:'sample',pages:200}]},genre:GENRES[0],onPick:console.log,onGenre:console.log}))})
let visible=0,batches=0
state.scene.traverseVisible(n=>{if(n.isMesh)visible++;if(n.name==='Static decoration batch')batches++})
console.log({visible,batches,children:state.scene.children.length})
await act(async()=>root.unmount())

