import test from 'node:test';
import assert from 'node:assert/strict';
import {createState} from './actions.mjs';
import {interpret,applyBatch} from './performance.mjs';
import {classifyPhrase,phraseTracker} from './phrasing.mjs';
import {geometry,project} from './scene.mjs';

test('multi-clause music edit keeps bass and follows a pronoun in the next turn',()=>{
 const s=createState(), first=interpret('Make the chords darker, keep the bass.');
 assert.equal(first.target,'keys');assert.ok(applyBatch(s,first.actions).ok);assert.equal(s.tone,'dark');assert.equal(s.bass,'octave');
 assert.ok(applyBatch(s,interpret('Make them an organ',first).actions).ok);assert.equal(s.keys,'organ');
 const chordEdit=interpret('Am7 to C, keep the bass');assert.ok(applyBatch(s,chordEdit.actions).ok);assert.deepEqual(s.prog,['Dm7','F']);assert.equal(s.voicings.length,4);
});
test('mixed music and world state; silence on invalid clauses, keep conflicts and invalid action batches',()=>{
 const s=createState();assert.ok(applyBatch(s,interpret('Add tambourine and switch to stadium sunset').actions).ok);
 assert.equal(s.scene,'stadium');assert.equal(s.palette,'sunset');assert.equal(s.enabled.perc,true);
 assert.equal(interpret('mute bass but keep the bass'),null);assert.equal(interpret('add drums and call someone'),null);
 assert.equal(applyBatch(s,interpret('mute bass and set tempo to 199').actions).ok,false);assert.equal(s.enabled.bass,true);
});
test('sustained pitched phrase separated by silence becomes a timed note loop',()=>{
 const tracker=phraseTracker();let output;
 for(let i=0;i<35;i++)output=tracker.push({t:i*.045,active:i<20,n:i<10?62:i<20?67:null})||output;
 const notes=classifyPhrase(output,122);assert.deepEqual(notes.map(x=>x.n),[62,67]);assert.deepEqual(notes.map(x=>x.at),[0,4]);
});
test('short voice-like fluctuating pitch and unvoiced speech are not hooks',()=>{
 assert.deepEqual(classifyPhrase(Array.from({length:20},(_,i)=>({t:i*.045,n:i%3===0?56+i:null,active:true})),122),[]);
 assert.deepEqual(classifyPhrase(Array.from({length:20},(_,i)=>({t:i*.045,n:55+i%5,active:true})),122),[]);
});
test('3D scenes contain projected depth, distinct geometry, and hide near-camera points',()=>{
 assert.ok(project([1,0,2],500,300)[0]>project([1,0,9],500,300)[0]);assert.equal(project([0,0,0],500,300),null);
 const worlds=['tunnel','stadium','orbit'].map(x=>geometry(x,2,.5));assert.equal(new Set(worlds.map(x=>x.length)).size,3);
 for(const world of worlds)assert.ok(world.some(edge=>edge.a[2]!==edge.b[2]));
});
