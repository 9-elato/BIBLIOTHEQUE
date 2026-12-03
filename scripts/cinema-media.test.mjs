import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {CAFE_FILMS,CAFE_FILM_URL,cafeFilmPosters} from '../src/cinemaMedia.js'
import {withCafePoster,posterSource} from '../src/cafePoster.js'
import {youtubeVideoId} from '../src/cinemaLink.js'
test('four attached posters and the screen still exist as local deployable assets',()=>{
 for(const file of [...CAFE_FILMS.map(f=>f.file),'cinema-fallback-2026.jpg']){
  const path=new URL('../public/posters/'+file,import.meta.url);assert.ok(existsSync(path));const bytes=readFileSync(path);assert.equal(bytes[0],255);assert.equal(bytes[1],216)
 }
 assert.equal(youtubeVideoId(CAFE_FILM_URL),'W-9zdCx0Z6U')
})
test('film defaults add the attached media without duplicating posters or overwriting later edits',()=>{
 const config=withCafePoster({filmTitle:'다음 상영작 준비 중',filmPoster:'',filmUrl:''})
 assert.equal(config.filmUrl,CAFE_FILM_URL);assert.ok(config.screenImage.endsWith('cinema-fallback-2026.jpg'))
 assert.equal(cafeFilmPosters(config).length,4)
 assert.deepEqual(cafeFilmPosters(config).map(p=>p.title),CAFE_FILMS.map(f=>f.title))
 assert.ok(cafeFilmPosters(config).every(p=>posterSource(p.url)))
 const edited={...config,filmUrl:'',filmTitle:'다음 영화는 책방지기가 선택'}
 assert.equal(withCafePoster(edited),edited)
})
test('YouTube API loader shares one script and recovers from a network error',async()=>{
 let script,appended=0
 const oldWindow=globalThis.window,oldDocument=globalThis.document
 globalThis.window={};globalThis.document={createElement:()=>({remove(){}}),head:{appendChild:s=>{script=s;appended++}}}
 try{
  const {loadYoutubePlayer}=await import('../src/youtubePlayer.js')
  const one=loadYoutubePlayer(),two=loadYoutubePlayer();assert.equal(one,two);assert.equal(appended,1)
  script.onerror();await assert.rejects(one,/unavailable/)
  const retry=loadYoutubePlayer();assert.equal(appended,2)
  window.YT={Player:class{}};window.onYouTubeIframeAPIReady();assert.equal(await retry,window.YT)
  assert.equal(await loadYoutubePlayer(),window.YT)
 }finally{globalThis.window=oldWindow;globalThis.document=oldDocument}
})
