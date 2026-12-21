import assert from 'node:assert/strict';
import test from 'node:test';
import {createServer} from 'node:http';
import {createState} from './actions.mjs';
import {decodePlan,requestText} from './composer.mjs';
import {applyBatch} from './performance.mjs';
import {heliumBridge} from './model-bridge.mjs';

const json=(edits,summary='New take.')=>JSON.stringify({outcome:edits.length?'ready':'clarify',summary,edits});
test('model can propose original harmony, timed score and custom scene in one safe edit',()=>{
 const state=createState();const plan=decodePlan(json([
  {op:'harmony',a:[50,53,57,60],b:[55,58,62,65],c:[53,57,60,64],d:[57,60,64,67]},
  {op:'melody',a:[0,3,7,12,16,27],b:[62,65,69,68,65,60],c:[2,2,3,2,5,3]},
  {op:'visual',value:'stadium',a:[255,122,50],n:.7}
 ]),state,'build a warm cinematic take and keep the bass');
 assert.equal(plan.ok,true);assert.ok(applyBatch(state,plan.actions).ok);assert.equal(state.voicings.length,4);assert.equal(state.hook.length,6);assert.equal(state.bass,'octave');assert.deepEqual(state.visualStyle.rgb,[255,122,50]);
});
test('creative response boundary rejects preservation violations, code and invalid notes',()=>{
 const s=createState();for(const [edits,prompt] of [
 [[{op:'patch',target:'bass',value:'acid'}],'keep the bass'],
 [[{op:'layer',target:'drums',value:'off'}],'do not touch the drums'],
 [[{op:'run',value:'console.log(1)'}],'anything'],
 [[{op:'melody',a:[63],b:[52],c:[4]}],'anything'],
 [[{op:'harmony',a:[44,33],b:[33,40],c:[0],d:[48]}],'anything'],
 [[{op:'visual',value:'stadium',a:[255,9,0],n:10}],'anything']])assert.equal(decodePlan(json(edits),s,prompt).ok,false);
 assert.equal(decodePlan(json([], 'Needs clarification.'),s).ok,true);
});

test('localhost-only adapter uses genuine Helium REST shape, never returns key, and gates origin and quota',async()=>{
 const sentinel='test-key-not-real';let call=0,quota=false;
 const adapter=heliumBridge({key:sentinel,fetcher:async(url,opts)=>{
  call++;
  assert.match(url,/\/models\/gemini-helium:generateContent$/);assert.equal(opts.headers['x-goog-api-key'],sentinel);assert.ok(!url.includes(sentinel));
  const w=JSON.parse(opts.body);assert.equal(w.generationConfig.responseMimeType,'application/json');assert.equal(w.generationConfig.thinkingConfig.thinkingLevel,'MINIMAL');assert.ok(!('tools' in w));assert.equal(JSON.parse(w.contents[0].parts[0].text).request,'Make a space groove');
  return quota?Response.json({}, {status:429}):Response.json({candidates:[{content:{parts:[{thought:true,text:'not visible'},{text:json([{op:'tempo',n:124}])}]}}]});
 }});
 let origin;const server=createServer((req,res)=>adapter(req,res,origin));await new Promise(r=>server.listen(0,'127.0.0.1',r));origin=`http://127.0.0.1:${server.address().port}`;
 try{
  const body=requestText('Make a space groove',createState());const doFetch=(o,request=body)=>fetch(origin,{method:'POST',headers:{origin:o,'content-type':'application/json'},body:request});
  assert.equal((await doFetch('https://example.com')).status,403);assert.equal(call,0);
  assert.equal((await doFetch(origin,'x'.repeat(3201))).status,413);assert.equal(call,0);
  const success=await (await doFetch(origin)).text();assert.ok(!success.includes(sentinel));assert.ok(!success.includes('not visible'));assert.equal(decodePlan(JSON.parse(success).raw,createState()).ok,true);assert.equal(call,1);
  quota=true;const limited=await doFetch(origin);assert.equal(limited.status,429);assert.equal(call,2);
 }finally{await new Promise(r=>server.close(r));}
});
