export const fields={country:'국가',region:'문학권',language:'원어',genre:'장르',movement:'문학 사조',influence:'비평적 연관성',era:'문학사적 시대',firstYear:'최초 출간 연도',publicationYear:'소장 판본 출판 연도',originalTitle:'원제',isbn:'ISBN',edition:'판본',series:'시리즈',topics:'주제어',motifs:'반복되는 상징',style:'문체·서사 방식',storyTime:'작품 속 시대',birthYear:'작가 출생 연도',birthplace:'작가 출생지',activityPlace:'작가 활동지',nationality:'작가 국적',active:'활동 시기',works:'주요 작품',awards:'수상 이력',authorStyle:'작가의 문학적 특징'}
export const split=s=>String(s||'').split(/[,，、;·\n]/).map(v=>v.trim()).filter(Boolean)
export const norm=s=>String(s||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()
export const idFor=(type,name)=>type+':'+norm(name)
export const placeTypes={'배경':'작품 배경','작가 출생지':'작가 출생지','작가 활동지':'작가 활동지','작가 국적':'작가 국적','상징':'상징 공간'}
export const levels={none:'읽기 전',reading:'읽는 중',full:'완독 후'}
export const visible=(item,scope,page)=>!item.scope||item.scope==='none'||scope==='full'||(scope==='reading'&&item.scope==='reading'&&+item.page>0&&+item.page<=+page)
export const kinds=['가족','연인','친구·동료','갈등·대립','스승·제자','간접']
export const evidence=['직접 기록','명시','해석','검토 필요']
const clean=v=>typeof v==='string'||typeof v==='number'?String(v).trim().slice(0,1000):''
const pick=(v,keys)=>Object.fromEntries(keys.map(k=>[k,clean(v[k])]))
export function extras(value,scope,page){
 const meta={}
 for(const k of Object.keys(fields)){
  const v=(value.meta||value.classification)?.[k],s=Array.isArray(v)?v.map(clean).filter(Boolean).join(', '):clean(v)
  if(s&&(!/year$/i.test(k)||/^\d{1,4}$/.test(s)))meta[k]=s
 }
 const rows=(key,keys)=>Array.isArray(value[key])?value[key].filter(x=>x&&typeof x==='object').slice(0,150).map(x=>({...pick(x,keys),scope:Object.hasOwn(levels,x.scope)?x.scope:scope,page:clean(x.page)||page,origin:'AI'})).filter(x=>visible(x,scope,page)):[]
 const characters=rows('characters',['name','alias','role','intro','importance','group']).filter(x=>x.name)
 const relations=rows('relations',['from','to','label','kind','evidence','event']).filter(r=>r.from&&r.to&&r.label).map(r=>({...r,kind:kinds.includes(r.kind)?r.kind:'간접',evidence:evidence.slice(1).includes(r.evidence)?r.evidence:'검토 필요'}))
 const places=rows('places',['name','type','reality','role','lat','lon','url','people']).filter(x=>x.name).map(x=>({...x,reality:['real','fictional'].includes(x.reality)?x.reality:'unknown',type:Object.hasOwn(placeTypes,x.type)?x.type:x.type==='상징 공간'?'상징':'배경',verified:false}))
 return {meta,characters,relations,places}
}
export function mergeExtras(entry,result){
 const meta={...entry.meta},origins={...entry.origins},characters=[...entry.characters||[]],relations=[...entry.relations||[]],places=[...entry.places||[]],pending=[...entry.pending||[]]
 for(const [key,v] of Object.entries(result.meta||{}))if(!String(meta[key]||'').trim()){meta[key]=v;origins[key]={by:'AI',at:result.generatedAt}}
 const find=n=>characters.find(c=>norm(c.name)===norm(n)||split(c.alias).some(a=>norm(a)===norm(n)))
 for(const c of result.characters||[])if(!find(c.name))characters.push({...c,id:crypto.randomUUID(),notes:''})
 for(const r of result.relations||[]){
  const from=find(r.from)?.id,to=find(r.to)?.id
  if(!from||!to||from===to)continue
  const same=[...relations,...pending].filter(v=>[v.from,v.to].includes(from)&&[v.from,v.to].includes(to))
  if(same.some(v=>norm(v.label)===norm(r.label)&&v.from===from&&v.kind===r.kind))continue
  ;(same.length?pending:relations).push({...r,from,to,id:crypto.randomUUID()})
 }
 for(const p of result.places||[])if(!places.some(v=>p.type===v.type&&norm(v.name)===norm(p.name)))places.push({...p,id:crypto.randomUUID()})
 return {...entry,meta,origins,characters,relations,places,pending,references:[...new Map([...(entry.references||[]),...(result.references||[])].map(s=>[s.url,s])).values()]}
}
export const canPin=p=>p.type!=='상징'&&p.reality!=='fictional'
export const realPlace=p=>canPin(p)&&(p.verified===true||p.reality==='real'&&(p.origin!=='AI'||p.confirmedReal===true))
export function located(p){
 return p.verified===true&&canPin(p)&&String(p.lat??'').trim()!==''&&String(p.lon??'').trim()!==''&&Math.abs(+p.lat)<=90&&Math.abs(+p.lon)<=180
}
export function seriesData(entries){
 const characters=[],relations=[]
 for(const entry of entries){
  const ids=new Map()
  for(const person of entry.characters||[]){
   const identity=characters.find(c=>c.id===person.id)
   // Honor explicit decisions even when both volumes use the same name.
   const matches=person.distinctVolume?[]:characters.filter(c=>!c.distinctVolume&&
    [c.name,...split(c.alias)].some(n=>norm(n)===norm(person.name)))
   const peer=identity||(matches.length===1?matches[0]:null)
   const id=peer?.id||person.id
   ids.set(person.id,id)
   if(!peer)characters.push({...person,id,position:null})
  }
  for(const link of entry.relations||[]){
   const from=ids.get(link.from),to=ids.get(link.to)
   if(!from||!to||from===to)continue
   if(!relations.some(r=>r.from===from&&r.to===to&&r.kind===link.kind&&norm(r.label)===norm(link.label))){
    relations.push({...link,from,to})
   }
  }
 }
 return {characters,relations}
}
