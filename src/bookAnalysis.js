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
