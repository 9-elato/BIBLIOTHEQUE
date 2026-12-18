import {useEffect,useSyncExternalStore} from 'react'
import {createAudioActivity} from '../audioActivity.js'
import {artsSnapshot,subscribeArts} from './collection.js'
import {performanceSnapshot,subscribePerformance} from './performance.js'
import {inGarden} from '../conservatory/plan.js'
import {artsZone} from './plan.js'

// Short original phrases in scale degrees. The practice cue shares the
// motion clock, even if the renderer is running slowly.
const motifs={
 waltz:[0,4,7,12,11,7,5,9,12,16,14,9,2,5,9,14,12,7,-1,2,7,11,7,2],
 minuet:[7,12,11,9,7,4,5,7,9,2,4,5,0,4,7,9,7,5,4,2,-1,0,4,7],
 piano:[0,4,7,11,12,11,7,4,2,5,9,12,14,12,9,5],
 mist:[0,7,14,19,10,7,2,5],bar:[0,7,11,14,16,11,9,4,2,5,9,12,11,7,4,2],
 yoga:[0,7,9,12,9,7],stretch:[7,11,14,16,14,11],weights:[0,0,7,3,5,5,10,7],pilates:[0,4,7,9,11,9,7,4],climb:[0,3,5,7,10,12,15,17],
}
export function useArtsSound(zone,weather,otherMusic){
 const d=useSyncExternalStore(subscribeArts,artsSnapshot,artsSnapshot)
 const session=useSyncExternalStore(subscribePerformance,performanceSnapshot,performanceSnapshot)
 const song=inGarden(zone)&&d.musicBox?'minuet':zone==='데뷔탕트 살롱'?d.music:zone==='발레 연습실'?'piano':zone==='멀티 스포츠 스튜디오'?session?.kind||'yoga':
  zone==='북바'?'bar':['초현실주의 아틀리에','그림 속 정원'].includes(zone)?'mist':null
 const ambient=zone==='실내 온실'?'birds':zone==='온실 회랑'||zone==='유리 다리'?'wind':null
 const drink=zone==='북바'?d.choice?.drink:null
 const beat=session?.beat||({waltz:.5,minuet:.6,piano:.625,mist:1.28,bar:.79})[song]||.9
 const active=artsZone(zone)&&!d.muted&&(!!ambient||!otherMusic&&!!motifs[song])
 const start=session?.start
 useEffect(()=>{
  if(!active)return
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  let ctx,out,activity,timer
  function tone(hz,duration,volume,type='sine',end=hz){
   const osc=ctx.createOscillator(),env=ctx.createGain(),t=ctx.currentTime
   osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration)
   env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(volume,t+.023);env.gain.exponentialRampToValueAtTime(.0001,t+duration)
   osc.connect(env);env.connect(out);osc.start(t);osc.stop(t+duration+.04)
  }
  function air(duration,cut,volume){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),t=ctx.currentTime
   src.buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*duration),ctx.sampleRate)
   const data=src.buffer.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/data.length)
   filter.type='bandpass';filter.frequency.value=cut;filter.Q.value=.6
   gain.gain.value=volume;src.connect(filter);filter.connect(gain);gain.connect(out);src.start(t)
  }
  function begin(){
   if(ctx){activity.setVolume(.34);return}
   ctx=new Audio();out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination)
   activity=createAudioActivity(ctx,out,{channel:ambient?'effects':'music',fade:.16})
   activity.setVolume(.34)
   const origin=start??performance.now()
   let last=-1
   timer=setInterval(()=>{
    if(ctx.state!=='running'||document.hidden)return
    const i=Math.floor((performance.now()-origin)/(1000*beat))
    if(i===last||i<0)return
    last=i
    if(ambient==='birds'){
     if(i%9===0||i%9===1)tone(1460+i%5*110,.19,.04,'sine',2160)
     if(i%3===0)air(3.4,1170,.045)
    }else if(ambient==='wind'){
     if(i%4===0)air(4.2,weather==='rain'?1850:310,.068)
     if(weather==='rain')tone(430+Math.random()*500,.13,.02,'sine',220)
    }else{
     const line=motifs[song],key=song==='bar'?[164.81,220,246.94,293.66][drink]||196:song==='mist'?146.83:song==='weights'?110:220
     const hz=key*2**(line[i%line.length]/12)
     tone(hz,beat*2,.125,song==='mist'||drink===2?'sine':'triangle')
     tone(hz*2,beat*.77,.035)
     if(i%(['waltz','minuet'].includes(song)?3:4)===0)tone(hz/2,beat*2.8,.102)
     if(song==='bar'&&i%12===11)air(.42,2100,.049)
    }
   },32)
  }
  const visibility=()=>activity?.setVolume(document.hidden?0:.34)
  if(navigator.userActivation?.hasBeenActive)begin()
  window.addEventListener('pointerdown',begin);window.addEventListener('keydown',begin)
  document.addEventListener('visibilitychange',visibility)
  return()=>{clearInterval(timer);window.removeEventListener('pointerdown',begin);window.removeEventListener('keydown',begin);document.removeEventListener('visibilitychange',visibility);activity?.dispose();ctx?.close().catch(()=>{})}
 },[active,song,drink,beat,ambient,weather,start])
}
