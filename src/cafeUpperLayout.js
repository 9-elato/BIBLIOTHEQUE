// Cafe-local metres. Rendering, collision and the visitor guide share this plan.
export const UPPER_BOUNDS=[-48,-16,15,40.5]
export const UPPER_STAIR_VOID=[-34.25,-31.5,17.8,30.8]
export const PRIVATE_ROOM_LAYOUT=[
 ['바다 사색실','sea',19.25,'숲과 들판 너머 서쪽 바다의 수평선'],
 ['숲 사색실','forest',27.75,'가까운 숲의 가지 사이로 이어지는 들판과 바다'],
 ['들판 사색실','meadow',36.25,'넓은 들판과 해안 숲, 멀리 열린 바다'],
].map(([name,view,z,viewDescription],i)=>({id:'cafe-private-'+i,name,view,viewDescription,x:-43.5,z,turn:-Math.PI/2,level:7.2,doorX:-38,doorZ:z,doorTurn:Math.PI/2,bounds:[-48,-38,15+i*8.5,23.5+i*8.5]}))
export const PRIVATE_PARTITIONS=[
 ...[23.5,32].map(z=>[-48,-38,z-.08,z+.08]),
 ...PRIVATE_ROOM_LAYOUT.flatMap(r=>[[-38.08,-37.92,r.bounds[2],r.z-1.05],[-38.08,-37.92,r.z+1.05,r.bounds[3]]]),
]
const face=(id,label,x,z,span,turn)=>({id,label,x,z,span,turn})
export const EXHIBITION_ROOMS=[
 {id:'salon-1',name:'01 · 살롱의 문',bounds:[-31.5,-24,15,27],walls:[face('north','북쪽 벽',-27.75,15.13,7.1,0),face('west','서쪽 벽',-31.37,22.6,8.1,Math.PI/2),face('south','남쪽 벽',-27.75,26.87,7.1,Math.PI)]},
 {id:'salon-2',name:'02 · 색의 대화',bounds:[-24,-16,15,27],walls:[face('north','북쪽 벽',-20,15.13,7.6,0),face('east','동쪽 벽',-16.13,21,11.6,-Math.PI/2),face('west','서쪽 벽',-23.87,18.9,7.4,Math.PI/2)]},
 {id:'salon-3',name:'03 · 내면의 풍경',bounds:[-24,-16,27,40.5],walls:[face('east','동쪽 벽',-16.13,33.75,13.1,-Math.PI/2),face('south','남쪽 벽',-20,40.37,7.6,Math.PI),face('west','서쪽 벽',-23.87,31.4,8.4,Math.PI/2)]},
 {id:'salon-4',name:'04 · 여운의 방',bounds:[-31.5,-24,27,40.5],walls:[face('north','북쪽 벽',-27.75,27.13,7.1,0),face('west','서쪽 벽',-31.37,31.4,8.4,Math.PI/2),face('south','남쪽 벽',-27.75,40.37,7.1,Math.PI)]},
]
export const EXHIBITION_WALLS=[
 [-24.08,-23.92,15,22.8],[-24.08,-23.92,25.2,35.8],[-24.08,-23.92,38.2,40.5],
 [-31.5,-19.8,26.92,27.08],[-17.4,-16,26.92,27.08],
 [-31.58,-31.42,15,16],[-31.58,-31.42,18.4,35.8],[-31.58,-31.42,38.2,40.5],
]
export const UPPER_OUTER_WALLS=[[-48.08,-47.92,15,40.5],[-48,-16,14.92,15.08],[-48,-16,40.42,40.58],[-16.08,-15.92,15,40.5]]
export const UPPER_GUARDS=[[-34.33,-34.17,17.8,30.72],[-34.33,-31.58,30.72,30.88]]
export function exhibitionSurfaces(room){
 const [l,r,n,s]=room.bounds,parts=[]
 for(const [a,b,c,d] of [...EXHIBITION_WALLS,...UPPER_OUTER_WALLS]){
  if(b-a<.3){const x=(a+b)/2,z1=Math.max(n,c),z2=Math.min(s,d);if(z2-z1>.1&&(Math.abs(x-l)<.2||Math.abs(x-r)<.2))parts.push({x:x+(Math.abs(x-l)<.2?.13:-.13),z:(z1+z2)/2,span:z2-z1,turn:Math.abs(x-l)<.2?Math.PI/2:-Math.PI/2})}
  else{const z=(c+d)/2,x1=Math.max(l,a),x2=Math.min(r,b);if(x2-x1>.1&&(Math.abs(z-n)<.2||Math.abs(z-s)<.2))parts.push({x:(x1+x2)/2,z:z+(Math.abs(z-n)<.2?.13:-.13),span:x2-x1,turn:Math.abs(z-n)<.2?0:Math.PI})}
 }
 return parts
}
export const EXHIBITION_ROUTE=[[-33.2,16.9],[-29.7,17.2],[-27.5,21],[-26,24],[-22,24],[-20,20],[-18.6,23.5],[-18.6,29],[-18.6,33.5],[-20,37],[-27.5,37],[-28.5,33],[-29.8,37],[-33.4,37],[-36,34],[-36,17],[-33.2,16.9]]
export const EXHIBITION_GOODS_RECT=[-29.3,-25.7,39.1,40.1]
// A rail inside each salon leaves the entrances and the marked route clear.
export function displayWall(room){
 if(!Number.isFinite(room?.rail))return null
 const layout=EXHIBITION_ROOMS.find(r=>r.id===room.id)
 if(!layout)return null
 const [l,r,n]=layout.bounds,reverse=room.id==='salon-4'
 const x=reverse?r-1.55:l+1.55,z=n+5.25+Math.min(1,Math.max(0,room.rail))*2.1
 return {...face('rail','이동식 전시벽',x+(reverse?-.115:.115),z,2.65,reverse?-Math.PI/2:Math.PI/2),
  center:x,rect:[x-.1,x+.1,z-1.325,z+1.325]}
}
export function hangingWalls(room){
 const base=EXHIBITION_ROOMS.find(r=>r.id===room.id).walls,extra=displayWall(room)
 return extra?[...base,extra]:base
}
export function exhibitionFramePlacement(roomId,frame,settings){
 const room=EXHIBITION_ROOMS.find(r=>r.id===roomId)||EXHIBITION_ROOMS[0]
 const wall=hangingWalls(settings||room).find(w=>w.id===frame.wall)||room.walls[0]
 const width=Math.max(.4,Math.min(Number(frame.width)||1.6,wall.span-.4,4)),height=Math.max(.4,Math.min(Number(frame.height)||2,4))
 const offset=(Math.max(0,Math.min(1,Number(frame.offset)||0))-.5)*(wall.span-width-.3)
 return {position:[wall.x+Math.cos(wall.turn)*offset,Math.max(height/2+.55,Math.min(Number(frame.y)||2.8,5.8-height/2)),wall.z-Math.sin(wall.turn)*offset],rotation:[0,wall.turn,0],width,height}
}
