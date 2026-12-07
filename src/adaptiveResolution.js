export function sampleResolution(state,dt,maxDpr,continuous=true){
 // Demand frames, background tabs and resume gaps are not frame-rate samples.
 if(!continuous||!Number.isFinite(dt)||dt<=0||dt>=2){state.elapsed=0;state.frames=0;state.fastWindows=0;return state.dpr}
 state.elapsed+=dt;state.frames++
 if(state.elapsed<1.2)return state.dpr
 const fps=state.frames/state.elapsed
 state.fastWindows=fps>55?state.fastWindows+1:0
 const next=fps<42?Math.max(.65,state.dpr-.1):state.fastWindows>=6?Math.min(maxDpr,state.dpr+.1):state.dpr
 if(next!==state.dpr)state.fastWindows=0
 state.elapsed=0;state.frames=0;return next
}
