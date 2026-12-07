// Paid generation is disabled. Keep the endpoint so older clients receive a clear response.
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json'}
Deno.serve(req=>req.method==='OPTIONS'?new Response(null,{status:204,headers}):new Response(JSON.stringify({error:'유료 AI 분석은 중지되었습니다. 최신 사이트에서 무료 ChatGPT 분석 가져오기를 이용해 주세요.'}),{status:410,headers}))
