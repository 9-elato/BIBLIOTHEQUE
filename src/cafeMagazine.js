import {goodsAsset} from './goodsReferences.js'
import {posterSource} from './cafePoster.js'
export function cafeMagazinePages(config){
 const defaults=[
  {id:'wanted',title:'WANTED · 유령단 독서모임',note:'책을 좋아하는 유령단을 찾습니다. 함께 읽고 이야기를 나누어요.',image:new URL(goodsAsset('wanted'),globalThis.location?.href||'http://localhost/').href},
  {id:'book-event',title:config.eventTitle||'책 관련 행사',note:config.eventNote||'',image:config.eventPoster||''},
  {id:'next-film',title:'CINEMA BOO · '+(config.filmTitle||'다음 상영작'),note:'다음 영화와 상영 안내를 함께 살펴보세요.',image:config.filmPoster||''},
 ]
 const pages=Array.isArray(config.magazinePages)?config.magazinePages:defaults
 return pages.map(page=>{
  if(page.id==='book-event')return {...page,title:config.eventTitle||page.title,note:config.eventNote||'',image:config.eventPoster||''}
  if(page.id==='next-film')return {...page,title:'CINEMA BOO · '+(config.filmTitle||'다음 상영작'),image:config.filmPoster||''}
  return page
 })
}
export function saveCafeMagazine(config,pages){
 const ids=new Set()
 const cleaned=pages.map(p=>{
  const title=String(p.title||'').trim(),id=String(p.id||'')
  if(!title)throw new Error('각 페이지의 제목을 입력해주세요.')
  if(!id||ids.has(id))throw new Error('페이지 번호가 중복되었습니다. 파일철을 다시 열어주세요.')
  ids.add(id)
  if(p.image&&!posterSource(p.image))throw new Error('이미지 주소를 확인해주세요.')
  return {id,title,note:String(p.note||''),image:p.image||''}
 })
 const event=cleaned.find(p=>p.id==='book-event'),film=cleaned.find(p=>p.id==='next-film')
 return {...config,magazinePages:cleaned,...(event?{eventTitle:event.title,eventNote:event.note,eventPoster:event.image}:{}),...(film?{filmTitle:film.title.replace(/^CINEMA BOO\s*·\s*/,''),filmPoster:film.image}:{})}
}
