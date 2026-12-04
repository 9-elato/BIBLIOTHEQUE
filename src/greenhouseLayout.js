import {MEADOW_STAIRS} from './eastMeadowLayout.js'
// One source of truth for planting, seating and walking footprints.
export const GARDEN_LEVEL=7.2
export const GREENHOUSE_REGIONS=[[-5.25,5.25,-30,-6.3],[-8.4,-4.95,-17.1,-11],[4.95,8.4,-17.1,-11]]
export const FOUNTAIN={x:0,z:-14,radius:1.32,outerRadius:1.35}
export const POND={x:-6.65,z:-14.6,radius:1.22,outerRadius:1.33}
export const GARDEN_POT_RADII={herb:.32,flower:.46,tropical:.55}
export const GARDEN_LOW_LIGHTS=[{x:-2.4,z:-19.4},{x:2.4,z:-19.4}]
const potRect=(x,z,r)=>[x-r,x+r,z-r,z+r]
export const GARDEN_SEATING=[
 {id:'conservatory-sofa-left',label:'온실 라탄 소파 왼쪽',x:7.15,z:-13,turn:-Math.PI/2,height:.64,side:-.48,style:'sofa'},
 {id:'conservatory-sofa-right',label:'온실 라탄 소파 오른쪽',x:7.15,z:-13,turn:-Math.PI/2,height:.64,side:.48,style:'sofa'},
 {id:'conservatory-pond',label:'연못 옆 철제 벤치',x:-6.7,z:-11.85,turn:Math.PI,height:.62,style:'bench'},
 {id:'conservatory-flowers',label:'온실 정원 전망 자리',x:-3.65,z:-28,turn:-Math.PI/2,height:.62,style:'chair',zone:'outlook',entry:{x:-3.65,z:-26.75}},
 {id:'conservatory-reading',label:'온실 식물 품 안락의자',x:2.6,z:-25.8,turn:-Math.PI/2,height:.62,style:'chair',zone:'botanical'},
]
export const HERBS=[{name:'로즈마리',x:-2.9,z:-9.4,type:'rosemary'},{name:'라벤더',x:2.9,z:-10.4,type:'lavender'},{name:'타임',x:-2.9,z:-11.2,type:'thyme'},{name:'민트',x:2.9,z:-12.1,type:'mint'},{name:'바질',x:-2.9,z:-12.8,type:'basil'}]
export const TROPICALS=[
 {name:'야자수',type:'palm',x:-3.5,z:-22.7,scale:1.2},
 {name:'바나나',type:'banana',x:3.3,z:-22.5,scale:1.2},
 {name:'알로카시아',type:'alocasia',x:1.5,z:-21.2,scale:.85},
 {name:'몬스테라',type:'monstera',x:-1.6,z:-21.5,scale:1},
 {name:'필로덴드론',type:'philodendron',x:-3.6,z:-20.3,scale:.9},
 {name:'고사리',type:'fern',x:3.7,z:-20.2,scale:.85},
 {name:'휴식자리 고사리',type:'fern',x:3.9,z:-24.6,scale:.55},
 {name:'휴식자리 필로덴드론',type:'philodendron',x:3.9,z:-26.9,scale:.55},
]
export const FLOWERS=[[-4.45,-8.5,'rose'],[-4.45,-10.4,'hydrangea'],[4.45,-10.6,'fuchsia'],[-4.4,-18.6,'begonia'],[4.5,-16.1,'geranium'],[-4.3,-16.8,'daisy']]
export const GARDEN_SOLIDS=[
 {id:'conservatory-sofa',rect:[6.65,7.68,-14.25,-11.75]},
 {id:'conservatory-bench',rect:[-7.85,-5.55,-12.35,-11.35]},
 {id:'conservatory-flower-chair',rect:[-4.17,-3.13,-28.6,-27.4]},
 {id:'conservatory-reading-chair',rect:[2.08,3.12,-26.4,-25.2]},
 {id:'conservatory-tea',rect:[5.2,6.3,-16.25,-15.15]},
 ...HERBS.map((p,i)=>({id:'conservatory-herb-'+i,rect:potRect(p.x,p.z,GARDEN_POT_RADII.herb+.01)})),
 ...FLOWERS.map(([x,z],i)=>({id:'conservatory-flower-'+i,rect:potRect(x,z,GARDEN_POT_RADII.flower+.01)})),
 ...TROPICALS.map((p,i)=>({id:'conservatory-tropical-'+i,rect:potRect(p.x,p.z,GARDEN_POT_RADII.tropical*p.scale+.01)})),
 ...GARDEN_LOW_LIGHTS.map((p,i)=>({id:'conservatory-low-light-'+i,rect:potRect(p.x,p.z,.15)})),
]
export function gardenWaterBlocks(x,z,r=.23){return [FOUNTAIN,POND].some(p=>Math.hypot(x-p.x,z-p.z)<p.outerRadius+r)}
export function glassDoorBlocks(x,z,door,r=.23){
 if(!door)return false
 const a=(door.amount||0)*Math.PI/2
 return [-1,1].some(side=>{const ax=side*1.4,az=-6.95,dx=-side*1.4*Math.cos(a),dz=1.4*Math.sin(a)*(door.swing??-1);const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-ax-t*dx,z-az-t*dz)<r+.05})
}
function sweptGlassDoorBlocks(door,player,from,to){
 if(!player||(Number.isFinite(player.level)&&Math.abs(player.level-GARDEN_LEVEL)>.1))return false
 const steps=Math.max(1,Math.ceil(Math.abs(to-from)/.02))
 for(let i=0;i<=steps;i++)if(glassDoorBlocks(player.x,player.z,{...door,amount:from+(to-from)*i/steps}))return true
 return false
}
export function canToggleGlassDoor(door,player){
 const swing=!door.open&&(door.amount||0)<.02?(player.z<-6.95?1:-1):(door.swing??-1)
 return !sweptGlassDoorBlocks({...door,swing},player,door.amount||0,door.open?0:1)
}
export function toggleGlassDoor(door,player){
 if(!canToggleGlassDoor(door,player))return false
 if(!door.open&&(door.amount||0)<.02)door.swing=player.z<-6.95?1:-1
 door.open=!door.open;return true
}
export function advanceGlassDoor(door,dt,player){
 const current=door.amount||0,target=door.open?1:0,step=Math.max(0,dt)/.65
 const next=target>current?Math.min(target,current+step):Math.max(target,current-step)
 if(next!==current&&sweptGlassDoorBlocks(door,player,current,next)){
  // A visitor can enter after E was pressed; never animate a panel through them.
  if(!door.open)door.open=true
  return current
 }
 door.amount=next;return next
}

// Side glazing exactly meets the side alcove returns and the rear gable.
// Both side bays close continuously between the front and rear return walls.
export const GREENHOUSE_ALCOVE_BACK=-17.2
export const GREENHOUSE_ALCOVE_FRONT=-11
export const GREENHOUSE_ALCOVE_PANELS=Array.from({length:3},(_,i)=>{
 const w=(GREENHOUSE_ALCOVE_FRONT-GREENHOUSE_ALCOVE_BACK)/3
 return {z:GREENHOUSE_ALCOVE_BACK+(i+.5)*w,w}
})
export const GREENHOUSE_SIDE_PANELS=[{z:-8.9,w:4.2},{z:-23.8,w:13.2}]
export const GREENHOUSE_GABLE={halfWidth:5.4,eave:4.35,ridge:6.46,front:-6.8,back:-30.4}

export const GREENHOUSE_HEIGHT_SCALE=1.75
export const GREENHOUSE_DOOR_HEIGHT=3.4
export const GREENHOUSE_CEILING_LAMP_Y=5.7
export const greenhouseCeilingAt=x=>(6.44-Math.abs(x)*.389)*GREENHOUSE_HEIGHT_SCALE

// The east bay meets the outdoor stair: retain a framed opening rather than
// filling this deliberate connection with a floor-to-ceiling glass panel.
export const GREENHOUSE_MEADOW_PORTAL={x:8.5,z:MEADOW_STAIRS.to[2],width:MEADOW_STAIRS.width,height:GREENHOUSE_DOOR_HEIGHT}
export const GREENHOUSE_EAST_ALCOVE_PANELS=[
 [GREENHOUSE_ALCOVE_BACK,GREENHOUSE_MEADOW_PORTAL.z-GREENHOUSE_MEADOW_PORTAL.width/2],
 [GREENHOUSE_MEADOW_PORTAL.z+GREENHOUSE_MEADOW_PORTAL.width/2,GREENHOUSE_ALCOVE_FRONT],
].map(([back,front])=>({z:(back+front)/2,w:front-back}))
