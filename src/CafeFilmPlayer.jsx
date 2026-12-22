import React,{useEffect,useRef,useState} from 'react'
import {loadYoutubePlayer} from './youtubePlayer.js'
import {youtubeVideoId} from './cinemaLink.js'
import {posterSource} from './cafePoster.js'
// A real YouTube player reports embedding errors; iframe onLoad alone cannot.
export default function CafeFilmPlayer({config,fixed=false,autoStart=false,idleWhenPaused=false,fallbackLabel="영화 스크린 대체 장면"}){
 const playerRef=useRef(),host=useRef(),owner=useRef(Symbol('cafe-film')),[state,setState]=useState('poster'),[attempt,setAttempt]=useState(autoStart?1:0),video=youtubeVideoId(config.filmUrl)
 const fallback=posterSource(config.screenImage)||posterSource(config.filmPoster)
 useEffect(()=>{
  if(!attempt||!video)return
  let live=true,failed=false,player,timer
  const pauseOther=e=>{if(e.detail!==owner.current)player?.pauseVideo?.()}
  window.addEventListener('library-cafe-film-active',pauseOther)
  const fail=()=>{if(live&&!failed){failed=true;clearTimeout(timer);setState('fallback');player?.destroy();player=null}}
  setState('loading')
  loadYoutubePlayer().then(YT=>{
   if(!live||failed||!host.current)return
   const slot=document.createElement('div');host.current.replaceChildren(slot)
   timer=setTimeout(fail,15000)
   player=playerRef.current=new YT.Player(slot,{width:960,height:540,host:'https://www.youtube-nocookie.com',videoId:video,
    playerVars:{playsinline:1,rel:0,origin:window.location.origin},events:{
     onReady:e=>{if(live&&!failed){clearTimeout(timer);timer=setTimeout(fail,20000);setState('ready');e.target.playVideo()}},
     onError:fail,onAutoplayBlocked:()=>{if(live&&!failed){clearTimeout(timer);setState('ready')}},
     onStateChange:e=>{if(live&&!failed&&[0,1,2].includes(e.data)){clearTimeout(timer);if(e.data===0)window.dispatchEvent(new Event('library-film-ended'));if(idleWhenPaused&&e.data!==1)setState(e.data===2?'paused':'ended');if(e.data===1){setState('playing');window.dispatchEvent(new CustomEvent('library-cafe-film-active',{detail:owner.current}))}}}
    }})
  }).catch(fail)
  return()=>{live=false;clearTimeout(timer);window.removeEventListener('library-cafe-film-active',pauseOther);player?.destroy();host.current?.replaceChildren()}
 },[attempt,video,idleWhenPaused])
 const picture=!['ready','playing'].includes(state)
 return <div className="cafe-film-player" onPointerDown={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()} onKeyDown={e=>e.stopPropagation()} style={{position:'relative',width:fixed?960:'100%',height:fixed?540:undefined,minHeight:fixed?undefined:240,aspectRatio:'16/9',background:'#080a0b',overflow:'hidden'}}>
  <div ref={host} style={{width:'100%',height:'100%',visibility:picture?'hidden':'visible'}}/>
  {picture&&fallback&&<img src={fallback} alt={fallbackLabel} style={{position:'absolute',inset:0,width:'100%',height:'100%',maxHeight:'none',objectFit:'contain',margin:0}}/>}
  {picture&&<div style={{position:'absolute',bottom:18,left:18,right:18,display:'flex',flexWrap:'wrap',gap:12,alignItems:'center',justifyContent:'center'}}>
   {video&&<button onClick={()=>{if(state==='paused'){setState('ready');playerRef.current?.playVideo()}else setAttempt(n=>n+1)}} disabled={state==='loading'}>{state==='loading'?'영상을 준비하고 있어요':state==='fallback'?'영상 다시 재생':state==='paused'?'영상 이어 보기':'영화 영상 재생'}</button>}
   {state==='fallback'&&<span style={{background:'#171717dd',color:'#fff3db',padding:10}}>영상을 재생할 수 없어 첨부 장면을 보여드려요.</span>}
  </div>}
 </div>
}
