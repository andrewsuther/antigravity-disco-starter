import {extract,stabilizeFrames} from './pitch.mjs';

// Sustained pitch across a phrase is a humming/singing candidate. Recognition wins
// if a valid spoken edit arrives around the same phrase. This is a heuristic, not a voice-ID model.
export function classifyPhrase(frames,bpm){
 frames=stabilizeFrames(frames);
 const active=frames.filter(f=>f.active), voiced=active.filter(f=>f.n!==null);
 if(active.length<9||voiced.length/active.length<.74)return [];
 let sustained=0, run=0, note=null, last=-Infinity;
 for(const f of active){
  if(f.n!==null&&f.n===note&&f.t-last<.095)run++;else{if(run>=4)sustained+=run;run=f.n===null?0:1;}
  last=f.t;note=f.n;
 }
 if(run>=4)sustained+=run;
 if(sustained/active.length<.58)return [];
 return extract(frames,bpm);
}
export function phraseTracker({gap=.44,max=7}={}){
 let frames=[],last=-Infinity,capped=false;
 return { push(frame){
  if(capped){if(frame.active)last=frame.t;else if(frame.t-last>=gap)capped=false;return null;}
  if(frame.active){last=frame.t;frames.push(frame);}
  else if(frames.length)frames.push(frame);
  if(frames.length&&(frame.t-last>=gap||frame.t-frames[0].t>=max)){
   capped=frame.t-last<gap;const result=frames;frames=[];return result;
  }
  return null;
 }};
}

// Native recognizers may resend the same final slot in a session. Repeated words
// at a new slot are intentional; reset indices across recognition restarts.
export function finalTranscriptTracker(){
 const seen=new Set();
 return {reset(){seen.clear();},read(event){const out=[];for(let i=event.resultIndex;i<event.results.length;i++){
  const result=event.results[i];if(!result.isFinal||seen.has(i))continue;
  const candidate=result[0];seen.add(i);if(typeof candidate?.transcript==='string'&&candidate.transcript.trim())out.push(candidate);
 }return out;}};
}
