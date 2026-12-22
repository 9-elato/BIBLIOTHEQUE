import {EXHIBITION_ROOMS,exhibitionFramePlacement,hangingWalls} from './cafeUpperLayout.js'
import {posterSource} from './cafePoster.js'
import {validateCatalog} from './cafeCatalog.js'
export const EXHIBITION_REFERENCE='https://www.eyesmag.com/posts/48498/rala-choi-exhibition'
export const exhibitAsset=file=>new URL(`${import.meta.env?.BASE_URL||'/'}exhibitions/rala-salon/${file}`,globalThis.location?.href||'http://localhost/').href
export const EXHIBITION_MATERIALS={plaster:'무광 회벽',linen:'리넨 벽지',damask:'살롱 무늬 벽지',wood:'원목',stone:'석재',terrazzo:'테라조'}
export const FRAME_STYLES={brass:'황동',walnut:'호두나무',black:'검정',white:'흰색',none:'프레임 없음'}
const surface=(color,material)=>({color,material,texture:''})
export function defaultExhibition(){
 const palette=[['#405448','#e9dfca','#91765b','damask'],['#8e4c41','#e4cfb2','#80614c','linen'],['#284d62','#d9e0dc','#9c9a90','plaster'],['#d5bea0','#eee3ce','#997351','linen']]
 return {version:1,title:'랄라 살롱',artist:'최랄라',intro:'필름의 색과 인물의 뒷모습, 자연의 풍경을 따라 네 개의 살롱을 거닙니다.',startDate:'2026-12-08',durationMonths:6,poster:exhibitAsset('poster.svg'),source:EXHIBITION_REFERENCE,
  rooms:EXHIBITION_ROOMS.map((r,i)=>({id:r.id,name:r.name,ceiling:surface(palette[i][1],'plaster'),wall:surface(palette[i][0],palette[i][3]),floor:surface(palette[i][2],i===2?'stone':'wood'),frames:[0,1].map(j=>({id:`rala-${i*2+j+1}`,title:`랄라 살롱 · 전시 이미지 ${i*2+j+1}`,credit:'최랄라 · 전시 자료: eyesmag (2017)',image:exhibitAsset(`reference-${i*2+j+1}.webp`),wall:r.walls[j].id,offset:.5,y:2.9,width:j?2.4:2.8,height:2.1,frame:i===2?'black':'brass',mat:'#f3ead9'}))})),
  goods:[{id:'salon-poster',name:'랄라 살롱 전시 안내 포스터',description:'BOOk 기획 전시를 위한 타이포그래피 포스터.',image:exhibitAsset('poster.svg'),category:'책갈피·문구'},{id:'salon-note',name:'살롱 감상 노트',description:'전시를 보며 떠오른 문장과 색을 남기는 작은 노트.',image:'',artName:'노트',category:'책갈피·문구'}]}
}
export function cafeExhibition(config={}){
 const base=defaultExhibition(),saved=config.exhibition
 if(!saved)return base
 return {...base,...saved,rooms:base.rooms.map(room=>{const value=saved.rooms?.find(r=>r.id===room.id);return value?{...room,...value,ceiling:{...room.ceiling,...value.ceiling},wall:{...room.wall,...value.wall},floor:{...room.floor,...value.floor},frames:Array.isArray(value.frames)?value.frames:room.frames}:room}),goods:Array.isArray(saved.goods)?saved.goods:base.goods}
}
export function exhibitionEndDate(startDate,months){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(startDate||''))return ''
 const [y,m,d]=startDate.split('-').map(Number),date=new Date(Date.UTC(y,m-1,d))
 if(date.toISOString().slice(0,10)!==startDate)return ''
 const end=new Date(Date.UTC(y,m-1+Number(months),1)),last=new Date(Date.UTC(end.getUTCFullYear(),end.getUTCMonth()+1,0)).getUTCDate()
 end.setUTCDate(Math.min(d,last));return end.toISOString().slice(0,10)
}
export function saveExhibition(config,draft){
 if(!draft.title?.trim()||!draft.artist?.trim())throw new Error('전시명과 작가를 입력해주세요.')
 if(!Number.isInteger(Number(draft.durationMonths))||draft.durationMonths<6||draft.durationMonths>12||!exhibitionEndDate(draft.startDate,draft.durationMonths))throw new Error('시작일과 6~12개월의 전시 기간을 선택해주세요.')
 const checkImage=value=>{if(value&&!posterSource(value))throw new Error('이미지 또는 질감 이미지 주소를 확인해주세요.')}
 checkImage(draft.poster)
 const ids=new Set()
 const rooms=EXHIBITION_ROOMS.map(layout=>{
  const room=draft.rooms.find(r=>r.id===layout.id)
  if(!room?.name?.trim())throw new Error('각 방의 이름을 입력해주세요.')
  for(const key of ['ceiling','wall','floor']){
   const s=room[key];if(!/^#[\da-f]{6}$/i.test(s?.color)||!EXHIBITION_MATERIALS[s?.material])throw new Error('마감 색상과 재질을 확인해주세요.')
   checkImage(s.texture)
  }
  const frames=room.frames.map(frame=>{
   if(!frame.id||ids.has(frame.id)||!frame.title?.trim())throw new Error('작품 이름과 고유 번호를 확인해주세요.')
   ids.add(frame.id);checkImage(frame.image)
   if(!hangingWalls(room).some(w=>w.id===frame.wall)||!FRAME_STYLES[frame.frame]||!/^#[\da-f]{6}$/i.test(frame.mat))throw new Error('액자의 벽면과 프레임, 매트 색상을 확인해주세요.')
   for(const key of ['offset','y','width','height'])if(!Number.isFinite(Number(frame[key])))throw new Error('액자 위치와 크기는 숫자로 입력해주세요.')
   const fit=exhibitionFramePlacement(room.id,frame,room)
   return {...frame,offset:Math.max(0,Math.min(1,Number(frame.offset))),y:fit.position[1],width:fit.width,height:fit.height}
  })
  return {...room,frames}
 })
 return {...config,exhibition:{...draft,title:draft.title.trim(),artist:draft.artist.trim(),durationMonths:Number(draft.durationMonths),rooms,goods:validateCatalog(draft.goods,'goods')}}
}
