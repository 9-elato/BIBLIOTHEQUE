import React,{useSyncExternalStore} from 'react'
import {subscribeTransport,transportSnapshot} from './transportState.js'
import {CHARACTER_PROFILES,characterProfile} from './avatarCharacters.js'
import './characterPicker.css'

export default function CharacterPicker({character,onChange}){
 const ride=useSyncExternalStore(subscribeTransport,transportSnapshot,transportSnapshot)
 const selected=characterProfile(character)
 return <section className="character-picker" aria-labelledby="character-picker-title">
  <h3 id="character-picker-title">함께할 캐릭터</h3>
  {ride.riding&&<p role="status">주차하거나 비행에서 착지한 뒤 캐릭터를 바꿀 수 있어요.</p>}
  <div className="character-grid" role="group" aria-label="캐릭터 선택">
   {CHARACTER_PROFILES.map(profile=><button type="button" disabled={ride.riding} key={profile.id} className={character===profile.id?'character-option chosen':'character-option'} aria-pressed={character===profile.id} aria-describedby={character===profile.id?'character-personality':undefined} onClick={()=>onChange(profile.id)}>
    <img src={import.meta.env.BASE_URL+'characters/'+profile.id+'.png'} alt="" width="70" height="80" loading="lazy"/>
    <span><strong>{profile.name}</strong><small>{profile.species}</small></span>
   </button>)}
  </div>
  <div className="character-profile" aria-live="polite" aria-atomic="true">
   <p className="character-profile-title"><strong>{selected.name}</strong><span>{selected.species}</span></p>
   <p id="character-personality">{selected.personality}</p>
   <dl><div><dt>좋아하는 것</dt><dd>{selected.tastes.join(' · ')}</dd></div><div><dt>특징</dt><dd>{selected.feature}</dd></div></dl>
  </div>
 </section>
}
