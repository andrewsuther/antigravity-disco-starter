import {defaultDrums} from "./actions.mjs";
import { CH } from "./chords.mjs";
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
function synth(c,out,t,notes,level,{type='sine',attack=.008,dur=.21,fall=.17}={}){
 const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur+fall);g.connect(out);
 let alive=notes.length;notes.forEach(n=>{const o=c.createOscillator();o.type=type;o.frequency.value=hz(n);o.connect(g);o.onended=()=>{o.disconnect();if(!--alive)g.disconnect();};o.start(t);o.stop(t+dur+fall+.01)});
}
export function makeNoise(c){const b=c.createBuffer(1,c.sampleRate,c.sampleRate),a=b.getChannelData(0);let n=1729;for(let i=0;i<a.length;i++){n=(n*16807)%2147483647;a[i]=2*(n/2147483647)-1}return b}
function burst(c,out,t,b,cut,len,vol,filter='highpass'){
 const s=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain();s.buffer=b;f.type=filter;f.frequency.value=cut;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f).connect(g).connect(out);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect();};s.start(t,(Math.floor(t*107)%70)/100,len+.006);
}
function kick(c,out,t,volume=1){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(151,t);o.frequency.exponentialRampToValueAtTime(46,t+.095);g.gain.setValueAtTime(.43*volume,t);g.gain.exponentialRampToValueAtTime(.001,t+.23);o.connect(g).connect(out);o.onended=()=>{o.disconnect();g.disconnect();};o.start(t);o.stop(t+.24);}
function vocal(c,out,t,n,duration,samples,volume=1){
 const chosen=samples.reduce((a,b)=>Math.abs(a.note-n)<Math.abs(b.note-n)?a:b);
 const ratio=2**((n-chosen.note)/12),length=Math.min(duration+.08,chosen.buffer.duration/ratio);
 if(length<.035)return;
 const v=c.createBufferSource(),g=c.createGain(),eq=c.createBiquadFilter();v.buffer=chosen.buffer;v.playbackRate.value=ratio;
 eq.type='highshelf';eq.frequency.value=2250;eq.gain.value=3;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.26*volume,t+.018);g.gain.setValueAtTime(.26*volume,t+Math.max(.019,length-.055));g.gain.exponentialRampToValueAtTime(.0001,t+length);
 v.connect(eq).connect(g).connect(out);v.onended=()=>{v.disconnect();eq.disconnect();g.disconnect();};v.start(t);v.stop(t+length);
}
export const gridSpan=(bpm,swing,i)=>60/bpm/2*(i%2?1-swing/100:swing/100);
export function arrangement(c,out,b,t,i,s,samples,take){
 const q=i%16,base=CH[s.prog[(Math.floor(i/32))%2]],ch=s.voicings?.[Math.floor(i/16)]||base,root=base[0]-24, e=s.enabled, beat=60/s.bpm, mix=s.mix||{}, volume=x=>(mix[x]??100)/100;
 const d=volume("drums"),ba=volume("bass"),kvol=volume("keys"),pc=volume("perc"),m=volume("melody");
 const drums=s.drumPattern||defaultDrums;
 if(e.drums&&d){if(drums.kick.includes(q))kick(c,out,t,d);if(drums.snare.includes(q)){burst(c,out,t,b,1550,.12,.19*d,'bandpass');burst(c,out,t+.016,b,1050,.14,.11*d,'bandpass');synth(c,out,t,[42],.07*d,{dur:.025,fall:.08})}if(drums.hat.includes(q))burst(c,out,t,b,6800,q%4===2?.115:.045,(q%4===2?.103:.045)*d);}
 if(e.bass&&ba&&[0,2,5,8,10,13,15].includes(q)){
  const n=root+12+([2,10].includes(q)&&s.bass==='octave'?12:q===15?7:0);
  if(s.bass==='warm')synth(c,out,t,[n,n+12],.09*ba,{type:'sine',dur:beat*.31,fall:.105});
  else if(s.bass==='acid')synth(c,out,t,[n],.08*ba,{type:'sawtooth',dur:beat*.20,fall:.09});
  else {synth(c,out,t,[n],.128*ba,{type:'triangle',dur:beat*.24,fall:.09});synth(c,out,t,[n+12],.035*ba,{type:'sine',dur:beat*.13,fall:.07});}
 }
 if(e.keys&&kvol&&[2,6,9,14].includes(q)){
  const k=ch.map(n=>n+12), color=s.tone==='bright'?'sawtooth':s.tone==='dark'?'sine':'triangle';
  if(s.keys==='organ'){synth(c,out,t,k,.034*kvol,{type:'sine',dur:beat*.32,fall:.12});synth(c,out,t,k.map(n=>n+12),.013*kvol,{type:color,dur:beat*.23,fall:.10});}
  else if(s.keys==='pad')synth(c,out,t,k,.035*kvol,{type:color,attack:.075,dur:beat*.57,fall:.24});
  else {synth(c,out,t,k,.052*kvol,{type:color,dur:beat*.18,fall:.14});synth(c,out,t,k.map(n=>n+12),.012*kvol,{type:'sine',dur:beat*.08,fall:.075});}
 }
 if(e.perc&&pc&&[2,6,7,10,14,15].includes(q)){burst(c,out,t,b,9900,.085,.13*pc,'bandpass');synth(c,out,t,[91,104],.019*pc,{type:'square',dur:.017,fall:.06});}
 if(q===0&&take?.buffer&&e.vocal&&volume('vocal')){
  const offset=Math.floor(i/16)*beat*4,length=Math.min(beat*4,take.buffer.duration-offset);
  if(length>.012){const src=c.createBufferSource(),g=c.createGain(),eq=c.createBiquadFilter();src.buffer=take.buffer;
   const gain=.81*volume('vocal'),edge=Math.min(.007,length/4);
   eq.type='highshelf';eq.frequency.value=2100;eq.gain.value=s.vocalTone==='bright'?6:s.vocalTone==='warm'?-7:0;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+edge);g.gain.setValueAtTime(gain,t+length-edge);g.gain.linearRampToValueAtTime(0,t+length);
   src.connect(eq).connect(g).connect(out);take.nodes?.add(src);src.onended=()=>{take.nodes?.delete(src);src.disconnect();eq.disconnect();g.disconnect()};src.start(t,offset,length);
  }
 }
 if(e.melody&&m&&s.lead==='vocal chop'){if(samples?.length)for(const note of s.hook)if(i===note.at)vocal(c,out,t,note.n,Math.max(.06,note.len*beat*.24),samples,m);return;}
 if(e.melody&&m){const hook=s.hook.length?s.hook:[{at:0,n:69,len:2},{at:3,n:72,len:2},{at:6,n:74,len:3},{at:10,n:76,len:4},{at:20,n:74,len:2},{at:25,n:72,len:3},{at:29,n:69,len:3}];
 for(const note of hook)if(i%(s.hook.length?64:32)===note.at){const type=s.lead==='saw'?'sawtooth':s.lead==='bell'?'sine':'triangle';synth(c,out,t,[note.n],.093*m,{type,dur:Math.max(.05,note.len*beat*.19),fall:.17});if(s.lead==='bell')synth(c,out,t,[note.n+19],.022*m,{type:'sine',dur:.047,fall:.14});}}
}
export function route(c){const g=c.createGain(), d=c.createDynamicsCompressor();g.gain.value=.72;d.threshold.value=-11;g.connect(d).connect(c.destination);return g;}
