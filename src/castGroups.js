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

// Grouped coordinates are a view, never written to the free arrangement.
export function groupedLayout(groups){
 const points=new Map(),frames=[]
 const count=groups.reduce((n,g)=>n+g.people.length,0)
 const columns=Math.max(2,Math.min(6,Math.ceil(Math.sqrt(count))))
 const w=columns*154+12
 let top=0
 for(const g of groups){
  const rows=Math.ceil(g.people.length/columns),h=rows*102+56
  frames.push({x:-w/2,y:top,w,h,label:g.label||'미분류',count:g.people.length})
  g.people.forEach((person,i)=>{
   const column=i%columns,row=Math.floor(i/columns),length=Math.min(columns,g.people.length-row*columns)
   points.set(person.id,{x:(column-(length-1)/2)*154,y:top+93+row*102})
  })
  top+=h+22
 }
 const height=top-22
 for(const item of [...points.values(),...frames])item.y-=height/2
 return {points,frames,size:Math.max(w,height)+20}
}
