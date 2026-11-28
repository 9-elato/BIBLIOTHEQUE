import * as THREE from 'three'
import {readFileSync,writeFileSync} from 'node:fs'
import {paddedCloth,pillowGeometry} from './atticFabricSource.mjs'
const chair=readFileSync('scripts/cafeChairSource.txt','utf8')
const backCode=chair.slice(chair.indexOf('const shape=new THREE.Shape()'),chair.indexOf('\n },[])'))
const topCode=chair.slice(chair.indexOf('const shape=new THREE.Shape();shape.moveTo'),chair.indexOf('},[w,d])'))
const back=new Function('THREE',backCode)(THREE)
const top=new Function('THREE','w','d',topCode)(THREE,1,1)
const points=Array.from({length:65},(_,i)=>{const a=i/64*Math.PI*2;return new THREE.Vector3(Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.4*.46,0,Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.4*.34)})
const tail=new THREE.CatmullRomCurve3([[0,0,0],[.45,.07,0],[.9,.36,0],[1.3,.42,0]].map(p=>new THREE.Vector3(...p)))
const parts={chair_back:back,side_table_top:top,attic_quilt:paddedCloth(2.35,1.7,.19),attic_drape:paddedCloth(.43,1.2,.035,true),attic_pillow:pillowGeometry(),pillow_piping:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,true),80,.008,5,true),comet_tail:new THREE.TubeGeometry(tail,24,.026,8,false)}
const seam=[];for(const [x,z,start] of [[.38,.38,0],[-.38,.38,90],[-.38,-.38,180],[.38,-.38,270]])for(let i=0;i<=8;i++){const a=(start+i*90/8)*Math.PI/180;seam.push(new THREE.Vector3(x+Math.cos(a)*.12,0,z+Math.sin(a)*.12))}
parts.seat_piping=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seam,true),64,.003,4,true)
const output={};for(const [name,g] of Object.entries(parts)){const mesh=g.index?g.toNonIndexed():g;output[name]={position:Array.from(mesh.attributes.position.array),normal:Array.from(mesh.attributes.normal.array),uv:mesh.attributes.uv?Array.from(mesh.attributes.uv.array):[]}}
writeFileSync('outputs/custom-input.json',JSON.stringify(output))
