export const CAFE_FILMS=[
 {title:'Call Me by Your Name',file:'call-me-by-your-name-2026.jpg'},
 {title:'Amélie',file:'amelie.jpg'},
 {title:'JOKER',file:'joker.jpg'},
 {title:'몽상가들 · The Dreamers',file:'the-dreamers.jpg'},
]
export const CAFE_FILM_URL='https://www.youtube.com/watch?v=W-9zdCx0Z6U'
export const cinemaAsset=file=>new URL(`${import.meta.env?.BASE_URL||'/'}posters/${file}`,globalThis.location?.href||'http://localhost/').href
export function filmIdentity(title='',url=''){
 const name=title.normalize('NFKC').replace(/[\s\p{P}\p{M}]/gu,'').toLowerCase().replaceAll('é','e')
 if(/callmebyyourname|콜미바이유어네임/.test(name)||/\/call-me-by-your-name(?:-2026)?\.(?:jpg|webp)(?:[?#]|$)/i.test(url))return 'call-me-by-your-name'
 if(/amelie|아멜리/.test(name)||/\/amelie\.jpg(?:[?#]|$)/i.test(url))return 'amelie'
 if(name==='joker'||name==='조커'||/\/joker\.jpg(?:[?#]|$)/i.test(url))return 'joker'
 if(/thedreamers|몽상가들/.test(name)||/\/the-dreamers\.jpg(?:[?#]|$)/i.test(url))return 'the-dreamers'
 return url
}
export function cafeFilmPosters(config){
 const entries=[{title:config.filmTitle,url:config.filmPoster},...CAFE_FILMS.map(f=>({title:f.title,url:cinemaAsset(f.file)})),...(config.posterGallery||[]).map(url=>({title:'영화 포스터 컬렉션',url}))]
 const seen=new Set(),urls=new Set()
 return entries.filter(p=>{if(!p.url)return false;const key=filmIdentity(p.title,p.url);if(seen.has(key)||urls.has(p.url))return false;seen.add(key);urls.add(p.url);return true})
}
