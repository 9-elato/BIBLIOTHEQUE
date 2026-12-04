export function updateSharedRecord(catalog,notes,kind,id,fields,privateFields={}){
 if(!['books','films'].includes(kind))throw Error('Unknown record type')
 return {catalog:{...catalog,[kind]:(catalog[kind]||[]).some(r=>r.id===id)?catalog[kind].map(r=>r.id===id?{...r,...fields,id}:r):[...(catalog[kind]||[]),{...fields,id}]},notes:{...notes,[kind]:(notes[kind]||[]).some(r=>r.id===id)?notes[kind].map(r=>r.id===id?{...r,...privateFields,id}:r):[...(notes[kind]||[]),{...privateFields,id}]}}
}
export function removeSharedRecord(catalog,notes,kind,id){return {catalog:{...catalog,[kind]:(catalog[kind]||[]).filter(r=>r.id!==id)},notes:{...notes,[kind]:(notes[kind]||[]).filter(r=>r.id!==id)}}}
