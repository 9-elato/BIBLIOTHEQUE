import {canPin,idFor,located,norm,split,visible} from './literaryData.js'
import {positionInBook} from './recordWorkflow.js'

export const hasPoint=p=>located({...p,verified:true})
export function readingRange(book,entry){
 const {page}=positionInBook(entry?.journal?.progress,book.pages)
 return {scope:book.status==='완독'?'full':page?'reading':'none',page}
}

// A name from the author notebook is a lead, never a guessed geographical point.
export function mapEntries(books,archive,showAll=false){
 return books.flatMap(book=>{
  const entry=archive.books[book.id]||{},profile=archive.profiles?.[idFor('author',book.author)]
  const {scope,page}=readingRange(book,entry)
  const saved=entry.places||[]
  const rows=saved.filter(p=>p.name?.trim()&&(showAll||visible(p,scope,page)))
  for(const [field,type] of [['birthplace','작가 출생지'],['activityPlace','작가 활동지']]){
   const value=entry.meta?.[field]||book[field]||profile?.[field]
   const names=field==='activityPlace'?split(value):[value]
   for(const name of names){
    if(!norm(name)||[...saved,...rows].some(p=>p.type===type&&norm(name)===norm(p.name)))continue
    rows.push({id:field+'-'+norm(name),type,name,seed:true,scope:'none'})
   }
  }
  return rows.map(p=>({...p,book,key:JSON.stringify([book.id,p.id])}))
 })
}

// Change only the selected book's saved location. Metadata suggestions become
// independent place entries on the first confirmed pin.
export function setMapPin(archive,target,point){
 const id=target.book.id,entry=archive.books[id]||{},places=[...entry.places||[]]
 if(!canPin(target)||point&&!hasPoint(point))return archive
 let index=places.findIndex(p=>p.id===target.id)
 if(target.seed){
  if(!point||places.some(p=>p.type===target.type&&norm(p.name)===norm(target.name)))return archive
  index=places.length
  places.push({id:target.id,type:target.type,name:target.name,scope:'none'})
 }
 const old=places[index]
 if(!old||!canPin(old)||old.name!==target.name||old.type!==target.type)return archive
 places[index]={...old,lat:point?.lat??'',lon:point?.lon??'',verified:Boolean(point),reality:'real',confirmedReal:true}
 return {...archive,books:{...archive.books,[id]:{...entry,places}}}
}

// The atlas joins the east and west edges at ±180°. Close each fragment
// on its own side so SVG never draws a chord across the whole world.
export function splitCoastline(ring){
 const parts=[[]]
 for(const [lon,lat] of ring){
  const part=parts.at(-1),previous=part.at(-1)
  if(previous&&Math.abs(previous[0]-lon)>180){
   const edge=previous[0]>0?180:-180
   const y=Math.abs(lon)===180?lat:previous[1]
   part.push([edge,y])
   parts.push([[-edge,y]])
  }
  parts.at(-1).push([lon,lat])
 }
 if(parts.length>1)parts[0]=parts.pop().concat(parts[0])
 for(const part of parts){
  const start=part[0],end=part.at(-1)
  if(start&&Math.abs(start[0]-end[0])>180){
   const pole=start[1]>0?90:-90
   part.push([end[0],pole],[start[0],pole])
  }
 }
 return parts
}

const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
export const world={x:360,y:180,k:1}
export const project=p=>({x:(+p.lon+180)*2,y:(90-p.lat)*2})
// A reading itinerary follows the saved order of settings within one book.
// Do not imply links between different works, or between a writer and a character.
export function settingRoute(places,id){
 if(!id)return []
 return places.filter(p=>String(p.book.id)===id&&p.type==='배경'&&located(p)).map(project)
}
export function routeView(points){
 if(!points.length)return world
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y)
 const west=Math.min(...xs),east=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
 return viewport((west+east)/2,(top+bottom)/2,Math.min(550/(east-west),265/(bottom-top),24))
}
export const unproject=({x,y})=>({lon:+(x/2-180).toFixed(4),lat:+(90-y/2).toFixed(4)})
export function viewport(x,y,scale){
 const k=clamp(scale,1,32)
 return {x:clamp(x,360/k,720-360/k),y:clamp(y,180/k,360-180/k),k}
}
// Keep the same point below the pointer throughout a zoom or two-finger drag.
export function moveView(view,from,to,ratio=1){
 const k=clamp(view.k*ratio,1,32)
 return viewport(view.x+(from.x-360)/view.k-(to.x-360)/k,view.y+(from.y-180)/view.k-(to.y-180)/k,k)
}
