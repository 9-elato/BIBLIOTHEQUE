export function resolvedSeason(value='none',date=new Date()){
 if(value==='auto')return ['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][date.getMonth()]
 return ({christmas:'winter',halloween:'autumn',books:'spring'})[value]||value
}
export function seasonalTint(season){return ({spring:'#bad48c',summer:'#83aa63',autumn:'#c48a42',winter:'#9daba0'})[season]||null}

export const SEASON_CHOICES=[['spring','봄'],['summer','여름 · 여름방학'],['autumn','가을 · 할로윈'],['winter','겨울 · 크리스마스']]
export const WEATHER_CHOICES=[['sunny','맑음'],['cloudy','흐림'],['rain','비'],['fog','안개'],['snow','눈']]
export const SEASON_PROFILES={
 spring:{grass:'#91b96b',leaf:'#b1cd7e',accent:'#edb5c6',flower:'#efc2d1',light:'#fff1d9',event:'none',name:'봄',description:'벚꽃과 새잎, 창가의 꽃병과 새싹'},
 summer:{grass:'#4f8b42',leaf:'#397146',accent:'#87a8d5',flower:'#9cace2',light:'#fff5df',event:'summer',name:'여름',description:'여름방학 · 수국과 짙은 녹음, 시원한 창가'},
 autumn:{grass:'#a89b5d',leaf:'#bd6543',accent:'#e1b851',flower:'#c48a4b',light:'#ffd19c',event:'halloween',name:'가을',description:'할로윈 · 단풍과 은행잎, 호박과 따뜻한 차'},
 winter:{grass:'#e3ebe7',leaf:'#537363',accent:'#b34f49',flower:'#c65b55',light:'#dfeeff',event:'christmas',name:'겨울',description:'크리스마스 · 쌓인 눈과 성에, 포근한 실내 조명'},
}
export const seasonProfile=value=>SEASON_PROFILES[resolvedSeason(value)]||SEASON_PROFILES.summer
export const seasonEvent=value=>!value||value==='none'?'none':value==='books'?'books':seasonProfile(value).event
export const hasSnowCover=(season,weather)=>resolvedSeason(season)==='winter'||weather==='snow'
export const groundColor=(season,weather)=>hasSnowCover(season,weather)?'#e3ebe7':seasonProfile(season).grass
// Stable tree zones: red maples in the west, golden ginkgo in the east.
export const autumnTreeColor=x=>x<0?'#c85f43':'#e4bf50'
export const evergreenAt=(x,z)=>Math.abs(Math.round(x*3+z*7))%5===0

export const ENVIRONMENT_KEY='mll-environment-v2'
export function readEnvironment(storage,date=new Date()){
 let saved={};try{saved=JSON.parse(storage?.getItem(ENVIRONMENT_KEY)||'{}')||{}}catch{}
 const selected=resolvedSeason(saved.season||'auto',date)
 return {season:SEASON_PROFILES[selected]?selected:resolvedSeason('auto',date),weather:WEATHER_CHOICES.some(([v])=>v===saved.weather)?saved.weather:'sunny',time:['morning','noon','evening','night'].includes(saved.time)?saved.time:'noon'}
}
