import React from 'react'
import {Ball,Ring,Strut,StaticBatch,pi,repeat} from './Kit.jsx'

export function WormMouth(){
 return <StaticBatch>
     <Ball s={[3.47,3.39,2.06]} c="#582b1e"/>
     <Ball p={[0,0,1.34]} s={[3.13,3.14,.91]} c="#231213"/>
     {repeat(4,i=><Ring key={i} p={[0,0,1.59+.18*i]} r={3.21-.53*i} t={.26-i*.041} c={['#a56c47','#683224','#502115','#421c18'][i]}/>)}
     {repeat(72,i=><group key={i} rotation={[0,0,2*pi*i/72]}>
      <Strut a={[0,3.06,1.89]} b={[.16,1.78+.51*Math.sin(i*7.12),2.86]} c="#e1b177" r={.157} tip={.014}/>
      <Strut a={[0,1.99,2.1]} b={[-.07,1.03+.18*Math.sin(i*3),2.37]} c="#bc8458" r={.084} tip={.012}/>
     </group>)}
    </StaticBatch>
}
