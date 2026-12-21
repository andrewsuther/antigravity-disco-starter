import {composerRules,schema} from './composer.mjs';

// Optional localhost-only adapter. Accepts text and current studio state, never raw audio.
// This process does not create a key, enable billing, retry quota errors, or load cloud tools.
export function heliumBridge({key,fetcher=fetch}={}) {
 const reply=(res,status,body)=>res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(JSON.stringify(body));
 let busy=false;
 return async function handler(req,res,origin){
  if(req.method==='GET'){reply(res,200,{available:!!key});return;}
  if(!key){reply(res,404,{error:'Helium is not enabled on this local server.'});return;}
  if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json'){reply(res,403,{error:'Only the local studio can request edits.'});return;}
  if(busy){reply(res,429,{error:'One edit is already being composed.'});return;}
  busy=true;
  const disconnect=new AbortController();const canceled=()=>{if(!res.writableEnded)disconnect.abort();};res.once('close',canceled);
  try{
   let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>3200){reply(res,413,{error:'Edit request is too large.'});return;}}
   let edit;try{edit=JSON.parse(body);}catch{reply(res,400,{error:'Invalid request.'});return;}
   if(!edit||typeof edit.request!=='string'||!edit.request.trim()||edit.request.length>500||!edit.studio||typeof edit.studio!=='object'||typeof edit.lastApplied!=='string'||edit.lastApplied.length>180){reply(res,400,{error:'Invalid studio request.'});return;}
   const start=performance.now();
   const upstream=await fetcher('https://generativelanguage.googleapis.com/v1beta/models/gemini-helium:generateContent',{
    method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key},signal:AbortSignal.any([AbortSignal.timeout(15000),disconnect.signal]),
    body:JSON.stringify({systemInstruction:{parts:[{text:composerRules}]},contents:[{role:'user',parts:[{text:JSON.stringify({request:edit.request,studio:edit.studio,lastApplied:edit.lastApplied})}]}],generationConfig:{responseMimeType:'application/json',responseJsonSchema:schema,maxOutputTokens:650,thinkingConfig:{thinkingLevel:'MINIMAL'}}})
   });
   if(!upstream.ok){reply(res,upstream.status===429?429:502,{error:upstream.status===429?'The Gemini project hit its quota. Wait or use direct controls; no automatic retry.':`Helium did not accept this request (HTTP ${upstream.status}). Check the key, region and model access.`});return;}
   const wire=await upstream.json();const raw=wire.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text||'').join('');
   if(!raw){reply(res,502,{error:'Helium returned no edit plan.'});return;}
   reply(res,200,{raw,providerMs:Math.round(performance.now()-start)});
  }catch(e){if(!disconnect.signal.aborted)reply(res,502,{error:e?.name==='TimeoutError'?'Helium took too long. The groove is still playing.':'Could not reach Helium. The groove is still playing.'});}
  finally{res.off('close',canceled);busy=false;}
 };
}
