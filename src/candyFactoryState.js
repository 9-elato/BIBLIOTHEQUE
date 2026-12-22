import {recordStorage} from './recordStorage.js'
export const CANDY_PROGRESS_KEY='mll-candy-factory-v1'
export const candyFactoryAccess={secret:false}
export const CANDY_MENU=[
 {id:'lollipop',name:'장미빛 막대사탕',description:'장미와 딸기의 얇은 소용돌이',color:'#de83a9'},
 {id:'caramel',name:'버터 캐러멜',description:'소금 한 알, 부드러운 버터 향',color:'#d7a65b'},
 {id:'toffee',name:'구운 토피',description:'헤이즐넛을 품은 바삭한 조각',color:'#a96e42'},
 {id:'marshmallow',name:'구름 마시멜로',description:'바닐라 향이 머무는 작은 구름',color:'#edd9e5'},
 {id:'jelly',name:'에메랄드 젤리빈',description:'민트와 라임이 반짝이는 젤리',color:'#74ba9a'},
 {id:'bonbon',name:'라벤더 초콜릿 봉봉',description:'코코아 껍질 속 보랏빛 크림',color:'#9f86bb'},
]
export const MAGIC_CANDIES=[
 {id:'prism',name:'무지개 변신 사탕',description:'한입을 상상할 때마다 색이 달라집니다.',color:'#de87b5',when:'언제나'},
 {id:'starlight',name:'별빛 설탕 결정',description:'저녁에만 유리 돔 안으로 모이는 작은 별빛.',color:'#c9b2ec',when:'저녁'},
 {id:'seasonal',name:'사계절 초콜릿',description:'봄의 꽃, 여름의 레몬, 가을의 견과, 겨울의 향신료.',color:'#a17454',when:'계절마다 다른 맛'},
 {id:'blossom',name:'꽃향기 마시멜로',description:'아침 햇빛이 닿을 때 모습을 드러냅니다.',color:'#edc6db',when:'아침'},
]
export const magicCandyAvailable=(id,time)=>id==='starlight'?time==='evening':id==='blossom'?time==='morning':['prism','seasonal'].includes(id)
export const magicRecordId=(id,season)=>id==='seasonal'?'seasonal-'+season:id
export const flavours=['체리','민트','꿀','라벤더','오렌지','소다']
export const colours={'산딸기':'#c63e62','박하':'#349e90','황금':'#dd9b36','제비꽃':'#8560b8','카카오':'#572b30','크림':'#ffebb9'}
export const moulds=['구슬','별','하트','다이아']
export const prints={plain:'무지',dot:'물방울',stripe:'줄무늬'}
export const souvenirs={foil:'황금색 포장지',bottle:'물결 무늬 사탕병',card:'전망대 기념 엽서',recipe:'오래된 별사탕 레시피',limited:'한정판 금빛 초콜릿 상자'}
export const canVisitStore=p=>p.ticket===true||!!p.finds?.bottle
const stamp=t=>typeof t==='string'&&Number.isFinite(Date.parse(t))
const validSweet=c=>!!c&&typeof c.id==='string'&&!!c.id&&stamp(c.at)&&flavours.includes(c.flavour)&&Object.hasOwn(colours,c.colour)&&moulds.includes(c.shape)
const validStyle=s=>!!s&&Object.hasOwn(colours,s.box)&&Object.hasOwn(colours,s.ribbon)&&Object.hasOwn(prints,s.pattern)
export const defaultStyle={box:'산딸기',ribbon:'황금',pattern:'plain'}
export function designCandy(progress,recipe,id=crypto.randomUUID(),now=new Date()){
 const p=normalizeCandyProgress(progress),c={...recipe,id,at:now.toISOString()}
 if(!validSweet(c)||p.creations.some(a=>a.id===id))return p
 return {...p,creations:[...p.creations,c]}
}
export function findSouvenir(progress,id,now=new Date()){
 const p=normalizeCandyProgress(progress)
 if(!Object.hasOwn(souvenirs,id)||p.finds[id]||(['recipe','limited'].includes(id)&&!canVisitStore(p)))return p
 return {...p,finds:{...p.finds,[id]:now.toISOString()}}
}
export const emptyCandyProgress=()=>({version:1,batches:{},creations:[],finds:{},displayId:null,selection:[],boxes:[],packedCount:0,ticket:false,collection:{},sound:true,music:true})
export function normalizeCandyProgress(value){
 const base=emptyCandyProgress();if(!value||typeof value!=='object')return base
 const creations=Array.isArray(value.creations)?value.creations.filter(validSweet):[]
 const custom=new Set(creations.map(c=>c.id))
 const finds=Object.fromEntries(Object.entries(value.finds||{}).filter(([k,v])=>Object.hasOwn(souvenirs,k)&&stamp(v)))
 const valid=id=>CANDY_MENU.some(c=>c.id===id)||custom.has(id)
 const selection=Array.isArray(value.selection)?value.selection.filter(valid).slice(0,6):[]
 const boxes=Array.isArray(value.boxes)?value.boxes.filter(b=>b&&typeof b.id==='string'&&typeof b.at==='string'&&Array.isArray(b.candies)&&b.candies.length>0&&b.candies.length<=6&&b.candies.every(valid)&&(b.style===undefined||validStyle(b.style))):[]
 const keys=['prism','starlight','blossom',...['spring','summer','autumn','winter'].map(s=>'seasonal-'+s)]
 const collection=Object.fromEntries(Object.entries(value.collection||{}).filter(([id,v])=>keys.includes(id)&&typeof v==='string'&&Number.isFinite(Date.parse(v))))
 const batches=Object.fromEntries(Object.entries(value.batches||{}).filter(([,id])=>valid(id)))
 return {...base,batches,creations,finds,displayId:boxes.some(b=>b.id===value.displayId)?value.displayId:null,selection,boxes,collection,packedCount:Math.max(boxes.length,Number.isSafeInteger(value.packedCount)&&value.packedCount>=0?value.packedCount:0),ticket:value.ticket===true||boxes.some(b=>b.golden===true),sound:value.sound!==false,music:value.music!==false}
}
export function checkedCandyProgress(value){
 const next=normalizeCandyProgress(value)
 if(value?.version!==1||!Array.isArray(value.boxes)||!Array.isArray(value.selection)||typeof value.ticket!=='boolean'||
   (value.creations!==undefined&&(!Array.isArray(value.creations)||value.creations.length!==next.creations.length||new Set(next.creations.map(c=>c.id)).size!==next.creations.length))||
   Object.keys(next.finds).length!==Object.keys(value.finds||{}).length||(value.displayId!=null&&next.displayId!==value.displayId)||
   next.boxes.length!==value.boxes.length||new Set(next.boxes.map(b=>b.id)).size!==next.boxes.length||
   next.selection.length!==value.selection.length||Object.keys(next.collection).length!==Object.keys(value.collection||{}).length||
   Object.keys(next.batches).length!==Object.keys(value.batches||{}).length)throw Error('사탕 기록의 형식을 확인하세요. 원본은 유지됩니다.')
 return next
}
export function readCandyProgress(storage=recordStorage,strict=false){
 try{
  const raw=storage.getItem(CANDY_PROGRESS_KEY)
  if(raw===null)return emptyCandyProgress()
  return strict?checkedCandyProgress(JSON.parse(raw)):normalizeCandyProgress(JSON.parse(raw))
 }catch(error){if(strict)throw error;return emptyCandyProgress()}
}
export function saveCandyProgress(value,storage=recordStorage){const next=normalizeCandyProgress(value);storage.setItem(CANDY_PROGRESS_KEY,JSON.stringify(next));candyFactoryAccess.secret=canVisitStore(next);globalThis.window?.dispatchEvent(new Event('candy-factory-updated'));return next}
export function packCandyBox(progress,{id,now=new Date(),random=Math.random,style=defaultStyle}={}){
 const p=normalizeCandyProgress(progress)
 if(!id||!p.selection.length||p.boxes.some(b=>b.id===id))return p
 // A free invitation is rare, with a finite discovery path for every visitor.
 const golden=random()<1/12||(!p.ticket&&p.packedCount>=7)
 const box={id,at:now.toISOString(),candies:[...p.selection],golden,style:validStyle(style)?{...style}:defaultStyle}
 return {...p,boxes:[...p.boxes,box],packedCount:p.packedCount+1,ticket:p.ticket||golden}
}
export function collectMagicCandy(progress,id,{season,time,now=new Date()}){
 const p=normalizeCandyProgress(progress),key=magicRecordId(id,season)
 if(!canVisitStore(p)||!magicCandyAvailable(id,time)||p.collection[key])return p
 return {...p,collection:{...p.collection,[key]:now.toISOString()}}
}
// Box ids are stable across sync retries. Old clients retained only their last 20.
export function mergeCandyProgress(base,local,remote){
 const b=normalizeCandyProgress(base),l=normalizeCandyProgress(local),r=normalizeCandyProgress(remote)
 const joined=new Map()
 for(const box of [...r.boxes,...l.boxes]){
  const prev=joined.get(box.id)
  joined.set(box.id,prev?.golden?prev:box)
 }
 const boxes=[...joined.values()].sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id))
 const collection={...r.collection}
 for(const [id,date] of Object.entries(l.collection)){
  if(!collection[id]||Date.parse(date)<Date.parse(collection[id]))collection[id]=date
 }
 const missing=Math.max(...[b,l,r].map(p=>p.packedCount-p.boxes.length))
 const choose=k=>JSON.stringify(l[k])===JSON.stringify(b[k])?r[k]:l[k]
 const creations=[...new Map([...r.creations,...l.creations].map(c=>[c.id,c])).values()].sort((a,b)=>a.at.localeCompare(b.at))
 const finds={...r.finds}
 for(const [k,v] of Object.entries(l.finds))if(!finds[k]||Date.parse(v)<Date.parse(finds[k]))finds[k]=v
 return {...l,creations,finds,displayId:choose('displayId'),batches:{...r.batches,...l.batches},boxes,collection,ticket:l.ticket||r.ticket||b.ticket,
  packedCount:Math.max(l.packedCount,r.packedCount,boxes.length+missing),
  selection:choose('selection'),music:choose('music'),sound:choose('sound')}
}
// Rebuild the ledger from durable batch and box ids. Packing never spends a
// second time on a sync retry. Extra demand starts a fresh six-piece batch.
export function factoryStock(progress){
 const stock=Object.fromEntries(CANDY_MENU.map(c=>[c.id,{made:0,packed:0}]))
 for(const id of Object.values(progress.batches||{}))if(stock[id])stock[id].made+=6
 for(const box of progress.boxes)for(const id of box.candies)if(Object.hasOwn(stock,id))stock[id].packed++
 let sugar=0,butter=0,cocoa=0
 for(const [id,s] of Object.entries(stock)){
  s.made=Math.max(s.made,6*Math.ceil(s.packed/6))
  s.left=s.made-s.packed
  sugar+=s.made*({bonbon:2,jelly:3,marshmallow:4}[id]||5)
  if(id==='bonbon')cocoa+=s.made*4
  if(id==='toffee'||id==='caramel')butter+=s.made*2
 }
 return {stock,sugar,butter,cocoa}
}
export function makeCandy(progress,id,batchId=crypto.randomUUID()){
 const p=normalizeCandyProgress(progress)
 if(!CANDY_MENU.some(c=>c.id===id)||!batchId||Object.hasOwn(p.batches,batchId))return p
 const batches={...p.batches}
 // Record only deliberate extra production. Automatic batches are derived.
 const count=Object.values(batches).filter(kind=>kind===id).length
 const needed=factoryStock(p).stock[id].made/6
 for(let i=count;i<needed;i++)batches['auto-'+id+'-'+i]=id
 batches[batchId]=id
 return {...p,batches}
}
