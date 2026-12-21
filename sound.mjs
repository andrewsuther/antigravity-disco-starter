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
function kick(c,out,t){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(151,t);o.frequency.exponentialRampToValueAtTime(46,t+.095);g.gain.setValueAtTime(.43,t);g.gain.exponentialRampToValueAtTime(.001,t+.23);o.connect(g).connect(out);o.onended=()=>{o.disconnect();g.disconnect();};o.start(t);o.stop(t+.24);}
export function arrangement(c,out,b,t,i,s){
 const q=i%16,base=CH[s.prog[(Math.floor(i/32))%2]],ch=s.voicings?.[Math.floor(i/16)]||base,root=base[0]-24, e=s.enabled, beat=60/s.bpm;
 if(e.drums){if(q%4===0)kick(c,out,t);if(q===4||q===12){burst(c,out,t,b,1550,.12,.19,'bandpass');burst(c,out,t+.016,b,1050,.14,.11,'bandpass');synth(c,out,t,[42],.07,{dur:.025,fall:.08})}if(q%2===0)burst(c,out,t,b,6800,q%4===2?.115:.045,q%4===2?.103:.045);}
 if(e.bass&&[0,2,5,8,10,13,15].includes(q)){
  const n=root+12+([2,10].includes(q)&&s.bass==='octave'?12:q===15?7:0);
  if(s.bass==='warm')synth(c,out,t,[n,n+12],.09,{type:'sine',dur:beat*.31,fall:.105});
  else if(s.bass==='acid')synth(c,out,t,[n],.08,{type:'sawtooth',dur:beat*.20,fall:.09});
  else {synth(c,out,t,[n],.128,{type:'triangle',dur:beat*.24,fall:.09});synth(c,out,t,[n+12],.035,{type:'sine',dur:beat*.13,fall:.07});}
 }
 if(e.keys&&[2,6,9,14].includes(q)){
  const k=ch.map(n=>n+12), color=s.tone==='bright'?'sawtooth':s.tone==='dark'?'sine':'triangle';
  if(s.keys==='organ'){synth(c,out,t,k,.034,{type:'sine',dur:beat*.32,fall:.12});synth(c,out,t,k.map(n=>n+12),.013,{type:color,dur:beat*.23,fall:.10});}
  else if(s.keys==='pad')synth(c,out,t,k,.035,{type:color,attack:.075,dur:beat*.57,fall:.24});
  else {synth(c,out,t,k,.052,{type:color,dur:beat*.18,fall:.14});synth(c,out,t,k.map(n=>n+12),.012,{type:'sine',dur:beat*.08,fall:.075});}
 }
 if(e.perc&&[2,6,7,10,14,15].includes(q)){burst(c,out,t,b,9900,.085,.13,'bandpass');synth(c,out,t,[91,104],.019,{type:'square',dur:.017,fall:.06});}
 if(e.melody){const hook=s.hook.length?s.hook:[{at:0,n:69,len:2},{at:3,n:72,len:2},{at:6,n:74,len:3},{at:10,n:76,len:4},{at:20,n:74,len:2},{at:25,n:72,len:3},{at:29,n:69,len:3}];
 for(const note of hook)if(i%(s.hook.length?64:32)===note.at){const type=s.lead==='saw'?'sawtooth':s.lead==='bell'?'sine':'triangle';synth(c,out,t,[note.n],.093,{type,dur:Math.max(.05,note.len*beat*.19),fall:.17});if(s.lead==='bell')synth(c,out,t,[note.n+19],.022,{type:'sine',dur:.047,fall:.14});}}
}
export function route(c){const g=c.createGain(), d=c.createDynamicsCompressor();g.gain.value=.72;d.threshold.value=-11;g.connect(d).connect(c.destination);return g;}
