import {applyBatch,interpret,vocalIntent} from './performance.mjs';
import {defaultDrums} from './actions.mjs';
import {CH} from './chords.mjs';

const CAP=Object.freeze({
  vocal:'Hum mode keeps notes, not a voice recording. This studio cannot convert a voice into another singer or generate sung lyrics. Use Record vocal take to keep your own sung audio, or Vocal chop for the captured melody with “ah” samples.',
  noHook:'Hum a melody first. Tap Hum manually, then Finish hum, then apply Vocal chop.',
  ambiguous:'Which part should change: keys, bass, drums, hook or scene? Name the part or use a shortcut.',
  unknown:'Direct controls can change the band, tempo, hook instrument and 3D scene. Use a shortcut, or enable the optional composer for less literal requests.',
  scope:'Play, pause, export, undo or redo separately from a new edit. Nothing applied.'
});
const lockTerms={bass:'bass',drums:'(?:drums?|kick)',keys:'(?:keys?|chords?|harmony)',melody:'(?:hook|melody)',vocal:'(?:vocal take|recorded take|sung take)',perc:'(?:percussion|tambourine)',scene:'(?:scene|lighting|color|palette)',motion:'(?:camera|motion|visuals?)',tempo:'(?:tempo|bpm)'};
const normalize=text=>text.toLowerCase().replace(/[’']/g,'').replace(/\b(?:low|lower|bottom) end\b/g,'bass').replace(/\b(?:keyboards?|keyboardist)\b/g,'keys').replace(/\bdrummer\b/g,'drums').replace(/\bbassist\b/g,'bass').replace(/\bwithout\s+(?:touching|changing|moving)\b/g,', keep');
const parts=text=>normalize(text).split(/\s*(?:,(?!\s*\d)|;|\band then\b|\band\b(?!\s*\d)|\bthen\b|\bbut\b)\s*/).map(s=>s.trim()).filter(Boolean);
const keepStart=/^(?:please )?(?:keep|leave|preserve|dont (?:touch|change)|do not (?:touch|change))\b/;
export const actionTarget=a=>a.layer||(a.type.startsWith('rhythm.')?'drums':a.type.startsWith('vocal.')?'vocal':a.type==='visual.motion'?'motion':/^(keys|harmony)\./.test(a.type)?'keys':a.type.startsWith('hook.')?'melody':a.type.startsWith('visual.')?'scene':a.type.startsWith('tempo.')?'tempo':null);
export const conflictsWithLock=(a,locks)=>locks.includes(actionTarget(a))||(a.type==='rhythm.swing'&&locks.some(l=>['bass','keys','melody','perc'].includes(l)));
export function protectedTargets(request){
 const locks=new Set();let carry=false;
 for(const c of parts(request)){
  const explicit=keepStart.test(c),continuation=carry&&/^(?:the )?(?:bass|drums?|keys?|hook|melody|tambourine|percussion|scene|lighting|tempo|bpm)(?: (?:as is|unchanged|the same|alone))?$/.test(c);
  if(!explicit&&!continuation){carry=false;continue;}
  carry=true;
  if(/\b(?:vocals|vocal parts)\b/.test(c)){locks.add('vocal');locks.add('melody');}
  for(const [key,term] of Object.entries(lockTerms))if(new RegExp(`\\b${term}\\b`).test(c))locks.add(key);
 }
 return [...locks];
}
const result=(kind,reason,actions=[],extra={})=>({kind,reason,actions,...extra});
const voicings=state=>{
 const [a,b]=state.prog.map(chord=>CH[chord]);
 return [a.slice(),[a[0],a[2],a[3],a[1]+12],b.slice(),[b[0],b[2],b[3],b[1]+12]];
};
function decodeClause(text,state,target){
 const unsupported=(reason)=>result('unsupported',reason);
 if(/^(?:please )?(?:undo(?: (?:that|(?:the |my )?last (?:studio )?(?:change|edit)))?|(?:revert|take back) (?:that|(?:the |my )?last (?:change|edit)))[.!?]*$/.test(text))return result('history','',[],{direction:'undo'});
 if(/^(?:please )?(?:redo(?: (?:that|(?:the |my )?last (?:change|edit)))?|restore (?:that|(?:the |my )?last edit))[.!?]*$/.test(text))return result('history','',[],{direction:'redo'});
 if(/\b(?:midi|mp3|whole jam|entire session|share to|publish|export video)\b/.test(text)&&/\b(?:save|bounce|export|download|share|publish)\b/.test(text))return unsupported('I can export an exact four-bar WAV mix or one instrument WAV, not MIDI, MP3, the whole jam, or video.');
 if(/\b(?:export|bounce|save|download)\b/.test(text)&&/\b(?:all (?:the )?stems|stem pack|zip (?:of |with )?(?:the )?stems|stems as (?:a )?zip)\b/.test(text))return result('export','Download a ZIP of aligned stems.',[],{pack:true});
 if(/\b(?:export|bounce|save|download)\b/.test(text)&&/\b(?:stems?|isolated|soloed)\b/.test(text)){
  const names={drums:'drums',kick:'drums',bass:'bass',keys:'keys',hook:'melody',tambourine:'perc',percussion:'perc',vocal:'vocal'};
  const matches=[...new Set((text.match(/\b(?:drums|kick|bass|keys|hook|tambourine|percussion|vocal)\b/g)||[]).map(k=>names[k]))];
  if(matches.length!==1)return result('clarify','Which stem should I export? Choose drums, bass, keys, hook, tambourine or vocal take, or say “download all stems” for a ZIP.');
  return result('export','Download one four-bar instrument WAV.',[],{stem:matches[0],exact:true});
 }
 if(/\b(?:export|bounce|save|download)\b/.test(text)&&/\b(?:loop|groove|wav|mix)\b/.test(text))return result('export','Download the current four-bar stereo WAV.',[],{exact:/\b(?:exact|seamless|loop[- ]ready)\b/.test(text)});
 if(/\b(?:audio|track|song|video) (?:i |you )?(?:linked|uploaded|attached|sent)|\b(?:copy|recreate|match) .{0,30}(?:reference|artist|song|audio)\b|https?:\/\//.test(text))return unsupported('I cannot open or recreate reference audio. Describe the quality you want, like a darker keys tone or a brighter stadium.');
 if(/\b(?:two|three|four|[2-9]) (?:bars?|beats?) from now|\bat bar \d|\bafter (?:two|three|four|[2-9]) (?:bars?|beats?)\b/.test(text))return unsupported('I can place an edit on the next beat, bar or loop, not schedule it several bars out. Repeat the edit when you want it to land.');
 if(/\b(?:triplet swing|triplet hats|triplets|groove template|seven[- ]eight|7\/8|time signature|odd meter|polyrhythm)\b/.test(text))return unsupported('The studio can swing its 16th-note grid, but it cannot change meter or independently layer triplets or polyrhythms.');
 if(/\b(?:swing|straighten (?:the )?(?:beat|drums|groove)|straight (?:beat|timing|groove)|shuffle (?:the )?(?:beat|drums|groove))\b/.test(text)){
  const level=/\b(\d{1,3})\s*(?:%|percent)/.exec(text);
  const percent=level?Number(level[1]):/\b(?:straight(?:en)?|no swing|remove swing|turn off swing)\b/.test(text)?50:/\b(?:less|reduce|lower)\b/.test(text)?Math.max(50,state.swing-5):/\b(?:more|increase|raise|extra|strong)\b/.test(text)?Math.min(75,state.swing+5):60;
  return result('ready','',[{type:'rhythm.swing',percent}],{target:'drums'});
 }
 if(/\b(?:reset|restore|default)\b/.test(text)&&/\b(?:drums?|beat|drum pattern)\b/.test(text))return result('ready','',Object.entries(defaultDrums).map(([instrument,steps])=>({type:'rhythm.steps',instrument,steps:[...steps]})),{target:'drums'});
 const drum=text.match(/\b(kicks?|snare|claps?|(?:hi[- ]?)?hats?)\b/)?.[1];
 if(drum&&/\b(?:steps?|beats?|offbeats?|backbeat|every|clear|remove|mute)\b/.test(text)){
  if(/\bclaps?\b/.test(drum))return unsupported('The kit has kick, snare and hats but no separate clap sound.');
  if(/\b(?:every|offbeats?|backbeat|clear|remove|mute|steps?|beats?)\b/.test(text)){
   const instrument=drum.startsWith('kick')?'kick':drum==='snare'?'snare':'hat';
   const numbered=/\b(steps?|beats?)\s+([\d,\s/]+(?:and\s+\d+)?)[.!?]*$/.exec(text);
   let steps=numbered?[...numbered[2].matchAll(/\d+/g)].map(m=>Number(m[0])).map(n=>numbered[1].startsWith('beat')?n>=1&&n<=4?(n-1)*4:16:n-1):null;
   if(/\b(?:clear|remove|mute)\b/.test(text)&&!numbered)steps=[];
   if(!steps&&/\boffbeats?\b/.test(text))steps=[2,6,10,14];
   if(!steps&&/\bbackbeat\b/.test(text))steps=[4,12];
   if(!steps&&/\bevery (?:sixteenth|16th)\b/.test(text))steps=Array.from({length:16},(_,i)=>i);
   if(!steps&&/\bevery (?:eighth|8th)\b/.test(text))steps=[0,2,4,6,8,10,12,14];
   if(!steps&&/\bevery (?:quarter|beat|quarter note)\b/.test(text))steps=[0,4,8,12];
   if(steps){steps=[...new Set(steps)].sort((a,b)=>a-b);return result('ready','',[{type:'rhythm.steps',instrument,steps}],{target:'drums'});}
   return result('clarify','Name steps 1 to 16 or beats 1 to 4, for example “kick on steps 1, 7, 9, 15.”');
  }
 }
 if(/\b(?:record|capture|import|upload|add)\b/.test(text)&&/\b(?:vocal take|record my voice|my singing|my actual voice|singing take)\b/.test(text)&&! /\b(?:convert|transform|clone|lyrics)\b/.test(text))return result('needs_input','Choose Record vocal take or Import vocal audio. Your audio stays on this device; this prompt does not start the mic.');
 if(/\b(?:vocal take|recorded take|sung take|actual take)\b/.test(text)&&/\b(?:play|hear|unmute|mute|disable|brighten|darken|warm|brighter|clearer|natural|crisper)\b/.test(text)&&! /\b(?:solo|isolate|just|only)\b/.test(text)){
  if(!state.hasVocal)return result('needs_input','Record or import a vocal take first. A hummed hook stores notes only.');
  const tone=/\b(?:brighten|brighter|clearer|crisper)\b/.test(text)?'bright':/\b(?:darken|warm)\b/.test(text)?'warm':/\bnatural\b/.test(text)?'natural':null;
  return result('ready','',tone?[{type:'vocal.tone',tone}]:[{type:'layer.set',layer:'vocal',enabled:!/\b(?:mute|disable)\b/.test(text)}],{target:'vocal'});
 }
 if(/\b(?:left|right) (?:speaker|channel)|\b(?:pan|sidechain|reverb|compression|delay plugin|stereo spread)\b/.test(text))return unsupported('This studio can set track levels, not pan or add mixing effects. Name a layer and a volume percentage.');
 if(/\b(?:record|capture|start humming)\b/.test(text)&&/\b(?:hum(?:med|ming)?|melody|tune)\b/.test(text)&&!/\b(?:recorded|convert|play|make)\b/.test(text))return result('needs_input','Tap Hum manually or Hands-free hum to start a private capture. This prompt does not open your microphone.');
 if(/\b(?:get|start|kick off) (?:the |a )?groove (?:going|started)\b|\bstart (?:a )?groove\b/.test(text))return result('transport','',[],{transport:'play'});
 const layer=/\b(only|just|solo) (?:the )?(drums?|kick|bass|keys|tambourine|hook|melody|vocal take)\b/.exec(text);
 if(layer&&/\b(?:solo|hear|isolate|only play)\b/.test(text)){
  const lane={drum:'drums',drums:'drums',kick:'drums',bass:'bass',keys:'keys',tambourine:'perc',hook:'melody',melody:'melody','vocal take':'vocal'}[layer[2]];
  return result('ready','',Object.keys(state.enabled).filter(k=>state.enabled[k]!== (k===lane)).map(k=>({type:'layer.set',layer:k,enabled:k===lane})),{target:lane});
 }
 const lane=/\b(?:bass|drums?|kick|keys|tambourine|percussion|hook|melody|vocal take)\b/.exec(text)?.[0];
 const tracked={drum:'drums',drums:'drums',kick:'drums',bass:'bass',keys:'keys',tambourine:'perc',percussion:'perc',hook:'melody',melody:'melody','vocal take':'vocal'}[lane];
 const level=/\b(\d{1,3})\s*(?:%|percent)/.exec(text);
 if(tracked&&((level&&/\b(?:volume|level|louder|quieter)\b/.test(text))||/\b(?:a little |slightly )?(?:louder|quieter)\b/.test(text))){
  const n=level?Number(level[1]):Math.max(0,Math.min(150,state.mix[tracked]+(/\bquieter\b/.test(text)?-15:15)));
  return result('ready','',[{type:'layer.gain',layer:tracked,percent:n}],{target:tracked});
 }
 if(/\b(?:hook|melody)\b/.test(text)&&/\b(?:octave|transpose)\b/.test(text)){
  const hook=state.pending||state.hook;if(!hook.length)return result('needs_input','Hum a melody before transposing the hook.');
  const direction=/\b(up|higher|raise)\b/.test(text)?12:/\b(down|lower|drop)\b/.test(text)?-12:0;
  if(!direction)return result('clarify','Should the hook go up or down an octave?');
  return result('ready','',[{type:'hook.replace',notes:hook.map(note=>({...note,n:note.n+direction}))}],{target:'melody'});
 }
 if(/\bfour[- ]on[- ]the[- ]floor\b/.test(text))return result('ready','',[{type:'rhythm.steps',instrument:'kick',steps:[0,4,8,12]}],{target:'drums'});
 if(/\b(?:camera|scene motion)\b/.test(text)&&/\b(?:drift|faster|slower|slowly|smooth|still|freeze)\b/.test(text)){
  const motion=/\b(?:still|freeze)\b/.test(text)?0:/\b(?:slower|slowly|smooth)\b/.test(text)?Math.max(0,state.cameraMotion-.35):Math.min(2,state.cameraMotion+.35);
  return result('ready','',[{type:'visual.motion',motion}],{target:'scene'});
 }
 const colors={pink:[242,98,180],amber:[255,167,52],blue:[82,167,255],red:[236,71,80],purple:[164,94,236],gold:[255,194,70]};
 const color=/\b(pink|amber|blue|red|purple|gold)\b/.exec(text)?.[1],name=/\b(tunnel|stadium|orbit)\b/.exec(text)?.[1];
 if(color&&(name||/\b(?:lights?|lighting|scene|stage|palette)\b/.test(text)))return result('ready','',[{type:'visual.style',scene:name||state.scene,rgb:colors[color],motion:state.visualStyle?.motion??1}],{target:'scene'});
 const vocal=vocalIntent(text)||(/\b(?:vocal chop|recorded vowel sample)\b/.test(text)?'sample':null);
 if(vocal==='conversion'||/\b(?:sing (?:the |these |my |actual )?(?:words|lyrics)|(?:perform|write) .{0,20}lyrics|write (?:the |some )?lyrics|clone .{0,25}voice|convert .{0,30}(?:voice|vocals?))\b/.test(text))return result('unsupported',CAP.vocal);
 if(vocal==='sample')return !state.hook.length&&!state.pending?.length?result('needs_input',CAP.noHook):result('ready','', [{type:'patch.set',layer:'melody',patch:'vocal chop'}],{target:'melody'});
 if(vocal==='compound')return result('clarify',CAP.ambiguous);
 if(/\b(?:new|generate|write|compose|give me|invent|make)\b/.test(text)&&/\b(?:lead line|melody|motif|hook)\b/.test(text)&&! /\b(?:my|existing|captured|recorded|vocals?|lyrics?|clone|play|mute|remove|organ|bell|saw|pluck|octave|transpose|bpm|tempo)\b/.test(text)){
  const feel=/\b(?:sparse|simple|breathing|slow)\b/.test(text)?'sparse':/\b(?:busy|quick|bouncy|fast|syncopated)\b/.test(text)?'bouncy':'default';
  const rhythms={sparse:[0,10],bouncy:[0,3,6,10,13],default:[0,4,7,12]},patterns=[[0,1,2,3,2],[2,1,0,2,3],[0,2,3,1,2],[3,2,1,0,0]];
  const notes=[];for(let bar=0;bar<4;bar++){const chord=state.voicings?.[bar]||CH[state.prog[Math.floor(bar/2)]];const tones=[...new Set(chord.map(n=>60+(n%12)))].sort((a,b)=>a-b);for(const [j,at] of rhythms[feel].entries()){const next=rhythms[feel][j+1]??16;notes.push({at:bar*16+at,n:tones[patterns[bar][j]%tones.length],len:Math.min(feel==='sparse'?6:3,next-at)});}}
  return result('ready','A new four-bar hook using notes from the current chords.',[{type:'hook.replace',notes}],{target:'melody'});
 }
 if(/\b(?:new|generate|write|some|give me)\b/.test(text)&&/\b(?:chords?|harmony)\b/.test(text)&&!/\b(?:organ|piano|mute|disable|off)\b/.test(text)){
  // A local harmony idea stays in the current progression and deliberately leaves bass untouched.
  const edits=[{type:'harmony.voicings',bars:voicings(state)}];if(!state.enabled.keys)edits.push({type:'layer.set',layer:'keys',enabled:true});
  return result('ready','Four-bar keys variation in the current progression.',edits,{target:'keys'});
 }
 if(/\b(?:make (?:it|this) (?:different|better|lighter|heavier|warmer|smoother)|change it)\b/.test(text)&&!target)return result('clarify',CAP.ambiguous);
 const x=interpret(text.replace(/\bmore mellow\b/g,'mellower').replace(/\bmore bright\b/g,'brighter').replace(/\bmore dark\b/g,'darker'),{target,bpm:state.bpm});
 if(x?.transport)return result('transport','',[],{transport:x.transport});
 if(!x)return result('unknown',CAP.unknown);
 return result('ready','',x.actions,{target:x.target});
}
export function planPrompt(raw,{state,target=null}){
 const text=String(raw).trim();if(!text||text.length>500)return result('clarify','Enter a music or scene request under 500 characters.');
 const clauses=parts(text);if(clauses.length>8)return result('clarify','Split this into up to eight short edits.');
 const actions=[],misses=[],types=new Set(),locks=protectedTargets(text);let current=target,carry=false,recognized=0,hold=false;
 const draft=structuredClone(state);
 for(const clause of clauses){
  const explicit=keepStart.test(clause),continued=carry&&/^(?:the )?(?:bass|drums?|keys?|hook|melody|tambourine|percussion|scene|lighting|tempo|bpm)(?: (?:as is|unchanged|the same|alone))?$/.test(clause);
  if(explicit||continued){
   if(explicit&&!Object.values(lockTerms).some(term=>new RegExp(`\\b${term}\\b`).test(clause))&&!/\b(?:everything else|the rest|other parts|other tracks|vocals|vocal parts)\b/.test(clause)){misses.push('Which part should stay the same? Nothing applied.');hold=true;}
   carry=true;continue;
  }
  carry=false;
  const p=decodeClause(clause,draft,current);
  if(p.kind==='transport'||p.kind==='export'||p.kind==='history'){if(clauses.length===1)return p;misses.push(CAP.scope);hold=true;continue;}
  if(p.kind!=='ready'){types.add(p.kind);misses.push(p.reason);if(p.kind==='clarify')hold=true;continue;}
  recognized++;
  for(let action of p.actions){
   if(action.type==='harmony.set'&&locks.includes('bass')){const [a,b]=action.chords.map(n=>CH[n]);action={type:'harmony.voicings',bars:[a,a,b,b]};}
   if(conflictsWithLock(action,locks)){misses.push('The request both changes and keeps the same part. Name what should stay.');hold=true;continue;}
   const check=applyBatch(draft,[action]);if(!check.ok){misses.push(check.error);hold=true;continue;}
   actions.push(action);
  }
  current=p.target||current;
 }
 const reason=[...new Set(misses)].join(' '), extra={target:current,locks};
 if(hold)return result('clarify',reason,[],extra);
 if(actions.length>8)return result('clarify','That results in more than eight edits. Split the request.',[],extra);
 if(misses.length&&actions.length)return result('partial',reason,actions,extra);
 if(actions.length)return result('ready','',actions,extra);
 if(misses.length){const kind=types.has('unsupported')?'unsupported':types.has('needs_input')?'needs_input':'unknown';return result(kind,reason,[],extra);}
 return result('clarify',recognized?CAP.ambiguous:'Name at least one change to make.',[],extra);
}
