import React,{useState} from 'react'
import {fullDate,isYear} from './completionDate.js'
import {localDateKey} from './activityRecords.js'

export default function CompletionDate({value='',start,label='완독일',onChange,warning}){
 const [emptyMode,setMode]=useState('unknown')
 const mode=value?(fullDate(value)?'date':'year'):emptyMode
 return <div className="completion-date">
  <label>{label}<select aria-label={label+' 입력 방식'} value={mode} onChange={e=>{
   const next=e.target.value
   setMode(next)
   onChange(next==='year'?value.slice(0,4):'')
  }}>
   <option value="unknown">미정</option>
   <option value="year">연도만</option>
   <option value="date">날짜 입력</option>
  </select></label>
  {mode==='year'&&<input type="text" inputMode="numeric" placeholder="예) 2018" maxLength={4}
   aria-label={label==='완독일'?'완독 연도':label+' 연도'} value={value} aria-invalid={!!value&&!isYear(value)||!!warning}
   aria-describedby={warning} onChange={e=>{setMode('year');onChange(e.target.value.replace(/\D/g,''))}}/>}
  {mode==='date'&&<input type="date" aria-label={label} min={start||undefined} value={value}
   aria-invalid={!!warning} aria-describedby={warning} onChange={e=>{setMode('date');onChange(e.target.value)}}/>}
  {!value&&mode!=='year'&&<button type="button" onClick={()=>{setMode('date');onChange(localDateKey())}}>오늘</button>}
 </div>
}
