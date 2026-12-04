import React from 'react'
import {Text} from '@react-three/drei'
import StaticBatch from './StaticBatch'
import {Box as B} from './GroundFloor'
import {BookCoverMesh} from './BookCover'
import {BOOK_BAYS,CURATION_CASE} from './cafeZoning.js'

function Case({width,books,Sign,title}){return <StaticBatch revision={books.map(b=>b.id+':'+b.color).join('|')}>
 <B p={[0,1.62,-.36]} s={[width,3.24,.12]} c="#3b3127"/>
 {[-1,1].map(s=><B key={s} p={[s*(width/2-.05),1.62,0]} s={[.1,3.24,.9]} c="#71543b"/>)}
 {[.16,.9,1.75,2.6,3.24].map(y=><B key={y} p={[0,y,0]} s={[width,.08,.9]} c="#947149"/>)}
 {books.slice(0,8).map((b,i)=><group key={b.id} position={[-width*.36+(i%4)*width*.24,.94+Math.floor(i/4)*.85,0]}>
  <B p={[0,.33,0]} s={[width*.2,.66,.14]} c={b.color||'#544738'}/>
  {b.cover?<BookCoverMesh url={b.cover} position={[0,.33,.075]} size={[width*.19,.64]}/>:<Text position={[0,.33,.078]} fontSize={.055} maxWidth={width*.18} textAlign="center" color="#fff1d5">{b.title}</Text>}
 </group>)}
 {Array.from({length:Math.floor(width/.18)},(_,i)=><B key={i} p={[-width/2+.14+i*.18,2.88,0]} s={[.12,.47+(i%3)*.025,.38]} c={['#3e453e','#9c8668','#ded2bb','#554a44'][i%4]}/>)}
 <Sign text={title} position={[0,.55,.465]} size={[width-.15,.35]} compact/>
 </StaticBatch>}
export default function CafeBooksZone({displays,chosen,config,Sign}){return <>
 {BOOK_BAYS.map((b,i)=><group key={b.id} position={[b.x,0,b.z]}><Case width={b.width} books={displays[i]?.books||[]} Sign={Sign} title={displays[i]?.name||'다음 큐레이션'}/></group>)}
 <group position={[CURATION_CASE.x,0,CURATION_CASE.z]} rotation={[0,Math.PI,0]}><Case width={CURATION_CASE.width} books={chosen} Sign={Sign} title={config.curationTitle}/></group>
 </>}
