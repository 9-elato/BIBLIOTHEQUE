const keys=['overview','period','setting','events','themes','author']
export function emptyAnalysisSections(entry,spoilers='none'){
 return keys.filter(k=>(spoilers==='full'||k!=='events')&&!entry?.sections?.[k]?.ai?.trim())
}
// Never overwrite a personal note or an analysis edited while the request ran.
export function applyAnalysisDraft(entry,result,selected){
 const sections={...entry.sections}
 for(const row of result.sections||[]){
  if(!keys.includes(row.key)||!selected.includes(row.key)||sections[row.key]?.ai?.trim())continue
  sections[row.key]={...sections[row.key],ai:row.text,sources:[sections[row.key]?.sources,...row.sources.map(s=>s.title+' '+s.url)].filter(Boolean).join('\n'),aiGeneratedAt:result.generatedAt,aiReviewed:false}
 }
 return {...entry,sections}
}
export async function requestBookAnalysis(db,book,sections,spoilers,access={},signal){
 if(!db)throw Error('서버 연결 설정이 필요합니다.')
 const body={title:book.title,author:book.author,sections,spoilers}
 if(access.sharedCode){const token=access.getSharedToken?.();if(!token)throw Error('6자리 암호로 비공개 기록을 다시 열어 주세요.');body.sharedCode=access.sharedCode;body.sharedToken=token}
 else{const {data,error}=await db.auth.getSession();if(error||!data.session)throw Error('책방지기 계정으로 로그인하거나 계정·공유에서 비공개 기록을 열어 주세요.')}
 const {data,error}=await db.functions.invoke('book-analysis',{body,signal})
 if(error){let detail;try{detail=(await error.context?.json())?.error}catch{}throw Error(detail||'AI 서버에 연결하지 못했습니다. book-analysis 함수 배포와 서버 설정을 확인해 주세요.')}
 if(data?.error)throw Error(data.error)
 if(!Array.isArray(data?.sections)||!data.sections.length)throw Error('분석 결과가 비어 있습니다.')
 return data
}

export function freeAnalysisPrompt(book,sections,spoilers='none'){
 const schema={bookTitle:book.title,bookAuthor:book.author||'',sections:sections.map(key=>({key,text:'',sources:[]}))};
 return '다음 책의 문학 분석 초안을 한국어로 작성해 주세요. 제목: '+book.title+' / 저자: '+(book.author||'확인 필요')+'. '+(spoilers==='none'?'결말, 반전, 주요 사건 스포일러를 제외하세요.':'결말을 포함해도 됩니다.')+' 확인할 수 없는 내용은 추측하지 말고 해당 항목을 제외하세요. 가능하면 웹에서 확인한 출처의 제목과 URL을 sources에 {"title":"출처명","url":"https://..."} 형식으로 넣으세요. 개인 감상은 작성하지 마세요. 아래 키와 도서 식별 정보를 유지하여 JSON 객체 하나만 반환하세요. overview=개요, period=시대 배경, setting=공간 배경, events=주요 사건, themes=주제와 상징, author=작가 정보.\n'+JSON.stringify(schema);
}
export function parseFreeAnalysis(raw,book,eligible=keys){
 if(typeof raw!=='string'||raw.length>90000)throw Error('90,000자 이하의 JSON 분석을 붙여넣어 주세요.');
 let value;try{value=JSON.parse(raw.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,''))}catch{throw Error('JSON 형식의 답변 전체를 붙여넣어 주세요.');}
 const normal=v=>String(v||'').normalize('NFKC').trim();
 if(normal(value?.bookTitle)!==normal(book.title)||normal(value?.bookAuthor)!==normal(book.author))throw Error('책 제목 또는 저자가 현재 책과 다릅니다. 이 책의 질문으로 다시 분석해 주세요.');
 if(!Array.isArray(value.sections))throw Error('sections 배열이 없습니다.');
 const seen=new Set(),sections=[];
 for(const row of value.sections){
  if(!row||!keys.includes(row.key)||!eligible.includes(row.key)||seen.has(row.key)||typeof row.text!=='string'||!row.text.trim())continue;
  if(row.text.length>12000)throw Error('한 분석 항목은 12,000자 이하로 줄여 주세요.');
  const sources=[];
  for(const s of Array.isArray(row.sources)?row.sources.slice(0,8):[]){try{const url=new URL(s.url);if(!['https:','http:'].includes(url.protocol)||url.username||url.password)continue;sources.push({title:String(s.title||url.hostname).slice(0,200),url:url.href})}catch{}}
  sections.push({key:row.key,text:row.text.trim(),sources});seen.add(row.key);
 }
 if(!sections.length)throw Error('현재 범위에서 가져올 수 있는 빈 분석 항목이 없습니다.');
 return {sections,generatedAt:new Date().toISOString(),warning:'외부 답변을 가져온 초안입니다. 사실·출처·스포일러를 직접 확인한 뒤 저장하세요.'};
}
