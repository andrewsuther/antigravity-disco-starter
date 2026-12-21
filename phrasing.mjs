import {extract} from './pitch.mjs';

// Sustained pitch across a phrase is a humming/singing candidate. Recognition wins
// if a valid spoken edit arrives around the same phrase. This is a heuristic, not a voice-ID model.
export function classifyPhrase(frames,bpm){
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
 let frames=[],last=-Infinity;
 return { push(frame){
  if(frame.active){last=frame.t;frames.push(frame);}
  else if(frames.length)frames.push(frame);
  if(frames.length&&(frame.t-last>=gap||frame.t-frames[0].t>=max)){
   const result=frames;frames=[];return result;
  }
  return null;
 }};
}
