import React,{useState} from 'react'
import {normalizeCoverUrl} from './coverUrl.js'

export function CoverImage({url,title='',className='',onStatus}){
 const src=normalizeCoverUrl(url),[failed,setFailed]=useState('')
 return src&&failed!==src?<img key={src} className={className} src={src} alt={title} referrerPolicy="no-referrer"
  onLoad={()=>onStatus?.('표지를 불러왔습니다.')}
  onError={()=>{setFailed(src);onStatus?.('이미지를 불러오지 못했습니다. 이미지 주소와 외부 접근 허용 여부를 확인해 주세요.')}}/>:<span className="cover-fallback">{title||'✦'}</span>
}
