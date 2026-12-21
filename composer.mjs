import {applyBatch} from './performance.mjs';
import {conflictsWithLock, protectedTargets} from './prompting.mjs';

const notes={type:'array',items:{type:'integer'}};
const num={type:'number'},str={type:'string'};
const variant=(op,properties)=>({type:'object',properties:{op:{type:'string',enum:[op]},...properties},required:['op',...Object.keys(properties)],additionalProperties:false});
export const schema={type:'object',properties:{outcome:{type:'string',enum:['ready','clarify','unsupported','partial']},summary:str,edits:{type:'array',items:{anyOf:[
 variant('tempo',{n:num}),variant('swing',{n:num}),variant('drums',{target:str,a:notes}),variant('vocalTone',{value:{type:'string',enum:['natural','bright','warm']}}),variant('density',{n:num}),variant('motion',{n:num}),variant('level',{target:str,n:num}),variant('layer',{target:str,value:{type:'string',enum:['on','off']}}),variant('patch',{target:str,value:str}),variant('tone',{value:{type:'string',enum:['dark','neutral','bright']}}),variant('harmony',{a:notes,b:notes,c:notes,d:notes}),variant('melody',{a:notes,b:notes,c:notes}),variant('visual',{value:{type:'string',enum:['tunnel','stadium','orbit']},a:notes,n:num})]
 }}},required:['outcome','summary','edits'],additionalProperties:false};
export const composerRules=`You compose live music and stage design. Interpret creative direction, not keywords. Return JSON with outcome (ready, clarify, unsupported, or partial), summary (one short plain English sentence), and edits (0-8 objects). ready requires one or more complete, valid edits. If the target is ambiguous or nothing is supported, return clarify or unsupported and no edits; for a separable unsupported part return partial with the supported edits and name what is missing. The app asks before applying partial edits. Preserve unmentioned tracks and explicit locks. Never stop playback. New musical and visual ideas are welcome within these playable controls:
- tempo n=65..170. Swing n=50..75 on the whole grid, never when another part's timing is protected.
- drums target=kick,snare,hat; a=sorted unique zero-based steps 0..15 for the repeating one-bar pattern. Enabling swing does not program the drum hits.
- vocalTone value=natural,bright,warm only if hasVocal. This is EQ on the user's local take, not cloning, voice replacement, auto-tuning or generated lyrics.
- layer target=drums,bass,keys,perc,melody,vocal; value=on or off.
- patch target=bass with value=warm,acid,octave; keys with electric piano,organ,pad; melody with pluck,bell,saw, or vocal chop only if hookNotes is positive. Vocal chop replays a recorded vowel sample, not a voice conversion or lyrics.
- tone value=dark,neutral,bright (keys only).
- harmony a,b,c,d: one MIDI voicing array per bar, 2-5 ascending notes between 42 and 76. Provide all four. Custom harmony changes keys only. Bass keeps its existing root pattern unless a separate bass control is requested.
- melody a=16th-note onset positions (0..63, strictly increasing), b=MIDI pitches (40..88), c=durations (1..64 within loop). Equal array lengths; 1-16 notes. Generate new pitches and rhythm rather than describing them.
- density n=0.5..1.5 for scene geometry detail; motion n=0..2 for camera only.
- level target=drums,bass,keys,perc,melody,vocal and n=0..150 level percent; level does not mute or turn on a layer.
- visual value=tunnel,stadium,orbit; a=three RGB integers 0..255 for custom accent, n=motion intensity 0..2. Customize the atmosphere, not just the scene name.
Examples: {"outcome":"ready","summary":"Amber lights over the stadium.","edits":[{"op":"visual","value":"stadium","a":[255,133,59],"n":0.6}]}.
Use edits for the last request as a musical collaborator. Output only the JSON object, no markdown.`;
const allowed={swing:['op','n'],drums:['op','target','a'],vocalTone:['op','value'],motion:['op','n'],level:['op','target','n'],density:['op','n'],tempo:['op','n'],layer:['op','target','value'],patch:['op','target','value'],tone:['op','value'],harmony:['op','a','b','c','d'],melody:['op','a','b','c'],visual:['op','value','a','n']};
export function requestText(text,state,previous=''){
 const ctx={bpm:state.bpm,swing:state.swing,drumPattern:state.drumPattern,hasVocal:state.hasVocal,layers:state.enabled,keys:state.keys,bass:state.bass,lead:state.lead,tone:state.tone,harmony:state.voicings||state.prog,scene:state.scene,density:state.density,cameraMotion:state.cameraMotion,mix:state.mix,hookNotes:state.pending?.length||state.hook.length};
 return JSON.stringify({studio:ctx,lastApplied:previous.slice(0,180),request:text.trim().slice(0,500)});
}
export function decodePlan(raw,state,request=''){
 try{
  const p=JSON.parse(raw);if(!p||!['ready','clarify','unsupported','partial'].includes(p.outcome)||typeof p.summary!=='string'||!p.summary.trim()||p.summary.length>180||!Array.isArray(p.edits)||p.edits.length>8||Object.keys(p).length!==3)throw Error();
  const actions=p.edits.map(e=>{
   if(!e||!Object.hasOwn(allowed,e.op)||Object.keys(e).length!==allowed[e.op].length||!allowed[e.op].every(k=>Object.hasOwn(e,k)))throw Error();
   switch(e.op){
    case 'swing':return {type:'rhythm.swing',percent:e.n};
    case 'drums':return {type:'rhythm.steps',instrument:e.target,steps:e.a};
    case 'vocalTone':return {type:'vocal.tone',tone:e.value};
    case 'motion':return {type:'visual.motion',motion:e.n};
    case 'level':return {type:'layer.gain',layer:e.target,percent:e.n};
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
  const lock=protectedTargets(request);
  if(actions.some(a=>conflictsWithLock(a,lock)))return {ok:false,error:'The composer tried to change a part you asked to keep. Nothing changed.'};
  if(actions.some(a=>a.type==='patch.set'&&a.patch==='vocal chop')&&!state.pending?.length&&!state.hook.length&&!actions.some(a=>a.type==='hook.replace'))return {ok:false,error:'Vocal chop needs a melody. Hum a hook first.'};
  if((p.outcome==='ready'||p.outcome==='partial')!==Boolean(actions.length))throw Error();
  if(actions.length&&!applyBatch(structuredClone(state),actions).ok)throw Error();
  return {ok:true,kind:p.outcome,summary:p.summary.trim(),actions};
 }catch{return {ok:false,error:'The model returned an invalid edit. Nothing changed.'};}
}
