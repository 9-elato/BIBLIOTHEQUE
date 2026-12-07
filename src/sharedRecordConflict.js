const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
// Merge non-overlapping edits automatically; never silently pick a winner for
// the same field, a deletion, or an independently edited relationship/history.
export function reconcileSharedRecords(base,mine,server,choices={}){
 const conflicts=[]
 // Treat a public row and its private record as one unit. Otherwise deleting
 // a title on one device could silently orphan new private writing on another.
 const workspace=base?.catalog&&mine?.catalog&&server?.catalog
 const pack=value=>Object.fromEntries(['books','films'].map(kind=>[kind,(value.catalog[kind]||[]).map(row=>({id:row.id,catalog:row,notes:(value.notes?.[kind]||[]).find(n=>n.id===row.id)}))]))
 const unpack=value=>({catalog:Object.fromEntries(['books','films'].map(k=>[k,value[k].map(r=>r.catalog)])),notes:Object.fromEntries(['books','films'].map(k=>[k,value[k].filter(r=>r.notes).map(r=>r.notes)]))})
 function merge(b,m,s,path){
  if(same(m,b))return s
  if(same(s,b)||same(m,s))return m
  if(object(m)&&object(s)){
   const out={}
   for(const key of new Set([...Object.keys(b||{}),...Object.keys(m),...Object.keys(s)])){
    if(['__proto__','constructor','prototype'].includes(key))continue
    const v=merge(b?.[key],m[key],s[key],[...path,key]);if(v!==undefined)out[key]=v
   }return out
  }
  if(Array.isArray(m)&&Array.isArray(s)&&(b===undefined||Array.isArray(b))&&[...(b||[]),...m,...s].every(v=>object(v)&&typeof v.id==='string')){
   const map=rows=>Object.fromEntries((rows||[]).map(r=>[r.id,r])),bm=map(b),mm=map(m),sm=map(s)
   return [...new Set([...s.map(v=>v.id),...m.map(v=>v.id),...(b||[]).map(v=>v.id)])].map(id=>merge(bm[id],mm[id],sm[id],[...path,id])).filter(v=>v!==undefined)
  }
  const key=JSON.stringify(path);conflicts.push({key,path,base:b,mine:m,server:s})
  return choices[key]==='mine'?m:s
 }
 const merged=workspace?merge(pack(base),pack(mine),pack(server),[]):merge(base,mine,server,[]),value=workspace?unpack(merged):merged
 return {value,conflicts,ready:conflicts.every(c=>['mine','server'].includes(choices[c.key]))}
}
