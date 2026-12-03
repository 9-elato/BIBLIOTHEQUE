export const CAFE_FILMS=[
 {title:'Call Me by Your Name',file:'call-me-by-your-name-2026.jpg'},
 {title:'Amélie',file:'amelie.jpg'},
 {title:'JOKER',file:'joker.jpg'},
 {title:'몽상가들 · The Dreamers',file:'the-dreamers.jpg'},
]
export const CAFE_FILM_URL='https://www.youtube.com/watch?v=W-9zdCx0Z6U'
export const cinemaAsset=file=>new URL(`${import.meta.env?.BASE_URL||'/'}posters/${file}`,globalThis.location?.href||'http://localhost/').href
export function cafeFilmPosters(config){
 const entries=[{title:config.filmTitle,url:config.filmPoster},...CAFE_FILMS.map(f=>({title:f.title,url:cinemaAsset(f.file)})),...(config.posterGallery||[]).map(url=>({title:'영화 포스터 컬렉션',url}))]
 return entries.filter((p,i)=>p.url&&entries.findIndex(e=>e.url===p.url)===i)
}
