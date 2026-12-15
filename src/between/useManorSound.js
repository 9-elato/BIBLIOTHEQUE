import {useEffect,useRef,useSyncExternalStore} from 'react'
import {createAudioActivity} from '../audioActivity.js'
import {subscribeJournal,journal} from './journal.js'

export function useManorSound(zone,season,time,seated,otherMusic){
 const {tea,flower}=useSyncExternalStore(subscribeJournal,journal,journal)
 const bells=useRef(0)
 const teaRoom=zone==='향과 차의 방',lounge=zone==='벽난로 라운지'&&seated
 const clock=zone==='중앙 홀'&&['noon','evening'].includes(time)
 const active=clock||teaRoom||lounge||zone==='저택 정원'||zone==='현관'
 useEffect(()=>{
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio||!active)return
  let ctx,fx,song,sounds,music,beat=0
  function start(){
   if(ctx)return
   ctx=new Audio();fx=ctx.createGain();song=ctx.createGain()
   fx.gain.value=song.gain.value=0;fx.connect(ctx.destination);song.connect(ctx.destination)
   sounds=createAudioActivity(ctx,fx,{fade:.06})
   music=createAudioActivity(ctx,song,{fade:.21,channel:'music'})
   volume()
  }
  function volume(){
   sounds?.setVolume(document.hidden?0:.54)
   music?.setVolume(document.hidden||otherMusic?0:.48)
  }
  function tone(out,hz,delay,length,volume){
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
   o.frequency.value=hz;o.connect(g).connect(out)
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.026);g.gain.exponentialRampToValueAtTime(.0001,t+length)
   o.start(t);o.stop(t+length+.02)
  }
  function bell(){
   start()
   const key=[523,587,698,440,659][bells.current++%5]
   ;[key*1.5,key,key*2.01].forEach((f,i)=>tone(fx,f,i*.19,1.7,i===2?.029:.133))
  }
  function tick(){
   if(document.hidden||!ctx||ctx.state!=='running')return
   if(clock&&beat%60===0){tone(fx,196,0,2.67,.21);tone(fx,293.66,.72,2.4,.162)}
   if(lounge&&season!=='summer'){
    const b=ctx.createBuffer(1,Math.round(ctx.sampleRate*.33),ctx.sampleRate),data=b.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*Math.exp(-i/data.length*(beat%3?32:9))*.15
    const src=ctx.createBufferSource();src.buffer=b;src.connect(fx);src.start()
   }
   if(!otherMusic&&(teaRoom||lounge)){
    const notes=teaRoom?[[0,7,12,11,7,4],[4,9,12,16,11,7],[0,5,9,12,7,2],[7,14,16,9,12,4]][tea]:[0,7,11,14,12,7,9,4]
    const f=(teaRoom?294+flower*16:196)*2**(notes[beat%notes.length]/12)
    tone(song,f,0,1.84,.082);tone(song,f/2,.08,2.2,.043)
   }
   beat++
  }
  window.addEventListener('manor-chime',bell)
  document.addEventListener('visibilitychange',volume)
  if(teaRoom||lounge||clock){
   if(navigator.userActivation?.hasBeenActive)start()
   window.addEventListener('pointerdown',start);window.addEventListener('keydown',start)
  }
  const interval=teaRoom||lounge||clock?setInterval(tick,teaRoom?720+flower*57:1000):null
  return ()=>{
   clearInterval(interval);window.removeEventListener('manor-chime',bell)
   window.removeEventListener('keydown',start);window.removeEventListener('pointerdown',start)
   document.removeEventListener('visibilitychange',volume);sounds?.dispose();music?.dispose();ctx?.close().catch(()=>{})
  }
 },[active,clock,lounge,teaRoom,season,tea,flower,otherMusic])
}
