import test from 'node:test';
import assert from 'node:assert/strict';
import {finalTranscriptTracker,phraseTracker,classifyPhrase} from './phrasing.mjs';
import {pitch,extract} from './pitch.mjs';
import {geometry} from './scene.mjs';
import {applyAction,createState} from './actions.mjs';

test('high register does not alias down an octave at standard sample rates',()=>{
 for(const sr of [44100,48000])for(const n of [43,55,64,76,86,88]){
  const frame=Float32Array.from({length:2048},(_,i)=>.27*Math.sin(2*Math.PI*i*440*2**((n-69)/12)/sr));
  assert.equal(pitch(frame,sr),n);
 }
});
test('long-phrase cap suppresses immediate repeated hooks, but a new phrase after silence is heard',()=>{
 const tracker=phraseTracker({gap:.3,max:.8});let results=[];
 for(let i=0;i<110;i++){const active=i<60||(i>73&&i<90);const note=i<60?62:69;const frame=tracker.push({t:i*.045,active,n:active?note:null});if(frame)results.push(frame);}
 assert.equal(results.length,2);assert.equal(results[0][0].n,62);assert.equal(results[1][0].n,69);
});
test('a single octave glitch is not a note split and genuine repeated notes retain separate onsets',()=>{
 const octave=Array.from({length:15},(_,i)=>({t:i*.045,active:true,n:i===6?74:62}));assert.deepEqual(classifyPhrase(octave,122),[{at:0,n:62,len:6}]);
 const gaps=Array.from({length:22},(_,i)=>({t:i*.045,active:i<8||i>11,n:i<8||i>11?60:null}));assert.deepEqual(classifyPhrase(gaps,124).map(n=>n.at),[0,4]);
});
test('tempo captured for a phrase controls grid offsets while an acoustic octave stays stable',()=>{
 const frames=Array.from({length:22},(_,i)=>({t:i*.045,active:i<8||i>11,n:i<8?60:i>11?67:null}));
 assert.deepEqual(extract(frames,90).map(n=>n.at),[0,3]);assert.deepEqual(extract(frames,150).map(n=>n.at),[0,5]);
});
test('speaker event tracker rejects interim and duplicate finals, but permits intended repetitions and sessions',()=>{
 const tracker=finalTranscriptTracker(),candidate={transcript:'play',confidence:.95};
 const result=isFinal=>({0:candidate,isFinal});
 assert.deepEqual(tracker.read({results:[result(false)],resultIndex:0}),[]);
 assert.deepEqual(tracker.read({results:[result(true)],resultIndex:0}),[candidate]);
 assert.deepEqual(tracker.read({results:[result(true)],resultIndex:0}),[]);
 assert.deepEqual(tracker.read({results:[result(true),result(true)],resultIndex:1}),[candidate]);
 tracker.reset();assert.deepEqual(tracker.read({results:[result(true)],resultIndex:0}),[candidate]);
});
test('lighter geometry stays valid and density neither exceeds budget nor resets scene',()=>{
 const s=createState();for(const scene of ['tunnel','stadium','orbit'])assert.ok(geometry(scene,1,0,1.5).length>geometry(scene,1,0,.5).length);
 assert.equal(applyAction(s,{type:'visual.density',density:10}).ok,false);assert.equal(applyAction(s,{type:'visual.density',density:.7}).ok,true);assert.equal(s.density,.7);assert.equal(s.scene,'tunnel');
});
