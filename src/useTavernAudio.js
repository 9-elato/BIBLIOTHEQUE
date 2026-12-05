import {useEffect,useRef} from 'react'
import {createAudioActivity} from './audioActivity.js'
import {subscribeTavern,tavernSnapshot} from './tavernState.js'

// Quiet synthesized crockery and wood crackle; no autoplay before a gesture.
export default function useTavernAudio(){
 const sound=useRef(tavernSnapshot().sound!==false)
 useEffect(()=>subscribeTavern(()=>{sound.current=tavernSnapshot().sound!==false}),[])
 useEffect(()=>{
  let context,master,activity,timer,beat=0;const live=new Set()
  const unlock=()=>{if(context)return;const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return
   context=new Audio();master=context.createGain();master.gain.value=0;master.connect(context.destination);activity=createAudioActivity(context,master,{fade:.4})
   const noise=context.createBuffer(1,context.sampleRate,context.sampleRate),data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.4
   const play=(source,duration,volume,hz)=>{const gain=context.createGain(),filter=context.createBiquadFilter(),at=context.currentTime;filter.type='lowpass';filter.frequency.value=hz;gain.gain.setValueAtTime(volume,at);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);source.connect(filter).connect(gain).connect(master);live.add(source);source.onended=()=>{live.delete(source);source.disconnect();filter.disconnect();gain.disconnect()};source.start();source.stop(at+duration)}
   timer=setInterval(()=>{const audible=sound.current&&!document.hidden;activity.setVolume(audible?.22:0);if(!audible||context.state!=='running')return
    const source=context.createBufferSource();source.buffer=noise;play(source,.12+(beat%3)*.08,.025,900+beat%4*180)
    if(beat%13===5){for(const hz of [1580,2470]){const tone=context.createOscillator();tone.frequency.value=hz;play(tone,.5,.012,3500)}}beat++
   },730)
  }
  window.addEventListener('pointerdown',unlock);window.addEventListener('keydown',unlock)
  return()=>{window.removeEventListener('pointerdown',unlock);window.removeEventListener('keydown',unlock);clearInterval(timer);activity?.dispose();for(const source of live){try{source.stop()}catch{}}live.clear();context?.close().catch(()=>{})}
 },[])
}
