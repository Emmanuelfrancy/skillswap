const requestWindows=new Map();
export function clean(value,max=500){return String(value??'').trim().slice(0,max);}
export function rateLimited(request,bucket,limit,windowMs){const ip=(request.headers.get('x-forwarded-for')||'unknown').split(',')[0].trim();const key=`${bucket}:${ip}`;const now=Date.now();const entry=requestWindows.get(key);if(!entry||now-entry.start>=windowMs){requestWindows.set(key,{start:now,count:1});return false;}entry.count+=1;return entry.count>limit;}
export function errorResponse(error){const status=Number(error?.status)||502;return Response.json({error:status===503?'AI_NOT_CONFIGURED':status===429?'RATE_LIMITED':'AI_REQUEST_FAILED',message:status===503?'Live AI is not configured on this host yet.':status===429?'Please take a short pause before asking the coach again.':'The coach could not finish that request. Please try again.'},{status});}
export async function createModelResponse({instructions,input,text,maxOutputTokens=1200}){
  const apiKey=process.env.OPENAI_API_KEY;const model=process.env.OPENAI_MODEL;
  if(!apiKey||!model){const error=new Error('AI server is not configured.');error.status=503;throw error;}
  const upstream=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{'Authorization':`Bearer ${apiKey}`,'Content-Type':'application/json'},body:JSON.stringify({model,instructions,input,text,max_output_tokens:maxOutputTokens}),signal:AbortSignal.timeout(60000)});
  const data=await upstream.json().catch(()=>({}));
  if(!upstream.ok){const error=new Error('AI service request failed.');error.status=502;throw error;}
  const outputText=data.output?.flatMap(item=>item.content||[]).filter(item=>item.type==='output_text').map(item=>item.text).join('\n')||data.output_text||'';
  if(!outputText.trim()){const error=new Error('AI service returned no answer.');error.status=502;throw error;}
  return outputText;
}
