import React,{useEffect,useState} from 'react'
import {recordStorage} from './recordStorage.js'
import {characterProfile} from './avatarCharacters.js'

const key='mll-reading-reactions-v1'
const lines={
 ghost:'빗소리를 들으며 좋아하는 문장을 편지에 옮겨 볼래요.',
 noa:'첫 문장은 체스의 첫 수만큼 궁금해요.',
 fox:'커피를 내려 올게요. 첫 장부터 단서가 숨어 있을지도 몰라요.',
 saha:'주인공이 걸어간 길을 지도에 그려 보고 싶어요.',
 labrador:'전반전이 끝나기 전에 한 장 더 읽을 수 있겠어요.',
 jindo:'다음 라운드가 시작될 때까지 이 책과 함께할래요.',
 rabbit:'재즈를 틀어 둘까요? 첫 장이 영화처럼 펼쳐질 것 같아요.',
 oat:'과자 부스러기가 책갈피에 끼지 않도록 조심해야겠어요.'
}
function seen(){
 try{const v=JSON.parse(recordStorage.getItem(key));return Array.isArray(v)?v:[]}catch{return []}
}
export function ReactionPreference(){
 const [enabled,set]=useState(()=>!seen().includes('off'))
 return <label><input type="checkbox" checked={enabled} onChange={()=>{const list=seen().filter(id=>id!=='off')
  try{recordStorage.setItem(key,JSON.stringify(enabled?[...list,'off']:list));set(!enabled)}catch{alert('설정을 저장할 공간을 확인해 주세요.')}
 }}/> 처음 든 책에 캐릭터의 한마디 표시</label>
}
export function FirstReading({character,id}){
 const marker=character+'/'+id
 const [show,set]=useState(()=>{const list=seen();return !list.includes('off')&&!list.includes(marker)})
 useEffect(()=>{
  if(!show)return
  const list=seen()
  if(!list.includes(marker))try{recordStorage.setItem(key,JSON.stringify([...list,marker]))}catch{/* Allow reading even if the preference cannot be saved. */}
  const timer=setTimeout(()=>set(false),6400)
  return ()=>clearTimeout(timer)
 },[show,marker])
 return show&&lines[character]?<small role="status" className="book-reaction">{characterProfile(character).name} · {lines[character]}</small>:null
}
