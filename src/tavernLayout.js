import {alleyZ} from './alleyPlacement.js'
export const TAVERN_NAME='THE LEAKY CAULDRON'
export const TAVERN_SIZE=[18,22,5.3]
export const TAVERN_INNER={x:250,z:60,turn:Math.PI,w:18,d:22}
export const TAVERN_OUTER={x:-9,z:alleyZ(65),turn:Math.PI,w:12,d:10}
export const tavernLocal=(s,x,z)=>[(x-s.x)*Math.cos(s.turn)-(z-s.z)*Math.sin(s.turn),(x-s.x)*Math.sin(s.turn)+(z-s.z)*Math.cos(s.turn)]
export const tavernWorld=(x,z,room=TAVERN_INNER)=>({x:room.x+Math.cos(room.turn)*x+Math.sin(room.turn)*z,z:room.z-Math.sin(room.turn)*x+Math.cos(room.turn)*z})
export const TAVERN_FIXTURES=[
 {id:'bar',type:'counter',x:-6.1,z:-1,w:1.5,d:9},
 {id:'bottles',type:'shelf',x:-8.35,z:-1,w:.65,d:10},
 {id:'hearth',type:'fireplace',x:7.65,z:0,w:1.6,d:3.6},
 {id:'logs',type:'display',x:7.6,z:-3,w:.7,d:.8},
 {id:'table-a',type:'round',x:2.9,z:5.3,w:1.65,d:1.65},
 {id:'table-b',type:'round',x:-2,z:1.4,w:1.55,d:1.55},
 {id:'fireside-table',type:'round',x:4.35,z:0,w:1.1,d:1.1},
 {id:'reading-table',type:'round',x:6.1,z:-6.5,w:.85,d:.85},
 {id:'chair-a',type:'chair',x:2.9,z:7,w:.85,d:.9,turn:Math.PI},
 {id:'chair-b',type:'chair',x:4.7,z:5.3,w:.85,d:.9,turn:-Math.PI/2},
 {id:'chair-c',type:'chair',x:-2,z:3.05,w:.85,d:.9,turn:Math.PI},
 {id:'chair-d',type:'chair',x:-3.65,z:1.4,w:.85,d:.9,turn:Math.PI/2},
 {id:'hearth-armchair-a',type:'armchair',x:4.4,z:1.85,w:1.25,d:1.25,turn:Math.PI},
 {id:'hearth-armchair-b',type:'armchair',x:4.4,z:-1.85,w:1.25,d:1.25,turn:0},
 {id:'reading-armchair',type:'armchair',x:7.55,z:-6.5,w:1.25,d:1.25,turn:-Math.PI/2},
 // Stone pockets keep the parked bricks away from visitors on both sides.
 ...[-1,1].map(a=>({id:'brick-pocket-'+a,type:'pocket',x:a*2.6,z:-10.5,w:2.4,d:.6})),
]
export const TAVERN_SEATS=TAVERN_FIXTURES.filter(f=>['chair','armchair'].includes(f.type)).map(f=>{
 const turn=Math.PI+(f.turn||0),anchor=tavernWorld(f.x,f.z),entry=tavernWorld(f.x+Math.sin(f.turn||0)*1.15,f.z+Math.cos(f.turn||0)*1.15)
 // Side approaches leave room between the table and the visitor's knees.
 if(f.id==='chair-a')Object.assign(entry,tavernWorld(1.65,6.7))
 if(f.id==='chair-b')Object.assign(entry,tavernWorld(4.9,6.55))
 if(f.id==='chair-c')Object.assign(entry,tavernWorld(-.7,3.05))
 if(f.id==='reading-armchair')Object.assign(entry,tavernWorld(7.55,-5.05))
 if(f.id.startsWith('hearth-armchair'))Object.assign(entry,tavernWorld(3.0,f.z))
 if(f.id==='chair-d')Object.assign(entry,tavernWorld(-3.65,2.65))
 return {id:'tavern-'+f.id,label:f.id.startsWith('hearth')?'리키 콜드런 난롯가 안락의자':f.id.startsWith('reading')?'리키 콜드런 구석 독서석':'리키 콜드런 원형 테이블 의자',turn,level:0,height:f.type==='armchair'?.62:.55,anchor,entry}
})
export const TAVERN_HINT='이 멍청하고, 살찐 쥐를 노랗게 바꾸어라'
export const TAVERN_RUNES=[{id:'sunshine',symbol:'☀',label:'Sunshine',meaning:'햇빛이여',row:7,col:5},{id:'daisies',symbol:'✿',label:'daisies',meaning:'데이지여',row:5,col:6},{id:'butter-mellow',symbol:'▰',label:'butter mellow',meaning:'버터 멜로우여',row:8,col:6},{id:'turn-yellow',symbol:'Y',label:'Turn yellow',meaning:'노랗게 바꾸어라',row:6,col:4}]
export const TAVERN_SEQUENCE=['sunshine','daisies','butter-mellow','turn-yellow']
const brickW=.58,brickH=.28
let left=0,right=0
export const TAVERN_BRICKS=Array.from({length:12*13},(_,i)=>{
 const row=Math.floor(i/13),col=i%13,x=(col-6)*brickW,y=(row+.5)*brickH
 const moving=Math.abs(x)<1.5&&y<1.75+Math.sqrt(Math.max(0,1.5**2-x*x))
 const side=x<0?-1:1,rank=moving?(side<0?left++:right++):0
 const rune=TAVERN_RUNES.find(r=>r.row===row&&r.col===col)
 return {id:'brick-'+row+'-'+col,row,col,rune:rune?.id,moving,side,rank,start:[x,y,0],end:moving?[side*(1.9+rank%3*brickW),(.5+Math.floor(rank/3))*brickH+.1,.43]:[x,y,0],size:[brickW-.026,brickH-.024,.24]}
})
const movingBricks=TAVERN_BRICKS.filter(b=>b.moving)
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
export function tavernBrickPose(brick,progress){
 if(!brick.moving)return brick.start
 const t=Math.max(0,Math.min(1,progress*movingBricks.length-movingBricks.indexOf(brick)))
 if(t===0)return brick.start
 if(t===1)return brick.end
 // One brick at a time: withdraw, clear the wall, slide/raise, then settle.
 // A separate depth lane avoids both the remaining wall and parked bricks.
 if(t<.3){const u=t/.3,withdraw=brick.rank%3===0&&brick.start[1]<2.8;return [brick.start[0],brick.start[1],withdraw&&u<.3?-.32*Math.sin(u/.3*Math.PI):.9*smooth((u-(withdraw?.3:0))/(withdraw?.7:1))]}
 if(t<.8){const u=smooth((t-.3)/.5);return [brick.start[0]+(brick.end[0]-brick.start[0])*u,brick.start[1]+(brick.end[1]-brick.start[1])*u,.9]}
 return [brick.end[0],brick.end[1],.9+(.43-.9)*smooth((t-.8)/.2)]
}
export function tavernGateBlocks(x,z,room,open){
 const back=-room.d/2
 if(!open&&Math.abs(x)<1.74&&Math.abs(z-back)<1.6)return true
 return Math.abs(x)>1.4&&Math.abs(x)<3.82&&Math.abs(z-back)<1.6
}
export function tavernDoorBlocks(x,z,amount){
 const a=amount*1.48,dx=x+1.5,dz=z-5
 const along=dx*Math.cos(a)-dz*Math.sin(a),across=dx*Math.sin(a)+dz*Math.cos(a)
 return along>-.23&&along<3.23&&Math.abs(across)<.31
}
