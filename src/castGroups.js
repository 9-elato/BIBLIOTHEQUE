import {norm} from './literaryData.js'

export function collectGroups(people){
 const groups=new Map()
 for(const c of people){
  const label=c.group?.trim()||'',key=norm(label)
  if(!groups.has(key))groups.set(key,{key,label,people:[]})
  groups.get(key).people.push(c)
 }
 return [...groups.values()].sort((a,b)=>Number(!a.key)-Number(!b.key))
}

// Only the people selected in the current spoiler range can change membership.
export function assignGroup(people,ids,name,updatedAt=new Date().toISOString()){
 const chosen=new Set(ids),group=name.trim()
 return people.map(p=>chosen.has(p.id)&&p.group!==group?{...p,group,editedAt:updatedAt}:p)
}

// Frame centres are independent of positions in the ungrouped character view.
const gap=26
function separate(frame,placed){
 const free=(x,y)=>placed.every(p=>x+frame.w+gap<=p.x||p.x+p.w+gap<=x||y+frame.h+gap<=p.y||p.y+p.h+gap<=y)
 if(free(frame.x,frame.y))return
 const candidates=placed.flatMap(p=>[
  [p.x-frame.w-gap,frame.y],[p.x+p.w+gap,frame.y],
  [frame.x,p.y-frame.h-gap],[frame.x,p.y+p.h+gap]
 ])
 const distance=([x,y])=>Math.hypot(x-frame.x,y-frame.y)
 const [x,y]=candidates.sort((a,b)=>distance(a)-distance(b)).find(([x,y])=>free(x,y))
 Object.assign(frame,{x,y})
}

export function groupedLayout(groups,positions={},dragging=null){
 const points=new Map()
 const frames=groups.map(({key,label,people})=>{
  const columns=Math.min(6,Math.ceil(Math.sqrt(people.length)))
  return {id:'group:'+key,label:label||'미분류',count:people.length,columns,
   w:Math.max(218,columns*154+16),h:Math.ceil(people.length/columns)*104+60}
 })
 // Pack differently sized sets into centred rows before applying manual moves.
 const target=Math.sqrt(frames.reduce((area,f)=>area+(f.w+gap)*(f.h+gap),0))*1.35
 const rows=[]
 for(const f of frames){
  let row=rows.at(-1)
  if(!row||row.items.length>=2&&row.width+gap+f.w>target&&row.width>target*.55){
   row={items:[],width:0,height:0};rows.push(row)
  }
  row.width+=f.w+(row.items.length?gap:0)
  row.height=Math.max(row.height,f.h)
  row.items.push(f)
 }
 let y=-(rows.reduce((height,row)=>height+row.height+gap,0)-gap)/2
 const pinned=[],automatic=[]
 for(const row of rows){
  let x=-row.width/2
  for(const f of row.items){
   const saved=positions?.[f.id],valid=Number.isFinite(saved?.x)&&Number.isFinite(saved?.y)
   f.x=valid?saved.x-f.w/2:x
   f.y=valid?saved.y-f.h/2:y+(row.height-f.h)/2
   if(valid)pinned.push(f)
   else automatic.push(f)
   x+=f.w+gap
  }
  y+=row.height+gap
 }
 const placed=[]
 for(const f of [...pinned,...automatic]){
  separate(f,placed);placed.push(f)
 }
 if(dragging){
  const f=frames.find(item=>item.id===dragging.id)
  if(f){f.x=dragging.x-f.w/2;f.y=dragging.y-f.h/2}
 }
 let radius=150
 frames.forEach((f,index)=>{
  radius=Math.max(radius,Math.abs(f.x),Math.abs(f.y),f.x+f.w,f.y+f.h)
  groups[index].people.forEach((person,i)=>{
   const row=Math.floor(i/f.columns),length=Math.min(f.columns,f.count-row*f.columns)
   points.set(person.id,{x:f.x+f.w/2+(i%f.columns-(length-1)/2)*154,y:f.y+100+row*104})
  })
 })
 return {points,frames,size:radius*2+30}
}

// On drop, only the moved group should snap away from a collision.
export function placeGroup(frames,id,center){
 const f=frames.find(item=>item.id===id)
 const candidate={...f,x:center.x-f.w/2,y:center.y-f.h/2}
 separate(candidate,frames.filter(item=>item.id!==id))
 return {x:candidate.x+f.w/2,y:candidate.y+f.h/2}
}
