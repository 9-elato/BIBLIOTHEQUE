import React,{useState} from 'react'
import {posterSource} from './cafePoster'
import {cafeFilmPosters} from './cinemaMedia.js'
export default function CafePosterGallery({config}){
 const posters=cafeFilmPosters(config).map(p=>({...p,url:posterSource(p.url)})).filter(p=>p.url), [selected,setSelected]=useState(null)
 return <section><h3>영화 포스터 컬렉션</h3>{selected?<><button onClick={()=>setSelected(null)}>← 포스터 목록</button><h4>{selected.title}</h4><img src={selected.url} alt={selected.title+' 포스터'} style={{display:'block',width:'100%',maxHeight:'70dvh',objectFit:'contain'}}/></>:<div className="cafe-poster-grid">{posters.map(p=><button key={p.url} onClick={()=>setSelected(p)} aria-label={p.title+' 크게 보기'}><img src={p.url} loading="lazy" alt={p.title}/><span>{p.title}</span></button>)}</div>}{!posters.length&&<p>책방지기가 포스터를 준비하고 있습니다.</p>}</section>
}
