import {interfaceSnapshot} from './interfacePreferences.js'
import {useEffect,useRef} from 'react'
import {createAudioActivity} from './audioActivity.js'

import {useFilm} from './filmAlley/useFilm.js'
import {filmZone,streetZone} from './filmAlley/places.js'
import {playPlace,soundtrack} from './filmAlley/score.js'
import {factoryZoneAt} from './candyFactoryLayout.js'
import {ALLEY_INTERIORS} from './villageLayout.js'
import {localShopPoint} from './alleyInteriorLayout.js'
import useCandyProgress from './useCandyProgress.js'

const factory=ALLEY_INTERIORS.find(s=>s.kind==='candy')
// Original mallet and flute round. One mixer, with independent tails for each room.
const carillon=[76,83,80,78,71,73,76,68,69,76,81,85,80,76,73,71]
export function playFactory(area,beat,open,notes,fx){
 const quiet=area==='secret',n=carillon[beat%carillon.length],f=440*2**((n-69)/12)
 if(notes&&(open||beat%2===0)){
  const tone=notes.tone,a=quiet?.011:.032
  tone(f,1.48,a);tone(f*2.01,.57,a*.26)
  if(beat%4===0)tone(f/4,2.36,a*.52,'triangle')
  if(beat%4===3&&!quiet)tone(f*1.5,1.02,.018,'sine',.127)
 }
 if(!fx)return
 const {tone,rustle}=fx
 switch(area){
 case 'hall':case 'gallery':
  if(beat%4===2){tone(1198,.47,.036);tone(1687,.29,.018,'sine',.1)}
  break
 case 'river':
  rustle(135,1.72,.14);rustle(598,.83,.052)
  tone(86+61*Math.random(),.36,.037,'sine',.073)
  break
 case 'workshop':case 'production':
  rustle(area==='workshop'?780:229,.69,.048)
  if(open||beat%4===0){
   tone(168,.093,.034,'triangle');tone(92,.21,.043,'triangle',.18)
   if(beat%4===1)tone(487,.24,.018,'sine',.23)
  }
  break
 case 'packing':
  if(beat%3===0)rustle(2400,.37,.079)
  if(beat%3===1){rustle(4800,.18,.047);tone(579,.12,.018,'triangle',.14)}
  break
 case 'secret':
  if(beat%9===1){rustle(980,.9,.024);tone(234.5,3.8,.022)}
  break
 default:
  if(beat%5===3){tone(f*1.5,2.7,.017);tone(f*2,2.35,.012,'sine',.24)}
  if(beat%3===0)rustle(545,2.3,.023)
 }
}
export default function useCandyFactoryAudio(position,zone,time,weather){
 const [progress]=useCandyProgress(),data=useFilm()
 const current=useRef()
 current.current={progress,zone,time,weather,data}
 useEffect(()=>{
  let context,activity,master,timer,beat=0,last=null,noise
  const live=new Set(),mixes=new Map()
  function bus(id){
   if(mixes.has(id))return mixes.get(id)
   const output=context.createGain()
   output.gain.value=0
   output.connect(master)
   function part(){
    const volume=context.createGain()
    volume.gain.value=0
    volume.connect(output)
    const play=(source,end,level,length,delay,attack)=>{
     const gain=context.createGain(),t=context.currentTime+delay
     gain.gain.setValueAtTime(0,t)
     gain.gain.linearRampToValueAtTime(level,t+attack)
     gain.gain.exponentialRampToValueAtTime(.0001,t+length)
     end.connect(gain).connect(volume)
     live.add(source)
     source.onended=()=>{live.delete(source);source.disconnect();if(end!==source)end.disconnect();gain.disconnect()}
     source.start(t);source.stop(t+length+.03)
    }
    return {volume,tone(hz,duration,level,type='sine',delay=0){
     const osc=context.createOscillator()
     osc.type=type;osc.frequency.value=hz
     play(osc,osc,level,duration,delay,duration>3?.55:.022)
    },rustle(hz,duration,level){
     const source=context.createBufferSource(),filter=context.createBiquadFilter()
     source.buffer=noise;source.playbackRate.value=.9+Math.random()*.23
     filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.7
     source.connect(filter)
     play(source,filter,level,duration,0,duration>1?.33:.023)
    }}
   }
   const b={output,notes:part(),fx:part()}
   mixes.set(id,b)
   return b
  }
  function tick(){
   const {progress:p,zone,time,weather,data}=current.current
   const [x,z0]=localShopPoint(factory,position.current.x,position.current.z)
   const mix=soundtrack(zone,Math.abs(x)<factory.w/2&&Math.abs(z0)<factory.d/2,time,data,interfaceSnapshot(),p)
   const audible=mix&&!document.hidden&&(mix.music>0||mix.effects>0)
   activity.setVolume(audible?.36:0)
   if(!audible||context.state!=='running'){last=null;return}
   const {place}=mix,now=context.currentTime
   const area=place==='bonbon'?factoryZoneAt(x,z0):null
   const key=area?'bonbon:'+area:place
   const {notes,fx}=bus(key)
   if(key!==last){
    for(const [id,b] of mixes)b.output.gain.setTargetAtTime(id===key?1:0,now,.33)
    if(area&&!last?.startsWith('bonbon:')&&mix.effects>0){
     fx.tone(1175,1.52,.17,'sine',.16)
     fx.tone(1762,1.23,.096,'sine',.29)
    }
    last=key;beat=0
   }
   notes.volume.gain.setTargetAtTime(mix.music,now,.14)
   fx.volume.gain.setTargetAtTime(mix.effects,now,.14)
   if(area)playFactory(area,beat,mix.open,mix.music?notes:null,mix.effects?fx:null)
   else playPlace(place,beat,time,weather,mix.open,notes,fx)
   beat++
  }
  function cue(e){
   if(!last||!context||context.state!=='running')return
   const {tone,rustle}=bus(last).fx
   if(e.detail==='chime'){for(const k of [1,2.01,2.98])tone(247*k,4/k,.09/k)}
   else if(e.detail.startsWith('vane')){
    for(let i=0;i<9;i++)tone(64,.48,.14,'sine',i*1.12)
    tone(37,5,.23,'triangle',2.1);rustle(134,4.9,.18)
   }
   else if(e.detail==='ribbon')rustle(1700,.89,.11)
   else{tone(756,.44,.055);tone(1134,.65,.03,'sine',.12)}
  }
  const unlock=()=>{
   if(context||!(filmZone(current.current.zone)||streetZone(current.current.zone)))return
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio)return
   context=new Audio()
   master=context.createGain();master.gain.value=0;master.connect(context.destination)
   activity=createAudioActivity(context,master,{fade:.35,channel:'mixed'})
   noise=context.createBuffer(1,context.sampleRate*4,context.sampleRate)
   const samples=noise.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   tick()
   timer=setInterval(tick,420)
  }
  window.addEventListener('film-cue',cue)
  window.addEventListener('pointerdown',unlock)
  window.addEventListener('keydown',unlock)
  window.addEventListener('library-interact',unlock)
  return()=>{
   window.removeEventListener('film-cue',cue)
   window.removeEventListener('pointerdown',unlock)
   window.removeEventListener('keydown',unlock)
   window.removeEventListener('library-interact',unlock)
   clearInterval(timer);activity?.dispose()
   for(const source of live){try{source.stop()}catch{}}
   live.clear();context?.close().catch(()=>{})
  }
 },[])
}
