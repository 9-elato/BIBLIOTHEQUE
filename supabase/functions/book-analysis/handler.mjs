import {validateAnalysisInput,analysisRequest,readAnalysisResponse} from './analysisCore.mjs'
export function createAnalysisHandler({env,fetcher=fetch,metered=false}){
 return async req=>{
  const origin=req.headers.get('origin')||'',allowed=(env('ALLOWED_ORIGINS')||'https://9-elato.github.io').split(',').map(s=>s.trim())
  const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin',...(allowed.includes(origin)?{'Access-Control-Allow-Origin':origin}:{}),'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS'}
  const reply=(status,error,extra={})=>new Response(JSON.stringify(error?{error,...extra}:extra),{status,headers})
  if(!allowed.includes(origin))return reply(403,'허용되지 않은 사이트입니다.')
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
  if(req.method!=='POST')return reply(405,'POST 요청만 지원합니다.')
  if(metered&&env('ENABLE_BOOK_ANALYSIS')!=='true')return reply(503,'자동 분석이 꺼져 있습니다. 분석 가져오기는 계속 이용할 수 있습니다.')
  const url=env('SUPABASE_URL'),service=env('SUPABASE_SERVICE_ROLE_KEY'),key=env('OPENAI_API_KEY')
  if(!url||!service||!key)return reply(503,'AI 서버 설정이 아직 완료되지 않았습니다.')
  let body,input
  try{
   if(Number(req.headers.get('content-length'))>8192)return reply(413,'요청이 너무 큽니다.')
   const reader=req.body?.getReader();if(!reader)return reply(400,'요청이 비어 있습니다.')
   const chunks=[];let size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();return reply(413,'요청이 너무 큽니다.')}chunks.push(value)}
   const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}
   body=JSON.parse(new TextDecoder().decode(bytes))
   if(!metered||body.feature!=='usage')input=validateAnalysisInput(body)
   if(metered&&input&&(body.status!=='완독'||input.spoilers!=='full'))return reply(400,'완독한 책만 분석할 수 있습니다.')
  }catch{return reply(400,'제목·저자와 분석 범위를 확인하세요.')}
  const deadline=AbortSignal.timeout(55000)
  try{
   let userId=null,code=null,token=null,ticket=null
   if(metered&&body.ticket!==undefined){
    if(typeof body.ticket!=='string'||body.ticket.length<32||body.ticket.length>256)return reply(401,'도서관에 다시 입장하세요.')
    ticket=body.ticket
   }else if(!metered&&body.sharedCode!==undefined){
    if(!/^\d{4}$/.test(body.sharedCode)||!/^[a-f0-9]{64}$/.test(body.sharedToken||''))return reply(401,'6자리 암호로 비공개 기록을 다시 열어 주세요.')
    code=body.sharedCode;token=body.sharedToken
   }else{
    const auth=req.headers.get('authorization')||'';if(!auth.startsWith('Bearer '))return reply(401,'계정 로그인 또는 비공개 기록 잠금 해제가 필요합니다.')
    const check=await fetcher(url+'/auth/v1/user',{headers:{apikey:service,Authorization:auth},signal:deadline})
    if(!check.ok)return reply(401,'계정 로그인이 만료되었습니다.')
    userId=(await check.json()).id;if(typeof userId!=='string')return reply(401,'로그인을 확인하지 못했습니다.')
   }
   const id=crypto.randomUUID(),model=env('OPENAI_MODEL')||'gpt-4.1-mini'
   const feature=['regenerate','usage'].includes(body.feature)?body.feature:'analysis'
   const reserve=usage=>fetcher(url+'/rest/v1/rpc/'+(metered?'meter_library_analysis':'reserve_book_analysis'),{
    method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'},
    body:JSON.stringify(metered?{p_id:id,p_feature:feature,p_user_id:userId,p_ticket:ticket,p_model:model,p_usage:usage}:
      {p_request_id:id,p_user_id:userId,p_code:code,p_token:token}),signal:deadline})
   const quota=await reserve(null)
   if(!quota.ok)return reply(503,'AI 분석 사용량 SQL 설정을 확인해 주세요.')
   const reservation=await quota.json()
   if(reservation.reason==='disabled')return reply(503,'월별 한도와 비용 설정 후 사용할 수 있습니다.')
   if(reservation.reason==='monthly_limit')return reply(429,'이번 달 잔여 한도가 부족합니다. 저장된 분석은 계속 읽을 수 있습니다.',{usage:reservation.usage})
   if(metered&&feature==='usage'&&reservation.ok)return reply(200,null,{usage:reservation.usage})
   if(!reservation?.ok)return reply(reservation?.reason==='unauthorized'?401:429,reservation?.reason==='unauthorized'?'6자리 암호로 다시 열어 주세요.':reservation?.reason==='cooldown'?'이전 분석 요청 후 1분이 지나면 다시 사용할 수 있습니다.':'오늘의 AI 분석 요청 한도에 도달했습니다. UTC 자정 이후 다시 이용해 주세요.')
   const upstream=await fetcher('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(analysisRequest(input,model)),signal:deadline})
   const result=await upstream.json()
   let usage
   if(metered&&[result.usage?.input_tokens,result.usage?.output_tokens].every(n=>Number.isSafeInteger(n)&&n>=0)){
    // A failed settlement keeps the original reservation. Do not repeat the paid request.
    try{
     const settlement=await reserve({input:result.usage.input_tokens,output:result.usage.output_tokens,searches:result.output?.filter(o=>o.type==='web_search_call').length||0})
     if(settlement.ok)usage=(await settlement.json()).usage
    }catch{}
   }
   if(!upstream.ok){
    const exhausted=['insufficient_quota','credit_balance_exhausted'].includes(result.error?.code)||result.error?.type==='insufficient_quota'
    return reply(503,exhausted?'AI API 잔액 또는 사용 한도가 부족합니다. 책방지기의 API 결제 설정 확인이 필요합니다.':upstream.status===429?'AI 서버 요청이 많습니다. 잠시 후 다시 시도해 주세요.':'AI 서버 연결에 실패했습니다. 책방지기에게 서버 설정 확인을 요청하세요.')
   }
   try{return reply(200,null,{...readAnalysisResponse(result,input),usage})}catch(e){return reply(502,e.message,{usage})}
  }catch{return reply(504,'분석 서버 응답이 지연되거나 연결이 끊겼습니다. 기존 기록은 그대로입니다.')}
 }
}
