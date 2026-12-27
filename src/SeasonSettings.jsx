import React from 'react'
import {SEASON_CHOICES,WEATHER_CHOICES,seasonProfile} from './seasonPalette.js'

export default function SeasonSettings({season,weather,onSeason,onWeather}){
 const profile=seasonProfile(season)
 return <div className="season-settings">
  <h3 id="season-heading">계절</h3>
  <div className="choice-row season-choices" role="group" aria-labelledby="season-heading">{SEASON_CHOICES.map(([value,label])=><button key={value} className={season===value?'chosen':''} aria-pressed={season===value} onClick={()=>onSeason(value)}>{label}</button>)}</div>
  <p className="season-description">{profile.description}</p>
  <h3 id="weather-heading">날씨</h3>
  <div className="choice-row" role="group" aria-labelledby="weather-heading">{WEATHER_CHOICES.map(([value,label])=><button key={value} className={weather===value?'chosen':''} aria-pressed={weather===value} onClick={()=>onWeather(value)}>{label}</button>)}</div>
  <p className="season-description" role="status">{profile.name} · {WEATHER_CHOICES.find(([v])=>v===weather)?.[1]}{season==='winter'&&weather==='sunny'?' — 눈이 그친 뒤의 맑은 설경':''}{season==='summer'&&weather==='rain'?' — 비 오는 여름 정원':''}</p>
  <p className="season-help">계절과 날씨는 따로 선택할 수 있어요. 겨울에는 저택 앞 정원에서 E로 눈 놀이와 트리 꾸미기를 시작해 보세요. 라운지 소파와 정원 벤치에서는 이불을 덮고 귤을 먹을 수 있어요.</p>
 </div>
}
