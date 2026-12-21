import {applyAction} from './actions.mjs';
import {CH} from './chords.mjs';

// Finite studio vocabulary; phrases produce data, never code. Pronouns inherit the last edited target.
export function interpret(raw, {target=null,bpm=122}={}) {
 const s=String(raw).toLowerCase().replace(/[’']/g,'').replace(/[.!?]+$/,'').trim();
 if(!s||s.length>360)return null;
 if(/^(?:please )?(?:play(?: (?:the )?groove)?|start(?: playing| the groove)?)$/.test(s))return {transport:'play'};
 if(/^(?:please )?(?:stop|pause)(?: playing| (?:the )?groove)?$/.test(s))return {transport:'stop'};
 const actions=[], preserved=new Set();let edited=target, clauseCount=0;
 const layerOf=x=>/\b(tambourine|percussion)\b/.test(x)?'perc':/\b(drums?|kick|beat)\b/.test(x)?'drums':/\bbass\b/.test(x)?'bass':/\b(hook|melody|lead|pluck|bell)\b/.test(x)?'melody':/\b(chords?|keys?|organ|piano|pad|harmony)\b/.test(x)?'keys':null;
 const add=(action,focus)=>{actions.push(action);if(focus)edited=focus;};
 for(const bit of s.split(/\s*(?:[,;]|\band then\b|\bthen\b|\band\b|\bbut\b)\s*/).filter(Boolean)){
  const c=bit.trim(), layer=layerOf(c), focus=layer||(/\b(it|them|that)\b/.test(c)?edited:null);
  if(++clauseCount>8)return null;
  if(/^\s*(?:please )?(?:keep|leave|dont change|do not change)\b/.test(c)&&focus){preserved.add(focus);continue;}
  const num=c.match(/\b(\d{2,3})\b/);
  if((/\b(bpm|tempo|speed)\b/.test(c)||/^\d+$/.test(c))&&num){bpm=Number(num[1]);add({type:'tempo.set',bpm});continue;}
  if(/\b(slow(?: .{0,12})? down|slower|lower tempo)\b/.test(c)){bpm=Math.max(65,bpm-5);add({type:'tempo.set',bpm});continue;}
  if(/\b(speed(?: .{0,12})? up|faster|raise tempo)\b/.test(c)){bpm=Math.min(170,bpm+5);add({type:'tempo.set',bpm});continue;}
  const sc=c.match(/\b(stadium|tunnel|orbit)\b/)?.[1], pal=c.match(/\b(neon|ice|sunset)\b/)?.[1];
  if(sc||pal){if(sc)add({type:'visual.scene',scene:sc},'scene');if(pal)add({type:'visual.palette',palette:pal},'scene');continue;}
  const chords=c.match(/\b(?:dm7|am7|em7|gm7|cm7|bb|ab|f|g|c)\b/g);
  if(chords?.length===2&&/\b(to|progression|chords)\b/.test(c)){add({type:'harmony.set',chords:chords.map(n=>n[0].toUpperCase()+n.slice(1))},'keys');continue;}
  if(!focus||focus==='scene')return null;
  if(/\b(mute|remove|drop|disable|off)\b/.test(c)&&!/\bunmute\b/.test(c)){add({type:'layer.set',layer:focus,enabled:false},focus);continue;}
  if(focus==='keys'&&/\b(darker|softer|mellower|brighter|sharper)\b/.test(c)){add({type:'keys.tone',tone:/\b(darker|softer|mellower)\b/.test(c)?'dark':'bright'},focus);continue;}
  const value=c.split(/\b(?:for|to|with|into)\b/).at(-1);
  const patch=(focus==='keys'?value.match(/\b(organ|electric piano|piano|pad)\b/):focus==='bass'?value.match(/\b(warm|acid|octave)\b/):focus==='melody'?value.match(/\b(pluck|bell|saw)\b/):null)?.[1];
  if(patch){add({type:'patch.set',layer:focus,patch:patch==='piano'?'electric piano':patch},focus);continue;}
  if(/\b(add|unmute|enable|bring|layer|with|put|turn|give|play|start|want|on)\b/.test(c)||/^(drums|bass|keys|tambourine|hook)$/.test(c)){add({type:'layer.set',layer:focus,enabled:true},focus);continue;}
  return null;
 }
 if(!actions.length||actions.length>8)return null;
 // Explicit preservation takes precedence, regardless of clause order or aliases.
 const editTarget=x=>x.layer||(/^(keys|harmony)\./.test(x.type)?'keys':x.type.startsWith('visual.')?'scene':null);
 if(actions.some(x=>preserved.has(editTarget(x))))return null;
 if(preserved.has('bass'))for(let i=0;i<actions.length;i++)if(actions[i].type==='harmony.set'){
  const [a,b]=actions[i].chords.map(name=>CH[name]);
  if(!a||!b)return null;
  actions[i]={type:'harmony.voicings',bars:[a,a,b,b]};
 }
 return {actions,target:edited};
}

export function applyBatch(state, actions, options){
 if(!Array.isArray(actions)||!actions.length||actions.length>8)return {ok:false,error:'Expected 1 to 8 studio edits.'};
 const draft=structuredClone(state), messages=[];
 for(const action of actions){const result=applyAction(draft,action,options);if(!result.ok)return result;messages.push(result.message);}
 Object.assign(state,draft);return {ok:true,message:messages.join(' ')};
}

/** Identify a request about the captured melody, not a generic change to keys or tempo. */
export function vocalIntent(raw){
 const text=String(raw).toLowerCase().replace(/[’']/g,'');
 if(!/\b(?:hum(?:med|ming)?|hook|melody|take|recording|notes)\b/.test(text)||!/(?:\bvocal(?:s)?\b|\bvoice\b|\bvowel\b|\bsinging\b|\bsing\b|\bsung\b|\blyrics?\b)/.test(text))return null;
 if(/\b(?:lyrics?|words|clone|impersonate|convert|original voice|same voice|my voice|actual recording|raw recording|vocal remover|remove vocals)\b/.test(text))return 'conversion';
 if(/\b(?:and|then)\s+(?:add|remove|mute|drop|make|set|change|switch|turn|speed|slow|keep)\b/.test(text))return 'compound';
 return 'sample';
}
