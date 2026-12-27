import {fields,extras,mergeExtras,kinds} from './literaryData.js'
import {ARCHIVE_SECTIONS} from './libraryArchive.js'
const keys=ARCHIVE_SECTIONS.map(([id])=>id)
export function emptyAnalysisSections(entry,spoilers='none'){
 return keys.filter(k=>(spoilers!=='none'||k!=='events')&&!entry?.sections?.[k]?.ai?.trim())
}
// Never overwrite a personal note or an analysis edited while the request ran.
export function applyAnalysisDraft(entry,result,selected){
 const sections={...entry.sections}
 for(const row of result.sections||[]){
  if(!keys.includes(row.key)||!selected.includes(row.key)||sections[row.key]?.ai?.trim())continue
  sections[row.key]={...sections[row.key],ai:row.text,aiOriginal:row.text,sources:[sections[row.key]?.sources,...row.sources.map(s=>s.title+' '+s.url)].filter(Boolean).join('\n'),aiGeneratedAt:result.generatedAt,aiReviewed:false,scope:result.scope,page:result.page}
 }
 if(result.newSynthesis&&selected.includes('synthesis'))entry={...entry,newSynthesis:result.newSynthesis}
 return selected.includes('extras')?mergeExtras({...entry,sections},result):{...entry,sections}
}
export async function requestBookAnalysis(db,book,sections,spoilers,access={},signal){
 if(!db)throw Error('서버 연결 설정이 필요합니다.')
 const body={title:book.title,author:book.author,sections,spoilers}
 if(access.sharedCode){const token=access.getSharedToken?.();if(!token)throw Error('소유자 기록을 다시 열어 주세요.');body.sharedCode=access.sharedCode;body.sharedToken=token}
 else{const {data,error}=await db.auth.getSession();if(error||!data.session)throw Error('책방지기 계정으로 로그인하거나 계정·공유에서 비공개 기록을 열어 주세요.')}
 const {data,error}=await db.functions.invoke('book-analysis',{body,signal})
 if(error){let detail;try{detail=(await error.context?.json())?.error}catch{}throw Error(detail||'AI 서버에 연결하지 못했습니다. book-analysis 함수 배포와 서버 설정을 확인해 주세요.')}
 if(data?.error)throw Error(data.error)
 if(!Array.isArray(data?.sections)||!data.sections.length)throw Error('분석 결과가 비어 있습니다.')
 return data
}

export function freeAnalysisPrompt(book,sections,spoilers='none',page='',entry={}){
 const missing=Object.keys(fields).filter(k=>!entry.meta?.[k])
 const schema={bookTitle:book.title,bookAuthor:book.author||'',meta:Object.fromEntries(missing.map(k=>[k,''])),sections:sections.map(key=>({key,text:'',sources:[]})),characters:[{name:'',alias:'',role:'',intro:'',importance:'주요',group:''}],relations:[{from:'이름',to:'이름',kind:'',label:'',evidence:'명시',event:''}],places:[{name:'',type:'배경',reality:'unknown',role:'',people:'',lat:'',lon:'',url:''}],references:[{title:'',url:''}]}
 const edition=Object.fromEntries(['publisher','translator','isbn','edition','publicationYear','originalTitle'].map(k=>[k,entry.meta?.[k]||book[k]||'']).filter(([,v])=>v))
 const v=book.volumeContext
 let instruction=''
 if(v){
  instruction=(v.type==='split'?'분권 장편의 ':'독립 작품 시리즈의 ')+v.no+'권. 본문과 인물·관계·사건·상징은 오직 현재 권에 한정하고 이후 권은 절대 언급하지 마세요. '
  if(spoilers==='full'&&v.prior.length){
   schema.synthesis={volumes:[...v.prior.map(m=>m.no),v.no],text:''}
   instruction+='이전 완독 자료 '+JSON.stringify(v.prior.map(m=>[m.no,m.title]))+'와 현재 권만 비교해 synthesis에 '+(v.type==='split'?'한 작품으로 발전하는 주제와 인물의 변화를 종합':'독립 작품들의 공통점과 차이, 인물 및 배경의 연속성을 설명')+'하세요. 근거가 부족하면 생략하세요. '
  }
 }
 return instruction+'한국어 문학 조사. 판본 단서 '+JSON.stringify(edition)+' 기재한 책과 판본을 구별하고 원문 식별 정보를 그대로 유지하세요. '+(spoilers==='none'?'읽기 전. 모든 필드에서 주요 사건·결말·반전·숨은 관계 제외. 소개에 공개된 인물만.':spoilers==='reading'?'해당 판본 '+page+'쪽까지 확인 가능한 내용만. 쪽수 불확실 시 도입부만.':'선택한 범위는 작품 전체. 결말 포함 가능.')+' 확인한 사실과 해석을 구분하고 출처 없는 정보는 비우세요. 개인 감상 금지. 작품 국가와 작가 국적, 확립된 사조와 비평적 연관성, 작품 시대와 출간 연도를 구분하세요. 여러 값은 쉼표로 구분. '+missing.map(k=>k+'='+fields[k]).join(', ')+' . overview 개요와 서사, period 시대·사회·문화, setting 실제 장소와 상징, events 사건은 하나씩 줄바꿈, themes 주제·상징·질문, author 작가. 각 sources 및 분류의 references는 실제 확인한 {title,url} 목록. 인물 중요도 중심/주요/주변, 관계 from/to는 이름, kind는 '+kinds.join('/')+', evidence는 명시/해석/검토 필요. places에 작품 속 장소를 등장 순서로 넣고 작가의 출생·활동 도시를 따로 넣으세요. reality는 실제 장소 real, 가상 장소 fictional, 불확실하면 unknown. type은 배경/상징/작가 출생지/작가 활동지/작가 국적으로 구분. 좌표는 실제 장소에 근거 URL이 있을 때만 십진수로 작성. 작가 관련 장소는 scope를 none으로 표시. 빈 예시는 제외하고 아래 JSON 하나만 반환하세요.\n'+JSON.stringify(schema)
}
export function parseFreeAnalysis(raw,book,eligible=keys,scope='none',page=''){
 if(typeof raw!=='string'||raw.length>90000)throw Error('90,000자 이하의 JSON 분석을 붙여넣어 주세요.');
 const answer=raw.trim().replace(/\\([:.])/g,'$1')
 const blocks=Array.from(answer.matchAll(/\x60\x60\x60(?:json)?\s*(\{[\s\S]*?\})\s*\x60\x60\x60/gi))
 let value;try{value=JSON.parse(blocks.length===1&&!answer.startsWith('{')?blocks[0][1]:answer)}catch{throw Error('JSON 형식의 답변 전체를 붙여넣어 주세요.')}
 const normal=v=>String(v||'').normalize('NFKC').trim();
 if(normal(value?.bookTitle)!==normal(book.title)||normal(value?.bookAuthor)!==normal(book.author))throw Error('책 제목 또는 저자가 현재 책과 다릅니다. 이 책의 질문으로 다시 분석해 주세요.');
 if(value.sections==null)value.sections=[];if(!Array.isArray(value.sections))throw Error('sections 배열이 없습니다.');
 const seen=new Set(),sections=[];
 for(const row of value.sections){
  if(!row||scope==='none'&&row.key==='events'||!keys.includes(row.key)||!eligible.includes(row.key)||seen.has(row.key)||typeof row.text!=='string'||!row.text.trim())continue;
  if(row.text.length>12000)throw Error('한 분석 항목은 12,000자 이하로 줄여 주세요.');
  const sources=[];
  for(const s of Array.isArray(row.sources)?row.sources.slice(0,8):[]){try{const url=new URL(s.url);if(!['https:','http:'].includes(url.protocol)||url.username||url.password)continue;sources.push({title:String(s.title||url.hostname).slice(0,200),url:url.href})}catch{}}
  sections.push({key:row.key,text:row.text.trim(),sources});seen.add(row.key);
 }
 const extra=extras(value,scope,page)
 const references=(Array.isArray(value.references)?value.references:[]).slice(0,16).flatMap(s=>{try{const u=new URL(s.url);return /^https?:$/.test(u.protocol)&&!u.username&&!u.password?[{title:String(s.title||u.hostname).slice(0,200),url:u.href}]:[]}catch{return []}})
 let newSynthesis
 const v=book.volumeContext
 if(scope==='full'&&v?.prior.length&&typeof value.synthesis?.text==='string'&&value.synthesis.text.trim()){
  const sources=[...v.prior.map(({id,no})=>({id,no})),{id:book.id,no:v.no}]
  if(JSON.stringify(value.synthesis.volumes)===JSON.stringify(sources.map(m=>m.no)))newSynthesis={sources,text:value.synthesis.text.trim().slice(0,12000)}
 }
 if(!newSynthesis&&!sections.length&&!Object.keys(extra.meta).length&&!extra.characters.length&&!extra.relations.length&&!extra.places.length)throw Error('현재 범위에서 가져올 수 있는 빈 분석 항목이 없습니다.');
 return {...extra,newSynthesis,references,scope,page,sections,generatedAt:new Date().toISOString(),warning:'외부 답변을 가져온 초안입니다. 사실·출처·스포일러를 직접 확인한 뒤 저장하세요.'};
}
