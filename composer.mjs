import {applyBatch} from './performance.mjs';

const notes={type:'array',items:{type:'integer'}};
const num={type:'number'},str={type:'string'};
const variant=(op,properties)=>({type:'object',properties:{op:{type:'string',enum:[op]},...properties},required:['op',...Object.keys(properties)],additionalProperties:false});
export const schema={type:'object',properties:{summary:str,edits:{type:'array',items:{anyOf:[
 variant('tempo',{n:num}),variant('density',{n:num}),variant('layer',{target:str,value:{type:'string',enum:['on','off']}}),variant('patch',{target:str,value:str}),variant('tone',{value:{type:'string',enum:['dark','neutral','bright']}}),variant('harmony',{a:notes,b:notes,c:notes,d:notes}),variant('melody',{a:notes,b:notes,c:notes}),variant('visual',{value:{type:'string',enum:['tunnel','stadium','orbit']},a:notes,n:num})]
 }}},required:['summary','edits'],additionalProperties:false};
export const composerRules=`You compose live music and stage design. Interpret creative direction, not keywords. Return JSON with summary (one short plain English sentence) and edits (0-8 objects). Preserve unmentioned tracks and all explicit locks. Never stop playback. If not possible, explain and use no edits. New musical and visual ideas are welcome within these playable controls:
- tempo n=65..170.
- layer target=drums,bass,keys,perc,melody; value=on or off.
- patch target=bass with value=warm,acid,octave; keys with electric piano,organ,pad; melody with pluck,bell,saw.
- tone value=dark,neutral,bright (keys only).
- harmony a,b,c,d: one MIDI voicing array per bar, 2-5 ascending notes between 42 and 76. Provide all four. Custom harmony changes keys only. Bass keeps its existing root pattern unless a separate bass control is requested.
- melody a=16th-note onset positions (0..63, strictly increasing), b=MIDI pitches (40..88), c=durations (1..64 within loop). Equal array lengths; 1-16 notes. Generate new pitches and rhythm rather than describing them.
- density n=0.5..1.5 for scene geometry detail.
- visual value=tunnel,stadium,orbit; a=three RGB integers 0..255 for custom accent, n=motion intensity 0..2. Customize the atmosphere, not just the scene name.
Examples: {"summary":"Amber lights over the stadium.","edits":[{"op":"visual","value":"stadium","a":[255,133,59],"n":0.6}]}.
Use edits for the last request as a musical collaborator. Output only the JSON object, no markdown.`;
const allowed={density:['op','n'],tempo:['op','n'],layer:['op','target','value'],patch:['op','target','value'],tone:['op','value'],harmony:['op','a','b','c','d'],melody:['op','a','b','c'],visual:['op','value','a','n']};
export function requestText(text,state,previous=''){
 const ctx={bpm:state.bpm,layers:state.enabled,keys:state.keys,bass:state.bass,lead:state.lead,tone:state.tone,harmony:state.voicings||state.prog,scene:state.scene,density:state.density};
 return JSON.stringify({studio:ctx,lastApplied:previous.slice(0,180),request:text.trim().slice(0,500)});
}
export function decodePlan(raw,state,request=''){
 try{
  const p=JSON.parse(raw);if(!p||typeof p.summary!=='string'||!p.summary.trim()||p.summary.length>180||!Array.isArray(p.edits)||p.edits.length>8||Object.keys(p).length!==2)throw Error();
  const actions=p.edits.map(e=>{
   if(!e||!Object.hasOwn(allowed,e.op)||Object.keys(e).length!==allowed[e.op].length||!allowed[e.op].every(k=>Object.hasOwn(e,k)))throw Error();
   switch(e.op){
    case 'density':return {type:'visual.density',density:e.n};
    case 'tempo':return {type:'tempo.set',bpm:e.n};
    case 'layer':if(!['on','off'].includes(e.value))throw Error();return {type:'layer.set',layer:e.target,enabled:e.value==='on'};
    case 'patch':return {type:'patch.set',layer:e.target,patch:e.value};
    case 'tone':return {type:'keys.tone',tone:e.value};
    case 'harmony':return {type:'harmony.voicings',bars:[e.a,e.b,e.c,e.d]};
    case 'melody':if(!Array.isArray(e.a)||!Array.isArray(e.b)||!Array.isArray(e.c)||e.a.length>16||e.a.length!==e.b.length||e.a.length!==e.c.length)throw Error();return {type:'hook.replace',notes:e.a.map((at,i)=>({at,n:e.b[i],len:e.c[i]}))};
    case 'visual':return {type:'visual.style',scene:e.value,rgb:e.a,motion:e.n};
   }
   throw Error();
  });
  // Guard explicit instrument preservation independently of what the model says it kept.
  const terms={bass:'bass',drums:'(?:drums?|kick)',keys:'(?:keys?|chords?|harmony)',melody:'(?:melody|hook)',perc:'(?:percussion|tambourine)'};
  const lock=new Set();for(const clause of request.toLowerCase().replace(/[’']/g,'').split(/[,.;]|\band\b|\bbut\b/)){
   if(!/\b(?:keep|leave|dont touch|do not touch|dont change|do not change|preserve)\b/.test(clause))continue;
   for(const [layer,term] of Object.entries(terms))if(new RegExp(`\\b${term}\\b`).test(clause))lock.add(layer);
  }
  if(actions.some(a=>lock.has(a.layer||(a.type.startsWith('keys.')||a.type.startsWith('harmony.')?'keys':a.type.startsWith('hook.')?'melody':null))))return {ok:false,error:'The model tried to change a track you asked to keep. Nothing changed.'};
  if(actions.length&&!applyBatch(structuredClone(state),actions).ok)throw Error();
  return {ok:true,summary:p.summary.trim(),actions};
 }catch{return {ok:false,error:'The model returned an invalid edit. Nothing changed.'};}
}
