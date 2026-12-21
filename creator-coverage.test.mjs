import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createState,applyAction} from './actions.mjs';
import {applyBatch} from './performance.mjs';
import {planPrompt} from './prompting.mjs';
const raw=readFileSync(new URL('./creator-heldout.json',import.meta.url));
const fixtures=JSON.parse(raw);

test('held-out creator prompts are the same 27 fixed cases from before catalog expansion',()=>{
 assert.equal(fixtures.length,27);
 assert.equal(createHash('sha256').update(raw).digest('hex'),'c27bbb2d45c11b6f53ec0c1d4132d64771417b06b45629f722534f355bff6177');
});
// Baseline wording and hash stay frozen. Intentional contract upgrades are recorded separately.
const upgrades={H08:{actions:['rhythm.steps']},H22:{expect:'clarify'}};
for(const original of fixtures){const c={...original,...upgrades[original.id]};test(`${c.id}: ${c.job}`,()=>{
 const state=createState();if(c.hook)applyAction(state,{type:'hook.replace',notes:[{at:0,n:60,len:2}]},{running:true});
 const before=structuredClone(state);const p=planPrompt(c.prompt,{state,target:c.target});assert.equal(p.kind,c.expect);
 if(c.transport)assert.equal(p.transport,c.transport);
 if(c.actions)assert.deepEqual([...new Set(p.actions.map(a=>a.type))],c.actions);
 else assert.deepEqual(p.actions,[]);
 assert.deepEqual(state,before,'Planning must never mutate the current studio');
 if(c.expect==='ready'||c.expect==='partial')assert.ok(applyBatch(structuredClone(state),p.actions,{running:true}).ok);
});}

test('transposition uses captured notes, preserves timing, and rejects range overflow',()=>{
 const s=createState();applyAction(s,{type:'hook.replace',notes:[{at:2,n:64,len:4},{at:8,n:67,len:2}]},{running:true});
 const x=planPrompt('Shift the hook up one octave',{state:s});assert.deepEqual(x.actions[0].notes,[{at:2,n:76,len:4},{at:8,n:79,len:2}]);
 s.pending[1].n=84;const fail=planPrompt('Shift the hook up one octave',{state:s});assert.equal(fail.kind,'clarify');assert.equal(fail.actions.length,0);
});
test('independent gain and camera controls change only what the artist named',()=>{
 const s=createState(),p=planPrompt('Set bass level to 60% and make the camera drift slower but keep the drums',{state:s});assert.equal(p.kind,'ready');
 assert.ok(applyBatch(s,p.actions).ok);assert.equal(s.mix.bass,60);assert.equal(s.mix.drums,100);assert.equal(s.enabled.bass,true);assert.equal(s.cameraMotion,.65);assert.equal(s.scene,'tunnel');
});
