let state={riding:false,available:false,kind:'hover',speed:0,blocked:false,message:''}
const listeners=new Set()
export const subscribeTransport=fn=>{listeners.add(fn);return()=>listeners.delete(fn)}
export const transportSnapshot=()=>state
export function publishTransport(next){if(Object.keys(next).some(k=>state[k]!==next[k])){state={...state,...next};listeners.forEach(fn=>fn())}}
