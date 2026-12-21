import {WORLDS,BETWEEN_SEATS,STAND_X,STAND_Z} from './between/plan.js'
import {CINEMA_LOCAL_CHAIRS} from './cafeExpansion.js'
import {CINEMA_ROOM} from './cinemaRoomLayout.js'
import {journal} from './between/journal.js'
import {ART_SEATS,ART_SOLIDS,ROOMS,inBounds,LOFT,TABLE_POSITIONS,station} from './arts/plan.js'
import {artsSnapshot} from './arts/collection.js'
import {GARDENS,seats as conservatorySeats,waterBed,beds,habitats,isInside} from './conservatory/plan.js'
import {catalog} from './conservatory/catalog.js'
import {SPA_ROOMS,SPA_ONSEN,SPA_FIXTURES,GARDEN_BATHS} from './forestSpaLayout.js'
import {SOFAS,DESKS,makeStacks} from './layout.js'
import {ALLEY_SHOPS,shopFixtures,shopBounds,shopPoint} from './villageLayout.js'
import {TABLES} from './placements.js'
import {WING_FURNITURE} from './stacksLayout.js'
import {CAFE_LOCAL_SEATS,CAFE_SEAT_TURNS,CAFE_BAR_PARTS,CAFE_NOOKS} from './cafeLayout.js'
import {BOOK_BAYS,GOODS_ISLAND,CURATION_CASE} from './cafeZoning.js'
import {COPY_DESK,RAIN_BENCH,RAIN_TABLE} from './quietLayout.js'
import {SCENT_ROOM,SCENT_FIXTURES} from './scentRoomLayout.js'
import {READING_CHAIRS,STUDY_CHAIR} from './roomFurniture.js'
import {STUDY_LAMP_TABLE,STUDY_RECORD_CONSOLE} from './studyFurnitureLayout.js'
import {GARDEN_SEATING,HERBS,TROPICALS,FLOWERS,FOUNTAIN,POND} from './greenhouseLayout.js'
import {BOOK_BAR,BOOK_TABLE} from './readingLoungeLayout.js'
import bookBar from './bookBarFurniture.json' with {type:'json'}
import {atticX,ATTIC_TERRACE_BOUNDS} from './atticLayout.js'
import {TERRACE_MODEL_SOLIDS} from './terraceFurnitureBounds.js'
import {BASEMENT_BOUNDS,BASEMENT_PORTAL,SPRING_DRY_BENCH} from './basementLayout.js'
import {SPRING_TEA} from './springRest.js'

const item=(id,type,x,z,w,d,extra={})=>({id,type,x,z,w,d,...extra})
const rectItem=(id,type,[l,r,t,b],extra={})=>item(id,type,(l+r)/2,(t+b)/2,r-l,b-t,extra)
const sofa=(s,id)=>item(id,'sofa',s.x,s.z,s.seats*.72+.35,1.1,{turn:s.turn,seats:s.seats,tone:s.color})
const furniture=(bounds,items,inset=[.06,.06,.06,.06])=>({bounds,items,inset})

// Shared scene constants are used wherever the 3D room exposes them. Remaining
// fixed fixtures mirror the meshes in LoungeRoom, CoastalStudy and AtticComfort.
export function roomFurniture(room,stackLayout={}){
 const id=room.id,name=room.name
 if(Object.hasOwn(GARDENS,id)){
  const [label,bounds]=GARDENS[id],items=[]
  for(const {id:key,x,z,zone,kind} of catalog){
   if(label!==zone||kind==='생물'||key==='garden-lily')continue
   if(key==='garden-rib')items.push(item(key,'display',x,z,6.85,2.04))
   else if(kind==='석상')items.push(item(key,'statue',x,z,key==='garden-gorgon'?2.74:1.65,1.62))
   else if(kind==='식물')items.push(item(key,'plant',x,z,1.26,1.26))
   else items.push(item(key,key==='garden-desk'?'desk':'table',x,z,key==='garden-desk'?3.73:1.32,1.16))
  }
  if(id==='grandGlass')items.push(item('glass-pond','pond',waterBed.x,waterBed.z,waterBed.rx*2,waterBed.rz*2))
  if(id==='ancient'||id==='reptile')for(const [name,rect] of Object.entries(habitats)){
   if(isInside(rect[0],rect[2],bounds))items.push(rectItem(name,'habitat',rect))
  }
  if(id!=='skyPlants'&&id!=='seedVault'){
   beds.forEach(([l,r,n,s],i)=>{
    if(isInside(l,n,bounds))items.push(item('bed-'+i,'planter',(l+r)/2,(s+n)/2,Math.min(2.5,r-l),Math.min(2.5,s-n)))
   })
   for(const seat of conservatorySeats)if(isInside(seat.x,seat.z,bounds))items.push(item(seat.id,seat.id==='glass-bergere'?'chair':'sofa',seat.x,seat.z,seat.id==='glass-bergere'?1:2.35,.86,{turn:seat.turn,seats:2}))
  }
  return furniture(bounds,items,[0,0,0,0])
 }
 if(room.discovered){
  const p=WORLDS[id]
  if(p){
   const {x,z,w,d}=p,seat=BETWEEN_SEATS.find(([key])=>key==='reading-'+id)
   const items=seat?[item(id+'-chair','chair',seat[2],seat[3],1,1,{turn:seat[4]}),item(id+'-desk','desk',x,z-d/2+2.5,3.2,1.8)]:[]
   if(id==='unread'||id==='letters')for(const a of [-1,1])items.push(item(id+'-shelf-'+a,'shelf',x+a*(w/2-.34),z,.68,d-.7))
   if(id==='passage')for(let i=-3;i<=3;i++)items.push(item('arch-'+i,'rug',x,z+i*4.6,3.42,1.33))
   return furniture([x-w/2,x+w/2,z-d/2,z+d/2],items)
  }
  if(id==='shelter')return furniture([-15.5,-12.35,27.4,32.6],[item('platform-settle','sofa',-14.54,31,2.19,.73,{turn:Math.PI/2,seats:3})],[.03,.56,.31,.13])
  if(id==='court')return furniture([-27,-15,35,45.5],[item('pond','round',-20.8,39.8,3.68,3.68),item('briar-settle','sofa',-24.8,42.6,2.2,.76,{seats:2,turn:Math.PI/2})])
 }
 if(ROOMS[id]&&name===ROOMS[id][0]){
  const bounds=ROOMS[id][1]
  const fixtures=ART_SOLIDS.filter(s=>s.floor===LOFT&&inBounds((s.rect[0]+s.rect[1])/2,(s.rect[2]+s.rect[3])/2,bounds))
  const props=fixtures.map(s=>rectItem(s.id,ART_SEATS.some(([key])=>s.id==='arts-'+key)?'sofa':s.id.includes('scores')?'shelf':s.id.includes('barre')?'counter':'table',s.rect))
  if(id==='movement')for(const key of ['yoga','stretch','weights','pilates']){
   const {x,z}=station(key)
   props.push(item(key,'rug',x,z,2.72,1.51))
  }
  if(id==='salon')props.push(item('salon-table','round',...TABLE_POSITIONS[artsSnapshot().table],1.32,1.32))
  return furniture(bounds,props)
 }
 if(id==='arcade'&&name==='온실 회랑')return furniture(room.space,[item('arcade-seat','sofa',12.8,-7.99,2.24,.8,{seats:2})])
 const shop=ALLEY_SHOPS.find(s=>s.id===id)
 if(shop)return furniture(shopBounds(shop),shopFixtures(shop).map(f=>{const [x,z]=shopPoint(shop,f.x,f.z);return item(shop.id+'-'+f.id,f.type,x,z,f.w,f.d,{turn:shop.turn})}),[.08,.08,.22,.06])
 if(name==='북카페 영화관')return furniture([-34,-16,CINEMA_ROOM.back,CINEMA_ROOM.front],[item('cinema-screen','screen',-23,CINEMA_ROOM.screen,CINEMA_ROOM.screenWidth,.35),...CINEMA_LOCAL_CHAIRS.map(([x,z],i)=>item('cinema-'+i,'sofa',x,z,1.6,2.3,{seats:1,turn:Math.PI}))])
 if(name==='북카페 테라스')return furniture([-16,-12.8,15,31],[17.2,28.1].map(z=>item('cafe-terrace-'+z,'sofa',-14.9,z,.77,2.5,{seats:2,turn:Math.PI/2})))
 if(id==='lounge')return furniture([-20.5,-7.15,-6.6,6.6],[
  item('lounge-rug','rug',-13.66,-.25,7,7.2),item('lounge-fireplace','fireplace',-13.8,-5.9,4.3,1.4),
  ...SOFAS.map((s,i)=>sofa(s,'lounge-sofa-'+i)),item('lounge-table','table',-13.4,.15,1.75,.85),
  item('lounge-log-store','shelf',-16.35,-5.8,1.3,.8),
 ],[.07,.07,.26,.07])
 if(id==='main')return furniture([-7.5,7.5,-6.8,7.2],[
  item('hall-rug','rug',0,1.75,6,4.4),...TABLES.filter(t=>t.id==='central').map(t=>item(t.id,'desk',t.x,t.z,t.width,t.depth)),
  item('hall-chair-north','chair',0,.2,1,.8),item('hall-chair-south','chair',0,3.35,1,.8,{turn:Math.PI}),
  item('hall-console','shelf',3.8,-5.9,3.4,.6),
 ],[.16,.08,.26,.07])
 if(id==='stacks'&&name==='서가'){
  const layout=stackLayout.sections?stackLayout:makeStacks([]),end=stackLayout.end||layout.end
  return furniture([7.5,end,-6.4,6.4],[
   ...layout.sections.flatMap(s=>s.cases.map((c,i)=>item(s.genre.id+'-'+i,'shelf',c.x,c.z,3.1,.85))),
   ...DESKS.map(([x,z],i)=>item('reading-desk-'+i,'desk',x,z,2.05,1.45)),
   item('forest-sofa','sofa',10,4.05,3.4,1.2,{turn:Math.PI,seats:2}),item('forest-tea','table',10,2.2,1.1,.7),
  ],[.04,.03,.24,.06])
 }
 if(id==='stacks')return furniture([-1,12,-16,16],WING_FURNITURE.map(f=>item(f.id,['sofa','window'].includes(f.kind)?'sofa':'cushion',f.x,f.z,f.w,f.d,{turn:f.turn,seats:3})))
 if(id==='cafe')return furniture([-34,-16,15,31],[
  ...BOOK_BAYS.map(b=>item(b.id,'shelf',b.x,b.z,b.width,b.depth)),
  rectItem('cafe-goods','display',GOODS_ISLAND.rect),item('cafe-curation','shelf',CURATION_CASE.x,CURATION_CASE.z,CURATION_CASE.width,CURATION_CASE.depth),
  ...CAFE_BAR_PARTS.map(p=>item(p.id,'counter',p.p[0],p.p[2],p.top[0],p.top[2])),
  rectItem('copy-desk','desk',COPY_DESK.rect),
  ...CAFE_LOCAL_SEATS.map(([x,z],i)=>item('cafe-seat-'+i,i===4?'cushion':'sofa',x,z,1.2,1.1,{turn:CAFE_SEAT_TURNS[i],seats:1})),
  ...CAFE_NOOKS.filter(p=>p.id.includes('table')||p.id==='hearth').map(p=>item(p.id,p.id==='hearth'?'fireplace':'table',p.p[0],p.p[2],p.s[0],p.s[2])),
 ],[.08,.08,.25,.06])
 if(name==='개인 작업실')return furniture([-7.1,7.1,-29.3,-19],[
  item('study-rug','rug',-3.8,-24.3,3.2,3.6),item('study-north-desk','desk',0,-28.45,13.7,1.5),
  item('study-west-desk','desk',-6.15,-25.25,1.5,7),item('study-writing-chair','chair',0,-26.65,1.1,1,{turn:Math.PI}),
  item(STUDY_CHAIR.id,'chair',STUDY_CHAIR.x,STUDY_CHAIR.z,1.2,1.3),
  item('pen-table','round',STAND_X[journal().stand],STAND_Z,.72,.72),
  item('study-window-bench','sofa',-5.4,-19.85,2.22,.82,{turn:Math.PI,seats:2}),
  rectItem('study-record-console','record',STUDY_RECORD_CONSOLE.rect),rectItem('study-lamp-table','table',STUDY_LAMP_TABLE.rect),
 ],[.06,.06,.25,.07])
 if(name==='향과 차의 방')return furniture(SCENT_ROOM.rect,[...SCENT_FIXTURES.map(f=>rectItem(f.id,f.kind==='perfume'?'display':'counter',f.rect)),item('tea-circle','round',-4.6,-18.1,.85,.85),item('tea-seat','chair',-2.29,-18.11,.86,.86,{turn:-Math.PI/2})],[.09,.09,.49,.08])
 if(id==='veranda')return furniture([-20.5,-9,-13.7,-7.15],[
  item('veranda-rug','rug',-15,-11,8,4.2),item('veranda-tea','table',-15,-11,1.75,1.1),
  ...[-17.5,-12.5].map(x=>item('veranda-seat-'+x,'cushion',x,-11.8,1.25,1.25)),
  item('veranda-plant','plant',-19.2,-8.5,.8,.8),
 ],[.08,.08,.36,.08])
 if(id==='corridor'&&name==='북쪽 복도'&&room.label)return furniture([-2.2,2.2,-15,-6.8],[
  item('corridor-runner','rug',0,-9.7,2.2,4.3),item('secret-bookcase','shelf',0,-14.5,3,.6),
 ],[.11,.11,.08,.08])
 if(id==='vestibule')return furniture([-2.65,2.65,7.2,11.6],[
  item('vestibule-console','shelf',-2.3,9.5,.55,1.7),item('vestibule-coat','plant',2.1,10,.4,.4),
 ])
 if(id==='greenhouse'&&room.label)return furniture([-8.4,8.4,-30,-6.3],[
  ...TROPICALS.map((p,i)=>item('tropical-'+i,'plant',p.x,p.z,1.1*p.scale,1.1*p.scale)),
  ...HERBS.map((p,i)=>item('herb-'+i,'planter',p.x,p.z,.65,.65)),
  ...FLOWERS.map(([x,z],i)=>item('flower-'+i,'planter',x,z,.8,.8)),
  item('fountain','fountain',FOUNTAIN.x,FOUNTAIN.z,FOUNTAIN.radius*2,FOUNTAIN.radius*2),item('pond','pond',POND.x,POND.z,POND.radius*2,POND.radius*2),
  ...GARDEN_SEATING.filter(s=>s.id!=='conservatory-sofa-right').map(s=>item(s.id,s.style==='chair'?'chair':'sofa',s.x,s.z,s.style==='chair'?1:2.1,1,{turn:s.turn,seats:2})),
  item('herb-station','counter',5.75,-15.7,1.1,1.1),
 ],[0,0,0,0])
 if(id==='reading')return furniture(bookBar.room,[
  rectItem('book-bar','counter',BOOK_BAR.rect),item('bookbar-rug','rug',12.3,0,6.4,6.4),
  item('bookbar-curve','curve',bookBar.centerX,0,bookBar.radius*2,bookBar.radius*2),
  item('bookbar-table','table',BOOK_TABLE.x,0,BOOK_TABLE.width,BOOK_TABLE.depth),
  item('bookbar-east-books','shelf',18,0,.7,11.3),item('bookbar-south-books','shelf',12.7,5.9,9.1,.65),
 ],[.04,.04,.03,.03])
 if(id==='attic')return furniture(room.space,[
  item('attic-rug','rug',atticX(-15.2),-.4,5.5,5.9),
  item('attic-daybed','bed',atticX(-17.55),-.4,2.75,3.05),
  ...READING_CHAIRS.map(c=>item(c.id,'chair',c.x,c.z,1.3,1.25,{turn:c.turn})),
  item('attic-tea','table',atticX(-15.93),2.46,1.04,.91),
  item('attic-settee','sofa',atticX(-18.16),2.52,1.98,1.06,{seats:3,turn:Math.PI/2,tone:'#808253'}),
  item('attic-cushion','cushion',atticX(-15.36),1.06,.86,.86),
  item('attic-writing','table',atticX(-12.04),.8,.62,3.2),
  item('attic-shelves','shelf',atticX(-15.9),-5.73,3.52,.74),
  item('attic-case','shelf',atticX(-12.88),-5.35,1.96,.9),
  item('attic-telescope','telescope',atticX(-17.25),4.2,1,1.25),item('attic-screen','screen',-11.75,-.4,.22,3.3),
 ],[.04,.04,.14,.06])
 if(id==='roofrest')return furniture(room.space,room.space[0]<-12?[
  item('roof-bench','sofa',-14.6,-7.4,4.8,.9,{seats:2,turn:Math.PI}),
  item('roof-portal','screen',-17.14,-8.78,.27,1.7)
 ]:[
  item('roof-scope','telescope',-10.45,-6.85,.9,1.1),
  item('roof-tea','table',-10.55,-3.25,.81,.81),
  item('roof-spring','fountain',-10.54,-1.03,1.12,1.12),
  ...[-4.13,-2.38].map((z,i)=>item('roof-tea-'+i,'chair',-10.55,z,.7,.7,{turn:i*Math.PI}))
 ])
 if(id==='terrace'&&room.kind==='deck')return furniture(ATTIC_TERRACE_BOUNDS,[
  item('field-scope','telescope',atticX(-10.33),7.67,.93,1.09),
  item('star-dial','table',atticX(-12.78),12.61,.7,.7),
  ...TERRACE_MODEL_SOLIDS.map(f=>rectItem(f.id,f.id.includes('sofa')?'sofa':f.id.includes('pouf')?'cushion':f.id.includes('console')?'shelf':'table',[atticX(f.rect[0]),atticX(f.rect[1]),f.rect[2],f.rect[3]],{seats:2}))],[0,0,0,0])
 if(id==='basement')return furniture([BASEMENT_BOUNDS[0],BASEMENT_PORTAL.x,BASEMENT_BOUNDS[2],BASEMENT_BOUNDS[3]],[
  item('forest-rug','rug',13,2.3,7.4,5.5),item('basement-sofa','sofa',13,4.4,6,1.5,{seats:4,turn:Math.PI}),
  item('basement-table','table',13,2.5,3.3,1.2),item('basement-fireplace','fireplace',7.9,2.1,.9,3.7),
  ...SPA_FIXTURES.filter(f=>['spa-books','spa-fridge','spa-linen','spa-lockers','spa-vanity','spa-powder-stool','spa-lounge-armchair'].includes(f.id)).map(f=>rectItem(f.id,['spa-lounge-armchair','spa-powder-stool'].includes(f.id)?'chair':f.id==='spa-vanity'?'counter':'shelf',f.rect)),
  rectItem('spring-tea','counter',SPRING_TEA.rect),
 ],[.04,.05,.05,.05])
 if(id==='bathroom'&&room.kind==='room')return furniture(room.space,[
  item('spa-onsen','pond',SPA_ONSEN.x,SPA_ONSEN.z,SPA_ONSEN.rx*2,SPA_ONSEN.rz*2),
 ],[.04,.05,.1,.05])
 if(name==='온천 수영장')return furniture(room.space,[rectItem(SPRING_DRY_BENCH.id,'sofa',SPRING_DRY_BENCH.rect,{seats:2,turn:-Math.PI/2}),...SPA_FIXTURES.filter(f=>f.id.startsWith('spa-pool-')).map(f=>rectItem(f.id,f.id.includes('lounger')?'bed':f.id.endsWith('linen')?'shelf':'table',f.rect))],[0,0,0,0])
 if(name==='숲 노천탕')return furniture(room.space,GARDEN_BATHS.map(b=>item(b.seat.id,'pond',b.x,b.z,2*b.rx,2*b.rz,{tint:b.tint,outline:b.outline})),[0,0,0,0])
 if(name==='온천 숲 데크')return furniture(room.space,[...SPA_FIXTURES.filter(f=>f.id.startsWith('spa-deck-')||f.id==='spa-pavilion'||f.id==='spa-garden-bench').map(f=>rectItem(f.id,f.id.includes('lounger')?'bed':f.id.includes('table')?'table':f.id.endsWith('linen')?'shelf':'chair',f.rect)),item('spa-parasol','plant',26,24,1.7,1.7)],[0,0,0,0])
 if(id==='spa-clay')return furniture(room.space,[item('spa-clay-mat','cushion',1.78,17.9,1.7,2.7)],[.02,.02,.02,.02])
 if(id?.startsWith('spa-')&&SPA_ROOMS.some(r=>'spa-'+r.id===id))return furniture(room.space,SPA_FIXTURES.filter(f=>f.id.startsWith(id==='spa-dry'?'spa-dry':'spa-steam')).map(f=>rectItem(f.id,f.id.includes('stove')?'oven':'sofa',f.rect)),[.02,.02,.02,.02])
 if(id==='raincorridor')return furniture([20,26.5,-18.25,-14.4],[rectItem(RAIN_BENCH.id,'sofa',RAIN_BENCH.rect,{seats:3}),rectItem('rain-tea','table',RAIN_TABLE.rect)],[.1,.08,.63,.06])
 return null
}

function furnitureProjection(room,source){
 const target=room.id==='greenhouse'?[-8.4,8.4,-30,-6.3]:room.space
 const [l,r,t,b]=target,[wl,wr,wt,wb]=source.bounds,[il,ir,it,ib]=source.inset,w=r-l,h=b-t
 const sx=w*(1-il-ir)/(wr-wl),sy=h*(1-it-ib)/(wb-wt)
 return {x:l+w*il,y:t+h*it,sx,sy,wl,wt}
}
export function furnitureTransform(room,source){
 const {x,y,sx,sy,wl,wt}=furnitureProjection(room,source)
 return `translate(${x} ${y}) scale(${sx} ${sy}) translate(${-wl} ${-wt})`
}
export function furniturePoint(room,source,worldX,worldZ){
 const {x,y,sx,sy,wl,wt}=furnitureProjection(room,source)
 return [x+(worldX-wl)*sx,y+(worldZ-wt)*sy]
}
