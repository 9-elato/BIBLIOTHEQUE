import {CHARACTER_PROFILES} from './avatarCharacters.js'

export const JOURNEY_STAGES=['boot','title','characters','settings','entering','playing']
export const BOOT_TASKS=[
 {id:'engine',label:'게임 엔진과 조작 준비'},
 {id:'manor',label:'저택 외관 모델 준비'},
 {id:'character',label:'캐릭터 모델·애니메이션 준비'},
 {id:'presentation',label:'배경 이미지·화면·소리 설정 준비'},
 {id:'records',label:'서가 · 독서 기록 · 문학 분석과 관계도 · 개인 아카이브 확인'},
]
export function bootProgress(done){return Math.round(BOOT_TASKS.filter(task=>done.includes(task.id)).length/BOOT_TASKS.length*100)}
export function storedJourney(storage){const id=storage.getItem('mll-character');return CHARACTER_PROFILES.some(p=>p.id===id)?id:null}
export function chooseJourney(storage,id){
 if(!CHARACTER_PROFILES.some(p=>p.id===id))throw Error('등록되지 않은 캐릭터입니다.')
 // A new journey changes the avatar only; collections and private notes survive.
 storage.setItem('mll-character',id)
 return id
}
