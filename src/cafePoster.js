import {normalizeCoverUrl} from './coverUrl.js'
import {spineSource} from './bookMetadata.js'
import {CAFE_FILMS,CAFE_FILM_URL,cinemaAsset} from './cinemaMedia.js'
export function posterSource(value){return spineSource(value)||normalizeCoverUrl(value)}
export async function importPoster(file,{maxEdge=1200,quality=.86}={}){
 if(!file||file.size>10*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('10MB 이하 JPG, PNG, WebP 이미지를 선택하세요.')
 const url=URL.createObjectURL(file)
 try{const image=new Image();image.src=url;await image.decode();const scale=Math.min(1,maxEdge/Math.max(image.width,image.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',quality)}finally{URL.revokeObjectURL(url)}
}

export function withCafePoster(config){
 if(config.cinemaMediaVersion===1)return config
 const standard=!config.filmTitle||config.filmTitle==='다음 상영작 준비 중'||/call me by your name/i.test(config.filmTitle)
 const suppliedPoster=config.filmPoster&&!/\/posters\/call-me-by-your-name(?:-2026)?\.(webp|jpg)$/.test(config.filmPoster)
 return {...config,cinemaMediaVersion:1,
  filmTitle:standard?'Call Me by Your Name':config.filmTitle,
  filmPoster:standard&&!suppliedPoster?cinemaAsset(CAFE_FILMS[0].file):config.filmPoster,
  filmUrl:config.filmUrl||(standard?CAFE_FILM_URL:''),
  screenImage:config.screenImage||cinemaAsset('cinema-fallback-2026.jpg'),
  posterGallery:[...new Set([...CAFE_FILMS.slice(1).map(f=>cinemaAsset(f.file)),...(config.posterGallery||[])])]
 }
}
