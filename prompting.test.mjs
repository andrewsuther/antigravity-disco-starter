import test from 'node:test';
import assert from 'node:assert/strict';
import {createState,applyAction} from './actions.mjs';
import {planPrompt,protectedTargets} from './prompting.mjs';
import {decodePlan,requestText} from './composer.mjs';

const notes=[{at:0,n:60,len:2},{at:4,n:64,len:2},{at:8,n:67,len:2}];
const plan=(text,state=createState(),target=null)=>planPrompt(text,{state,target});
const wire=(outcome,edits,summary='Ready.')=>JSON.stringify({outcome,summary,edits});

test('the exact post-hum phone request maps to a recorded-sample action, without recording audio or requiring a model',()=>{
  const state=createState();applyAction(state,{type:'hook.replace',notes},{running:true});const before=structuredClone(state);
  const r=plan('Make the hum sound crispy girl vocals',state);
  assert.equal(r.kind,'ready');assert.deepEqual(r.actions,[{type:'patch.set',layer:'melody',patch:'vocal chop'}]);assert.deepEqual(state,before);
  assert.equal(plan('Make the hum sound crispy girl vocals').kind,'needs_input');
});
test('Google-style plain request maps to bounded four-bar harmony; keep clauses protect the bass and drums',()=>{
 const x=plan('We want some chords, keep the bass and drums');assert.equal(x.kind,'ready');assert.deepEqual(x.locks,['bass','drums']);
 assert.equal(x.actions[0].type,'harmony.voicings');assert.equal(x.actions[0].bars.length,4);
 const y=plan('Am7 to C, keep the bass');assert.equal(y.actions[0].type,'harmony.voicings');
});
test('performable compound action is atomic and preserves independent locks',()=>{
 const s=createState(),p=plan('Add tambourine and switch to stadium sunset but keep the bass',s);
 assert.equal(p.kind,'ready');assert.equal(p.actions.length,3);assert.equal(s.enabled.perc,false);
 assert.equal(plan('Mute the bass but keep the bass').kind,'clarify');
 assert.equal(plan('Set tempo to 190 and add tambourine').kind,'clarify');
});
test('follow-ups inherit target; otherwise a vague edit needs a question',()=>{
 assert.equal(plan('Make it warmer').kind,'clarify');
 assert.equal(plan('Make them an organ',createState(),'keys').actions[0].patch,'organ');
 assert.equal(plan('Make this a rainy alien alley full of pink fog').kind,'unknown');
});
test('lyrics/voice conversion are named as unsupported; unrelated supported work requires review',()=>{
 const state=createState();applyAction(state,{type:'hook.replace',notes});
 const r=plan('Convert my original hum recording to sung lyrics',state);assert.equal(r.kind,'unsupported');assert.match(r.reason,/cannot convert/);assert.deepEqual(r.actions,[]);
 const p=plan('Add tambourine and turn the hum into vocals with lyrics',state);assert.equal(p.kind,'partial');assert.deepEqual(p.actions,[{type:'layer.set',layer:'perc',enabled:true}]);assert.equal(state.enabled.perc,false);
});
test('optional model cannot claim mutation on clarify or bypass protected parts',()=>{
 const s=createState();assert.equal(decodePlan(wire('clarify',[{op:'tempo',n:124}]),s).ok,false);
 assert.equal(decodePlan(wire('unsupported',[]),s).kind,'unsupported');
 assert.equal(decodePlan(wire('partial',[{op:'visual',value:'stadium',a:[240,90,180],n:1}]),s).kind,'partial');
 assert.equal(decodePlan(wire('ready',[{op:'layer',target:'drums',value:'off'}]),s,'Make it feel late at night, keep the bass and drums').ok,false);
 assert.equal(decodePlan(wire('ready',[{op:'patch',target:'melody',value:'vocal chop'}]),s).ok,false);
 assert.deepEqual(protectedTargets('Redo the stage; leave the keys and drums alone'),['keys','drums']);
});
test('optional model sees timed-note availability and supported state, not microphone bytes or note contents',()=>{
 const s=createState();applyAction(s,{type:'hook.replace',notes});const raw=JSON.parse(requestText('Make this feel like a late drive',s));
 assert.equal(raw.studio.hookNotes,3);assert.equal(raw.studio.hook,undefined);assert.equal(raw.studio.audio,undefined);
});
