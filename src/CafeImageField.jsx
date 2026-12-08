import React from 'react'
import {importPoster,posterSource} from './cafePoster.js'
export default function CafeImageField({label='이미지',value='',onChange,onBusy,onError}){
 return <div className="cafe-image-field">
  {posterSource(value)&&<img src={posterSource(value)} alt={label+' 미리보기'}/>}
  <label>{label} 주소<input type="url" value={value.startsWith('data:')?'':value} placeholder={value.startsWith('data:')?'업로드한 이미지 사용 중':'https://…'} onChange={e=>onChange(e.target.value)}/></label>
  <label>{label} 업로드<input type="file" accept="image/jpeg,image/png,image/webp" onChange={async e=>{
   const file=e.target.files?.[0];e.target.value='';if(!file)return
   onBusy?.(true);onError?.('')
   try{onChange(await importPoster(file,{maxEdge:1000,quality:.82}))}catch(error){onError?.(error.message)}finally{onBusy?.(false)}
  }}/></label><button type="button" onClick={()=>onChange('')}>이미지 제거</button>
 </div>
}
