import {stampPassport} from './passport.js'
let snapshot={roomId:null,ready:false,relaxed:false,light:'read'}
const listeners=new Set(),settings=new Map()
export const privateSeatMotion=new Map()
export const subscribePrivate=fn=>{listeners.add(fn);return()=>listeners.delete(fn)}
export const privateSnapshot=()=>snapshot
const publish=next=>{snapshot=next;listeners.forEach(fn=>fn())}
export function setPrivateSeat(roomId,ready){if(snapshot.roomId===roomId&&snapshot.ready===ready)return;publish({roomId,ready,relaxed:false,light:'read',...settings.get(roomId)})}
export function privateAction(action){if(!snapshot.roomId||!snapshot.ready)return;const next={...snapshot};if(action==='rest')next.relaxed=!next.relaxed;else if(action==='light')next.light=next.light==='read'?'rest':'read';else return;if(action==='light')stampPassport('private:light');settings.set(next.roomId,{light:next.light,relaxed:next.relaxed});publish(next)}
export const privateLight=id=>settings.get(id)?.light||'read'
