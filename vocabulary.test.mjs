import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createState,applyAction} from './actions.mjs';
import {applyBatch} from './performance.mjs';
import {planVocabulary,suggestions,vocabulary} from './vocabulary.mjs';
import {compareClips} from './vocabulary-audio.mjs';

for(const [word,entry] of Object.entries(vocabulary))test(`word: ${word}`,()=>{
 const s=createState();if(word==='tight')s.vocab.drag=55;
 const before=structuredClone(s), plan=planVocabulary(word,s);
 assert.deepEqual(s,before,'a proposed edit cannot change the project');
 if(!entry.field){assert.equal(plan.kind,'unavailable');assert.equal(plan.actions,undefined);return;}
 assert.equal(plan.kind,'preview');assert.equal(plan.actions.length,1);
 assert.equal(plan.actions[0].field,entry.field);
 const draft=structuredClone(s);assert.equal(applyBatch(draft,plan.actions).ok,true);
 assert.notEqual(draft.vocab[entry.field],s.vocab[entry.field]??0);
 assert.deepEqual({...draft,vocab:s.vocab},s,'unrelated state is identical');
 const less=planVocabulary(`a little less ${word}`,draft,plan.moves);
 assert.equal(less.kind,'preview');assert.ok(Math.abs(less.moves[0].value-less.moves[0].before)<Math.abs(plan.moves[0].value-plan.moves[0].before));
});
test('scope, compounds, suggestions, existing controls and forged actions',()=>{
 const s=createState(); const plan=planVocabulary('make the keys warmer and the drums bouncier, keep the bass and leave my vocal alone',s);
 assert.deepEqual(plan.actions.map(x=>x.field),['color','bounce']);
 const draft=structuredClone(s);applyBatch(draft,plan.actions);
 const less=planVocabulary('good, a little less bouncy',draft,plan.moves);applyBatch(draft,less.actions);assert.equal(draft.vocab.color,-26);assert.equal(draft.vocab.bounce,35);
 assert.equal(planVocabulary('a little less',draft,plan.moves).kind,'unavailable');
 for(const phrase of ['warmer keys and sad','warm, keep the keys','warm drums','sad chorus','make the chorus more hopeful','dark and bright','tight','warm keys and make the bass a synth'])assert.equal(planVocabulary(phrase,s).kind,'unavailable',phrase);
 for(const phrase of ['add tambourine and switch to stadium sunset','set swing to 61 percent','make them an organ','play groove','undo','good'])assert.equal(planVocabulary(phrase,s),null,phrase);
 const opts=suggestions(s);assert.ok(opts.length<=4);assert.ok(opts.every(w=>planVocabulary(w,s).kind==='preview'));
 s.enabled.bass=false;assert.equal(planVocabulary('laid-back',s).kind,'unavailable');assert.ok(!suggestions(s).includes('laid-back'));
 for(const a of [{field:'__proto__',value:0},{field:'color',value:81},{field:'punch',value:.5},{field:'width',value:1,layer:'vocal'}])assert.equal(applyAction(s,{type:'vocab.set',...a}).ok,false);
});
const fake=(...x)=>({length:x.length,numberOfChannels:1,getChannelData:()=>new Float32Array(x)});
test('comparison rejects silent, level-only and unaligned results; matches levels of real edits',()=>{
 assert.throws(()=>compareClips(fake(0,0),fake(1,-1)),/quiet/);
 assert.throws(()=>compareClips(fake(.3,-.2),fake(.6,-.4)),/not audible/);
 assert.throws(()=>compareClips(fake(.3,-.2),fake(.6)),/match/);
 assert.deepEqual(compareClips(fake(.25,-.25),fake(.50,.50)),{original:1,draft:.5});
});
