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
export const emptyCandyProgress=()=>({version:1,selection:[],boxes:[],packedCount:0,ticket:false,collection:{},sound:true,music:true})
export function normalizeCandyProgress(value){
 const base=emptyCandyProgress();if(!value||typeof value!=='object')return base
 const valid=id=>CANDY_MENU.some(c=>c.id===id)
 const selection=Array.isArray(value.selection)?value.selection.filter(valid).slice(0,6):[]
 const boxes=Array.isArray(value.boxes)?value.boxes.filter(b=>b&&typeof b.id==='string'&&typeof b.at==='string'&&Array.isArray(b.candies)&&b.candies.length>0&&b.candies.length<=6&&b.candies.every(valid)).slice(-20):[]
 const keys=['prism','starlight','blossom',...['spring','summer','autumn','winter'].map(s=>'seasonal-'+s)]
 const collection=Object.fromEntries(Object.entries(value.collection||{}).filter(([id,v])=>keys.includes(id)&&typeof v==='string'&&Number.isFinite(Date.parse(v))))
 return {...base,selection,boxes,collection,packedCount:Math.max(boxes.length,Number.isSafeInteger(value.packedCount)&&value.packedCount>=0?value.packedCount:0),ticket:value.ticket===true,sound:value.sound!==false,music:value.music!==false}
}
export function readCandyProgress(storage=recordStorage){try{return normalizeCandyProgress(JSON.parse(storage.getItem(CANDY_PROGRESS_KEY)||'null'))}catch{return emptyCandyProgress()}}
export function saveCandyProgress(value,storage=recordStorage){const next=normalizeCandyProgress(value);storage.setItem(CANDY_PROGRESS_KEY,JSON.stringify(next));candyFactoryAccess.secret=next.ticket;globalThis.window?.dispatchEvent(new Event('candy-factory-updated'));return next}
export function packCandyBox(progress,{id,now=new Date(),random=Math.random}={}){
 const p=normalizeCandyProgress(progress)
 if(!id||!p.selection.length||p.boxes.some(b=>b.id===id))return p
 // A free invitation is rare, with a finite discovery path for every visitor.
 const golden=random()<1/12||(!p.ticket&&p.packedCount>=7)
 const box={id,at:now.toISOString(),candies:[...p.selection],golden}
 return {...p,boxes:[...p.boxes,box].slice(-20),packedCount:p.packedCount+1,ticket:p.ticket||golden}
}
export function collectMagicCandy(progress,id,{season,time,now=new Date()}){
 const p=normalizeCandyProgress(progress),key=magicRecordId(id,season)
 if(!p.ticket||!magicCandyAvailable(id,time)||p.collection[key])return p
 return {...p,collection:{...p.collection,[key]:now.toISOString()}}
}
