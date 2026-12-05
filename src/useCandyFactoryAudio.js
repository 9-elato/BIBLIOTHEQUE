import {interfaceSnapshot} from './interfacePreferences.js'
import {useEffect,useRef} from 'react'
import {createAudioActivity} from './audioActivity.js'

// An original 24-beat waltz: bell partials, a soft bowed drone and woodwind reply.
export const FACTORY_MELODY=[72,76,79,83,81,76,74,79,77,76,72,67,69,72,76,79,77,74,71,74,79,76,74,72]
export default function useCandyFactoryAudio(progress,zone){
 const current=useRef({progress,zone});current.current={progress,zone}
 useEffect(()=>{
  let context,activity,master,timer,beat=0,noise,channelVolume=1;const live=new Set()
  const unlock=()=>{
   if(context)return;const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return
   context=new Audio();master=context.createGain();master.gain.value=0;master.connect(context.destination);activity=createAudioActivity(context,master,{fade:.25,channel:'mixed'})
   const buffer=context.createBuffer(1,context.sampleRate,context.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   noise=buffer
   const tone=(hz,duration,volume,type='sine',delay=0)=>{const osc=context.createOscillator(),gain=context.createGain(),at=context.currentTime+delay;osc.type=type;osc.frequency.value=hz;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume*channelVolume,at+.025);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);osc.connect(gain).connect(master);live.add(osc);osc.onended=()=>{live.delete(osc);osc.disconnect();gain.disconnect()};osc.start(at);osc.stop(at+duration+.03)}
   const rustle=(hz,duration,volume)=>{const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain(),at=context.currentTime;source.buffer=noise;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.7;gain.gain.setValueAtTime(volume*channelVolume,at);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);source.connect(filter).connect(gain).connect(master);live.add(source);source.onended=()=>{live.delete(source);source.disconnect();filter.disconnect();gain.disconnect()};source.start();source.stop(at+duration)}
   timer=setInterval(()=>{
    const {progress:p,zone:z}=current.current,audible=!document.hidden&&(p.sound&&interfaceSnapshot().effectsVolume>0||p.music&&interfaceSnapshot().musicVolume>0);activity.setVolume(audible?.32:0);if(!audible||context.state!=='running')return
    channelVolume=interfaceSnapshot().musicVolume;
    if(p.music&&channelVolume>0){const note=FACTORY_MELODY[beat%24],hz=440*2**((note-69)/12),soft=z==='secret'?.55:1;tone(hz,1.2,.035*soft);tone(hz*2,1,.009*soft);if(beat%3===0){tone(hz/4,1.6,.019,'triangle');tone(hz/2,1.4,.009,'sawtooth')}if(beat%6===4)tone(hz/2,1.1,.02,'sine',.12)}
    channelVolume=interfaceSnapshot().effectsVolume;
    if(p.sound&&channelVolume>0){if(z==='production'){rustle(170,.7,.045);tone(160,.05,.024,'triangle');if(beat%4===0)rustle(1100,.4,.015)}else if(z==='packing'){if(beat%3===0)rustle(2400,.32,.026);tone(420,.06,.01,'triangle')}else if(beat%4===0){tone(1250+beat%3*200,.4,.012);rustle(250,.6,.012)}}beat++
   },420)
  }
  window.addEventListener('pointerdown',unlock);window.addEventListener('keydown',unlock)
  return()=>{window.removeEventListener('pointerdown',unlock);window.removeEventListener('keydown',unlock);clearInterval(timer);activity?.dispose();for(const source of live){try{source.stop()}catch{}}live.clear();context?.close().catch(()=>{})}
 },[])
}
