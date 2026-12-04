// Award at completed transitions, never just because a button was pressed.
export function completedSeatActivities(before,after,hasDrink){
 const ids=[]
 if(!after||after.phase!=='seated')return ids
 if(before.phase!=='seated')ids.push('seat:'+before.seat.id)
 if(before.snack&&!before.snack.returning&&!after.snack)ids.push('cinema:'+before.snack.kind)
 const prefix=before.bookbar?.cafe?'cafe':'bookbar'
 if(hasDrink&&before.bookbar?.stage==='sipping'&&after.bookbar?.stage==='held')ids.push(prefix+':sip')
 if(hasDrink&&before.bookbar?.stage==='placing'&&after.bookbar?.stage==='parked')ids.push(prefix+':glass')
 if(before.seat.recliner&&before.recline<.405&&after.recline>=.405)ids.push('cinema:recline')
 if(before.seat.id==='attic-daybed'&&before.recline<1.55&&after.recline>=1.55)ids.push('attic:lie')
 if(before.bookbar?.lean<.108&&after.bookbar?.lean>=.108&&!before.bookbar.cafe)ids.push('bookbar:rest')
 return ids
}
