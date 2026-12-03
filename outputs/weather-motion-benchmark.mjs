import {performance} from 'node:perf_hooks'
import {createPrecipitation,advancePrecipitation} from '../src/precipitation.js'
import {writeFileSync} from 'node:fs'
const initial=Float32Array.from({length:900},(_,i)=>i%3===1?.2+((i*.618)%1)*13.8:0)
function run(next,weather){const positions=initial.slice(),state=createPrecipitation(positions,weather),speed=weather==='rain'?12:1.3;let writes=0
 const start=performance.now()
 for(let i=0;i<36000;i++){const dt=[1/60,1/30,1/120,.2][i%4]
  if(next){advancePrecipitation(state,dt,weather);writes+=state.all?600:state.updated.length*2}
  else{for(let j=1;j<positions.length;j+=3){let y=positions[j]-Math.min(dt,.1)*speed;if(y<.1)y=14;positions[j]=y}writes+=900}
 }
 return {ms:performance.now()-start,writes}}
const report={note:'36000 simulation frames, 300 particles, mixed 120/60/30Hz and clamped 200ms stalls. Baseline is direct typed-array loop, no renderer overhead.',scenarios:[]}
for(const weather of ['rain','snow']){for(let i=0;i<3;i++){run(false,weather);run(true,weather)}const a=[],b=[];for(let i=0;i<12;i++){a.push(run(false,weather));b.push(run(true,weather))}const median=rows=>rows.map(r=>r.ms).sort((a,b)=>a-b)[6];report.scenarios.push({weather,beforeMs:median(a),afterMs:median(b),beforeWrittenComponents:a[0].writes,afterWrittenComponents:b[0].writes})}
writeFileSync('outputs/weather-motion-benchmark.json',JSON.stringify(report,null,2));console.log(report)
