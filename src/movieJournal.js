import {recordStorage,notifyRecords} from './recordStorage.js'
import {movieDetails,filmDetailError} from './movieDetails.js'
export const MOVIE_JOURNAL_KEY='mll-movie-journal-v1'
export function readMovieJournal(){const value=JSON.parse(recordStorage.getItem(MOVIE_JOURNAL_KEY)||'{}');if(!value||typeof value!=='object'||Array.isArray(value))throw Error('영화 기록 형식을 확인해 주세요. 원본은 보존됩니다.');return value}
export function movieRows(records){return Object.values(records).filter(r=>r&&!r.deleted&&typeof r.title==='string').sort((a,b)=>(b.date||'').localeCompare(a.date||''))}
export function saveMovie(input){
 if(!input.title?.trim())throw Error('영화 제목을 입력하세요.')
 if(!Number.isFinite(Number(input.rating))||Number(input.rating)<0||Number(input.rating)>5||Number(input.rating)*2%1)throw Error('별점은 0~5점 사이에서 0.5점 단위로 입력하세요.')
 const error=filmDetailError(input)
 if(error)throw Error(error)
 const records=readMovieJournal(),id=input.id||crypto.randomUUID()
 records[id]={...movieDetails({...records[id],...input}),id,title:input.title.trim(),director:input.director||'',date:input.status==='보고 싶음'?'':input.date||'',rating:Number(input.rating),status:input.status==='보고 싶음'?'보고 싶음':'관람',notes:input.notes||'',updatedAt:new Date().toISOString()}
 recordStorage.setItem(MOVIE_JOURNAL_KEY,JSON.stringify(records));notifyRecords();return records[id]
}
export function deleteMovie(id){const records=readMovieJournal();records[id]={id,deleted:true,updatedAt:new Date().toISOString()};recordStorage.setItem(MOVIE_JOURNAL_KEY,JSON.stringify(records));notifyRecords()}
