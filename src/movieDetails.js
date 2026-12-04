import {posterSource} from './cafePoster.js'
export const MOVIE_FORMATS=[['free','자유 감상'],['short','한 줄 감상'],['scene','장면과 대사'],['questions','영화가 남긴 질문']]
export const MOVIE_DETAIL_FIELDS=['summary','scene','quote','question','revisit','mood','tags']
export function movieRatingLabel(value){
 const n=Number(value)
 if(!Number.isFinite(n)||n<=0||n>5)return '미평가'
 return `${'★'.repeat(Math.floor(n))}${n%1?'☆':''} (${n}점)`
}
export function movieDetails(input={}){
 return {format:MOVIE_FORMATS.some(([v])=>v===input.format)?input.format:'free',poster:posterSource(input.poster||''),...Object.fromEntries(MOVIE_DETAIL_FIELDS.map(k=>[k,typeof input[k]==='string'?input[k]:'']))}
}
