import test from 'node:test';import assert from 'node:assert/strict';
import {createState,applyAction} from './actions.mjs';import {planPrompt} from './prompting.mjs';import {applyBatch} from './performance.mjs';import {gridSpan} from './sound.mjs';import {requestText,decodePlan} from './composer.mjs';
const p=(text,state=createState())=>planPrompt(text,{state});
test('drum programming accepts familiar one-indexed beats and steps, not invalid cues',()=>{
 const a=p('Kick on steps 1, 7, 9, 15 and snare on beats 2 and 4');assert.equal(a.kind,'ready');assert.deepEqual(a.actions.map(x=>x.steps),[[0,6,8,14],[4,12]]);
 assert.equal(p('Put hats on the offbeats').actions[0].instrument,'hat');assert.deepEqual(p('Clear kick').actions[0].steps,[]);assert.equal(p('Snare on beat 7').kind,'clarify');assert.equal(p('Kick on step 17').kind,'clarify');assert.equal(p('Give the hats a triplet swing').kind,'unsupported');
});
test('known swing keeps pair, beat and bar lengths and respects requests that protect track timing',()=>{
 assert.equal(p('Give it 66 percent swing').actions[0].percent,66);assert.equal(p('Set swing to 90%').kind,'clarify');assert.equal(p('Set swing to 65% and keep the bass').kind,'clarify');
 const a=gridSpan(122,70,0),b=gridSpan(122,70,1);assert.ok(a>b);assert.ok(Math.abs(a+b-30/122)<1e-13);
});
test('invalid edits cannot partially mutate rhythm and mix; enabling a nonexistent take fails',()=>{
 const s=createState(),before=structuredClone(s);const r=applyBatch(s,[{type:'rhythm.swing',percent:63},{type:'rhythm.steps',instrument:'hihat',steps:[0]}]);assert.equal(r.ok,false);assert.deepEqual(s,before);
 assert.equal(applyAction(s,{type:'layer.set',layer:'vocal',enabled:true}).ok,false);assert.equal(p('play my vocal take',s).kind,'needs_input');
});
test('separate vocal take capability never implies mic activation or old-hum conversion',()=>{
 const s=createState();assert.equal(p('Record my voice',s).kind,'needs_input');assert.equal(p('Turn my hum recording into vocals with lyrics',s).kind,'unsupported');
 s.hasVocal=true;assert.equal(p('Make my vocal take brighter',s).actions[0].type,'vocal.tone');assert.equal(p('Make my vocal take brighter, keep the vocal take',s).kind,'clarify');
 assert.equal(p('Export the vocal stem',s).stem,'vocal');assert.equal(p('Export all stems',s).pack,true);assert.equal(p('undo the last edit').direction,'undo');assert.equal(p('redo and add tambourine').kind,'clarify');
});
test('a deterministic generated four-bar motif is range-safe and protects bass and captured locks',()=>{
 const s=createState(),a=p('Give me a sparse new hook, keep the bass',s),b=p('Write a bouncy lead line',s);assert.equal(a.kind,'ready');assert.equal(b.kind,'ready');assert.equal(a.actions[0].notes.length,8);assert.equal(b.actions[0].notes.length,20);
 const bass=s.bass;assert.ok(applyBatch(s,a.actions).ok);assert.equal(s.bass,bass);assert.equal(p('Write a new melody, keep the hook',s).kind,'clarify');assert.equal(p('Generate a melody with lyrics',s).kind,'unsupported');
});
test('the optional composer only gets structured public-in-session control metadata, not take bytes or hook pitches',()=>{
 const s=createState();s.hasVocal=true;s.buffer='untrusted waveform';s.hook=[{at:0,n:64,len:2}];const data=JSON.parse(requestText('Brighten the take',s));assert.equal(data.studio.hasVocal,true);assert.equal(data.studio.hookNotes,1);assert.equal(data.studio.buffer,undefined);assert.equal(data.studio.hook,undefined);
 const edits=[{op:'swing',n:68}];const raw=JSON.stringify({outcome:'ready',summary:'Add swing.',edits});assert.equal(decodePlan(raw,s,'Add swing').ok,true);assert.equal(decodePlan(raw,s,'Add swing, keep the keys').ok,false);
});
