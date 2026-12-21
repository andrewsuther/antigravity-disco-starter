import test from 'node:test';
import assert from 'node:assert/strict';
import { applyAction, commitPendingHook, createState } from './actions.mjs';
import { pitch, extract } from './pitch.mjs';

test('starting session matches demo tempo and uses a D minor tonic',()=>{
  const s=createState(); assert.equal(s.bpm,122); assert.equal(s.prog[0],'Dm7');
});
test('valid edits change only intended state',()=>{
  const s=createState();
  for (const x of [{type:'tempo.set',bpm:128},{type:'harmony.set',chords:['Am7','C']},{type:'layer.set',layer:'perc',enabled:true},{type:'patch.set',layer:'keys',patch:'organ'},{type:'visual.palette',palette:'ice'}]) assert.ok(applyAction(s,x).ok);
  assert.deepEqual(s,{...createState(),bpm:128,prog:['Am7','C'],keys:'organ',palette:'ice',enabled:{...createState().enabled,perc:true}}); assert.equal(s.enabled.perc,true);
});
test('rejects malformed, excessive or unrecognized edits without mutation',()=>{
  const s=createState();
  for(const x of [null,[],{type:'run.script',code:'no'},{type:'tempo.set',bpm:'122'},{type:'tempo.set',bpm:171},{type:'tempo.set',bpm:122,extra:true},{type:'layer.set',layer:'__proto__',enabled:true},{type:'patch.set',layer:'bass',patch:'organ'},{type:'harmony.set',chords:Array(2)},{type:'hook.replace',notes:[{at:63,n:69,len:2}]},{type:'hook.replace',notes:[{at:0,n:69,len:2},{at:0,n:70,len:1}]}]) assert.equal(applyAction(s,x).ok,false);
  assert.deepEqual(s,createState());
});
test('playing hook edit stays queued through unrelated edits and copies caller data',()=>{
  const s=createState(), notes=[{at:0,n:69,len:2},{at:4,n:72,len:2}];
  assert.ok(applyAction(s,{type:'hook.replace',notes},{running:true}).ok);
  notes[0].n=88;
  applyAction(s,{type:'visual.palette',palette:'sunset'});
  assert.equal(s.enabled.melody,false); assert.equal(s.hook.length,0); assert.equal(s.pending[0].n,69);
  assert.equal(commitPendingHook(s),true); assert.equal(s.hook.length,2); assert.equal(s.enabled.melody,true); assert.equal(s.pending,null); assert.equal(commitPendingHook(s),false);
});
test('paused hook is ready immediately and silence produces no track',()=>{
  const s=createState(); assert.ok(applyAction(s,{type:'hook.replace',notes:[{at:63,n:69,len:1}]}).ok);
  assert.equal(s.pending,null); assert.equal(s.hook[0].n,69); assert.equal(pitch(new Float32Array(2048),48000),null);
});
test('detector picks four synthetic pitches and quantizes onset/duration',()=>{
  const frames=[];
  for(const [j,want] of [62,65,69,74].entries()){
    const rate=48000, frequency=440*2**((want-69)/12);
    const audio=Float32Array.from({length:2048},(_,i)=>.35*Math.sin(2*Math.PI*i*frequency/rate));
    const n=pitch(audio,rate);assert.equal(n,want);
    for(let i=0;i<4;i++) frames.push({t:j*.5+i*.045,n});
  }
  const notes=extract(frames,122);
  assert.deepEqual(notes.map(n=>n.n),[62,65,69,74]);
  assert.deepEqual(notes.map(n=>n.at),[0,4,8,12]);
  assert.ok(notes.every(n=>n.len>0));
});
