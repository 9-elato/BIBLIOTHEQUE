import React,{useSyncExternalStore} from 'react'
import {DECORATIONS} from './winterPlay.js'
import './winterPlay.css'

export function WinterSnack({play,blanket,cover}){
 const s=useSyncExternalStore(play.subscribe,play.snapshot,play.snapshot)
 return <button disabled={s.kind==='orange'} onClick={()=>{if(!blanket)cover();play.request('orange')}}>
  {s.kind==='orange'?s.peeling?'귤 까는 중':'귤 먹는 중':blanket?'귤 까먹기':'이불 덮고 귤 까먹기'}
 </button>
}

export default function WinterControls({play,hidden}){
 const s=useSyncExternalStore(play.subscribe,play.snapshot,play.snapshot)
 if(!s.open||hidden)return null
 const send=k=>()=>play.request(k)
 const snow=s.kind==='roll',packed=s.kind==='ready',busy=!!s.kind&&!['ready','roll','decorate'].includes(s.kind)
 return <aside className="winter-play" aria-label="겨울 놀이" data-tree={s.tree&&!snow&&!packed||undefined}>
  <div><strong>{s.tree?'정원 트리':'눈 놀이'}</strong><button type="button" aria-label="겨울 놀이 닫기" onClick={send('close')}>닫기</button></div>
  {snow?<><small role="status">{!s.clear?'앞이 막혔어요. 방향을 바꿔 보세요.':s.progress<100?'걸으면서 눈을 굴려요 · '+s.progress+'%':'이 자리에 눈사람을 세워요.'}</small>
   <div><button disabled={!s.clear||s.progress<100} onClick={send('build')}>눈사람 만들기</button><button onClick={send('cancel')}>취소</button></div>
  </>:packed?<div><button onClick={send('throw')}>앞으로 던지기 · Space</button><button onClick={send('cancel')}>취소</button></div>
  :<>
   <div><button disabled={busy} onClick={send(s.man?'clear':'roll')}>{s.kind==='build'?'쌓는 중':s.man?'눈사람 치우기':'눈 굴리기'}</button>
   <button disabled={busy} onClick={send('pack')}>{s.kind==='pack'?'뭉치는 중':s.kind==='throw'||s.kind==='flight'?'던지는 중':'눈 뭉치기'}</button></div>
   {s.tree?<div>{Object.entries({baubles:'방울',lights:'전구',star:'별'}).map(([key,label])=>
    <button key={key} disabled={busy} aria-pressed={!!(s.decor&DECORATIONS[key])} onClick={send(key)}>{label}</button>)}</div>
   :s.winter&&<button disabled={busy} onClick={send('walk')}>트리까지 걸어가기</button>}
  </>}
 </aside>
}
