import {useEffect,useRef} from 'react'
import {createAudioActivity} from './audioActivity.js'
import {spaSnapshot,spaAudioMix,spaFire} from './forestSpaState.js'
// Original procedural motifs and room ambience. Start only after user input.
export default function useForestSpaAudio(position,weather,season,time){
 const state=useRef();state.current={weather,season,time}
 useEffect(()=>{let ctx,master,activity,timer,beat=0;const voices=new Set(),bands=[]
 const start=()=>{if(ctx)return;const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return
 ctx=new Audio();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);activity=createAudioActivity(ctx,master,{fade:1})
 const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 for(const [key,hz,type] of [['clay',115,'lowpass'],['falls',940,'lowpass'],['pool',2450,'bandpass'],['water',620,'lowpass'],['steam',1800,'bandpass'],['wood',160,'lowpass'],['forest',1100,'bandpass'],['bamboo',3550,'bandpass'],['rain',3500,'lowpass'],['insects',5100,'bandpass']]){const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=noise;source.loop=true;filter.type=type;filter.frequency.value=hz;gain.gain.value=0;source.connect(filter).connect(gain).connect(master);source.start();bands.push({source,filter,gain,key})}
 const tone=(hz,duration,volume,type='sine',endHz=hz)=>{const o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime;o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(endHz,at+duration);o.type=type;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(volume,at+.03);g.gain.exponentialRampToValueAtTime(.0001,at+duration);o.connect(g).connect(master);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect()};o.start();o.stop(at+duration+.02)}
 timer=setInterval(()=>{const settings=spaSnapshot(),fire=spaFire(state.current.season,settings),mix=spaAudioMix(position.current,state.current.weather,state.current.season);activity.setVolume(document.hidden||!Object.values(mix).some(v=>v>0)?0:settings.volume);if(ctx.state!=='running'||document.hidden)return
 for(const b of bands){let v=mix[b.key]*(b.key==='pool'?.34:1);if(b.key==='bamboo')v*=.47+.25*Math.sin(beat*.55)+.23*Math.sin(beat*.33);if(b.key==='steam')v+=mix.pool*.24;if(b.key==='wood')v+=fire?mix.lounge*.5:0;if(b.key==='rain'&&settings.music==='rain')v=Math.max(v,mix.lounge);b.gain.gain.setTargetAtTime(v*(b.key==='insects'?.005:.018)*(.8+.2*Math.sin(beat*.4)),ctx.currentTime,.8)}
 if(['piano','jazz','chamber'].includes(settings.music)&&mix.lounge>.03){const notes=settings.music==='jazz'?[196,246.94,293.66,369.99,440,369.99,293.66,246.94]:[220,261.63,329.63,392,329.63,293.66,261.63,196];tone(notes[beat%8],settings.music==='chamber'?1.8:1.1,.018*mix.lounge,settings.music==='chamber'?'triangle':'sine');if(beat%4===0)tone(notes[beat%8]/2,2,.012*mix.lounge)}
 if(mix.bamboo>.3&&beat%13===2)tone(236+Math.sin(beat)*24,.21,.009*mix.bamboo,'sine',165)
 if(state.current.time!=='night'&&['spring','summer'].includes(state.current.season)&&beat%11<2)tone(1700+beat%3*210,.15,.008*Math.max(mix.forest,mix.water),'sine',2350)
 if(mix.steam>.2&&beat%7===1)tone(660,.18,.009*mix.steam,'sine',1070)
 if(mix.wood>.2&&beat%9===1)tone(185,.12,.009*mix.wood,'triangle',136)
 if(fire&&mix.lounge>.1&&beat%3===0)tone(95+(beat%4)*28,.09,.02*mix.lounge,'triangle');beat++
 },480)}
 window.addEventListener('pointerdown',start);window.addEventListener('keydown',start)
 return()=>{window.removeEventListener('pointerdown',start);window.removeEventListener('keydown',start);clearInterval(timer);activity?.dispose();for(const b of bands){try{b.source.stop()}catch{}b.source.disconnect();b.filter.disconnect();b.gain.disconnect()}for(const o of voices){try{o.stop()}catch{}}ctx?.close().catch(()=>{})}
 },[position])
}
