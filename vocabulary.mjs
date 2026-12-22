const knob=(field, min,max,layer)=>Object.freeze({field,min,max,layer});
export const vocabularyControls=Object.freeze({
 color:knob('color',-80,80,'keys'), edge:knob('edge',-80,80,'keys'), width:knob('width',0,100,'keys'), sparse:knob('sparse',0,100,'keys'),
 bounce:knob('bounce',0,100,'drums'), drive:knob('drive',0,100,'drums'), hatSwing:knob('hatSwing',0,100,'drums'), punch:knob('punch',0,100,'drums'), drag:knob('drag',0,100,'bass')
});
export const readVocabulary=(s,field)=>s.vocab?.[field]??0;
const entry=(axis,field,n,description)=>Object.freeze({axis,field,n,description});
export const vocabulary=Object.freeze({
 warm:entry('Tone','color',-26,'I rounded off some of the sharp edge on the keys.'),
 bright:entry('Tone','color',48,'I let more of the upper tones through on the keys.'),
 dark:entry('Tone','color',-54,'I eased back the upper tones on the keys.'),
 soft:entry('Tone','edge',-58,'I made the keys come in more gently.'),
 crisp:entry('Tone','edge',55,'I gave the keys a clearer start and a shorter tail.'),
 gritty:entry('Tone',null,0,'Changing roughness without just making it brighter needs a different sound control.'),
 tense:entry('Harmony',null,0,'This needs the director to write a new backing under the tune.'),
 settled:entry('Harmony',null,0,'This needs the director to write a place for the harmony to land.'),
 hopeful:entry('Harmony',null,0,'This needs a new musical reading, not a key preset.'),
 sad:entry('Harmony',null,0,'This needs a new musical reading, not a minor-key shortcut.'),
 floating:entry('Harmony',null,0,'This needs the director to reshape how the chords move and land.'),
 bouncy:entry('Groove','bounce',65,'I added small hat skips between the main hits. The pulse stayed put.'),
 'laid-back':entry('Groove','drag',65,'I nudged the bass just behind the beat without slowing the song.'),
 driving:entry('Groove','drive',70,'I gave the hats a stronger repeating push without changing the speed.'),
 swinging:entry('Groove','hatSwing',65,'I leaned the in-between hats later, without moving the kick or speeding up.'),
 tight:entry('Groove','drag',0,'I brought the bass closer to the beat without moving the drums.'),
 spacious:entry('Space',null,0,'Making room for another part needs the director to hear and edit the arrangement.'),
 close:entry('Space',null,0,'This needs separate control over the lead and its room sound.'),
 wide:entry('Space','width',72,'I spread the keys across the speakers while leaving the other parts alone.'),
 airy:entry('Space',null,0,'Giving the track air without boosting harshness needs a more targeted edit.'),
 dreamy:entry('Space',null,0,'This needs a more specific change to the texture or harmony.'),
 build:entry('Energy',null,0,'This needs changes over time rather than repeating one setting.'),
 lift:entry('Energy',null,0,'This needs the director to shape the entrance to a new section.'),
 punchy:entry('Energy','punch',65,'I gave the existing drum hits a firmer front without turning up the whole groove.'),
 sparse:entry('Energy','sparse',100,'I thinned out the keys and kept their main hits.'),
 big:entry('Energy',null,0,'This needs the director to choose where to add parts or weight, not just volume.')
});
const aliases=Object.freeze({warmer:'warm',brighter:'bright',darker:'dark',softer:'soft',crisper:'crisp',grittier:'gritty',tenser:'tense',sadder:'sad',bouncier:'bouncy',swing:'swinging',tighter:'tight',wider:'wide',airier:'airy',dreamier:'dreamy',punchier:'punchy',sparser:'sparse',bigger:'big','laid back':'laid-back',bounce:'bouncy',brightness:'bright',warmth:'warm'});
const token=Object.keys({...vocabulary,...aliases}).sort((a,b)=>b.length-a.length).join('|');
const layers=Object.freeze({key:'keys',keys:'keys',piano:'keys',chords:'keys',bass:'bass',drum:'drums',drums:'drums',hat:'drums',hats:'drums',beat:'drums',vocal:'vocal',vocals:'vocal',voice:'vocal',hook:'melody',melody:'melody',tambourine:'perc',groove:'all',track:'all',song:'all',it:'all',chorus:'section',verse:'section',bridge:'section',intro:'section',ending:'section'});
const layerToken=Object.keys(layers).sort((a,b)=>b.length-a.length).join('|');
const single=new RegExp(`^(?:please )?(?:try |make |give me )?(?:(?:the |my )?(?<a>${layerToken}) )?(?:more |a little )?(?<word>${token})(?: (?:on|for)? ?(?:the |my )?(?<b>${layerToken}))?$`);
const less=new RegExp(`^(?:(?:ok(?:ay)?|good|great)[,.]? )?(?:a little |a bit )?less(?: (?<word>${token}))?$`);
const toWord=x=>aliases[x]||x;
const stop=reason=>({kind:'unavailable',reason});
const label=x=>x[0].toUpperCase()+x.slice(1);
const validLayer=(s,l)=>s.enabled[l]&&s.mix[l]>0;
export function vocabularyProblem(s,term){
 const v=vocabulary[term];if(!v?.field)return v?.description||'That word is not in the vocabulary.';
 const {layer}=vocabularyControls[v.field];if(!validLayer(s,layer))return `Turn on the ${layer} at an audible level to hear this change.`;
 const hats=s.drumPattern.hat;
 if(term==='bouncy'&&[3,11].every(q=>hats.includes(q)))return 'The hat pattern already has both of those skips.';
 if(term==='driving'&&!hats.some(q=>q%4===0))return 'This move needs at least one hat on the beat.';
 if(term==='swinging'&&s.swing>=75)return 'The hats are already at the strongest swing available.';
 if(term==='swinging'&&(!hats.some(q=>q%4!==0)||hats.length<2))return 'This needs a hat on an in-between step and another hat to hear the swing.';
 if(term==='punchy'&&!s.drumPattern.kick.length&&!s.drumPattern.snare.length)return 'Add a kick or snare to hear this change.';
 if(term==='tight'&&!readVocabulary(s,'drag'))return 'The bass already sits on the grid with the drums.';
 return null;
}
function action(field,value){return {type:'vocab.set',field,value};}
function move(s,term){
 const problem=vocabularyProblem(s,term);if(problem)return stop(`${label(term)}: ${problem}`);
 const {field,n,description}=vocabulary[term],{layer,min,max}=vocabularyControls[field],before=readVocabulary(s,field);
 const value=term==='tight'?0:Math.min(max,Math.max(min,before+n));
 if(value===before)return stop(`${label(term)}: this part is already at the limit for that change.`);
 return {field,value,term,before,description,layer};
}
function repeat(s,term,history){
 const selected=term?history?.find(x=>x.term===term):history?.length===1?history[0]:null;
 if(!selected)return stop(term?`No current ${term} change to dial back.`:history?.length>1?`Less ${history.map(x=>x.term).join(', or less ')}?`:'Try or keep a word change first. Then you can dial it back.');
 if(readVocabulary(s,selected.field)!==selected.value||!validLayer(s,selected.layer))return stop('That part changed since this preview. Try a fresh word change.');
 const value=selected.before+Math.trunc((selected.value-selected.before)*.55);
 return result([{...selected,value,description:`I dialed back ${selected.term} on the ${selected.layer} and kept the other changes.`}]);
}
function result(moves){return {kind:'preview',target:moves.every(x=>x.layer===moves[0].layer)?moves[0].layer:null,actions:moves.map(x=>action(x.field,x.value)),moves,description:moves.map(x=>x.description).join(' ')};}
export function planVocabulary(raw,s,history){
 const text=String(raw).toLowerCase().replace(/[’']/g,'').replace(/[.!?]+$/,'').trim();
 if(!text||text.length>360)return null;
 const rel=text.match(less);if(rel)return repeat(s,rel.groups.word?toWord(rel.groups.word):null,history);
 if(/^(?:keep (?:this|it|that)(?: edit| change)?|use (?:this|that) (?:edit|change))$/.test(text))return {kind:'keep'};
 if(/^(?:hear|play) (?:the )?(original|draft|change)$/.test(text))return {kind:'replay',which:/original$/.test(text)?'original':'draft'};
 // Preserve existing patch names, tempo percentages, and exact controls.
 if(/\b(?:an? |patch|sound )warm bass\b|\b(?:make|turn) (?:the )?bass (?:an? )?warm\b|\bswing\s+(?:to )?\d/i.test(text))return null;
 const bits=text.split(/\s*(?:[,;]|\band then\b|\band\b|\bbut\b)\s*/).filter(Boolean);
 if(!bits.length||bits.length>8)return null;
 const requested=[], keep=new Set(), unknown=[];
 for(let bit of bits){
  if(/^(?:(?:without (?:speeding up|slowing down|changing (?:the )?(?:tempo|speed)))|(?:same|fixed|keep(?: the)?) (?:bpm|tempo))$/.test(bit))continue;
  bit=bit.replace(/\s+without (?:speeding up|slowing down|changing (?:the )?(?:tempo|speed))$/,'');
  const lock=bit.match(new RegExp(`^(?:keep|leave|dont touch|dont change|do not change) (?:(?:the|my) )?(${layerToken})(?: alone| unchanged)?$`));
  if(lock){keep.add(layers[lock[1]]);continue;}
  const m=bit.match(single);if(!m){unknown.push(bit);continue;}
  const {a,b,word}=m.groups;
  if(a&&b&&layers[a]!==layers[b]){unknown.push(bit);continue;}
  requested.push({term:toWord(word),scope:layers[a||b]||'all'});
 }
 if(!requested.length){
  if(new RegExp(`\\b(?:make|give|try)\\b.{0,95}\\b(?:${token})\\b`).test(text)&&!/\b(?:patch|stage|scene|light|orbit|stadium|vocal chop|chord progression)\b/.test(text))return stop('That musical direction needs more than the word controls can safely change. Nothing changed.');
  return null;
 }
 if(unknown.length)return stop('I can preview the word changes, but not that whole request together yet. Nothing changed.');
 const draft=structuredClone(s),moves=[];
 for(const {term,scope} of requested){const m=move(draft,term);if(m.kind)return m;
  if(scope!=='all'&&scope!==m.layer)return stop(`I can preview ${term} on the ${m.layer}, not the ${scope} yet.`);
  if(keep.has(m.layer)||keep.has('all'))return stop(`That would change the ${m.layer} you asked to keep. Nothing changed.`);
  if(moves.some(x=>x.field===m.field))return stop('Those words change the same part in different ways. Try one at a time to hear the difference.');
  draft.vocab={...draft.vocab,[m.field]:m.value};moves.push(m);
 }
 return result(moves);
}
export function suggestions(s){
 const groups=[['warm','bright','dark','soft','crisp'],['bouncy','swinging','driving','punchy'],['laid-back','tight'],['wide','sparse']];
 return groups.map((g,i)=>[...(i===2&&readVocabulary(s,'drag')?['tight']:[]),...g].find(w=>!move(s,w).kind)).filter(Boolean);
}
