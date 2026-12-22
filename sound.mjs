import {defaultDrums} from "./actions.mjs";
import { CH } from "./chords.mjs";
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
function synth(c,out,t,notes,level,{type='sine',attack=.008,dur=.21,fall=.17,pan=0}={}){
 const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur+fall);const stereo=pan&&c.createStereoPanner?c.createStereoPanner():null;if(stereo){stereo.pan.value=pan;g.connect(stereo).connect(out);}else g.connect(out);
 let alive=notes.length;notes.forEach(n=>{const o=c.createOscillator();o.type=type;o.frequency.value=hz(n);o.connect(g);o.onended=()=>{o.disconnect();if(!--alive){g.disconnect();stereo?.disconnect();}};o.start(t);o.stop(t+dur+fall+.01)});
}
export function makeNoise(c){const b=c.createBuffer(1,c.sampleRate,c.sampleRate),a=b.getChannelData(0);let n=1729;for(let i=0;i<a.length;i++){n=(n*16807)%2147483647;a[i]=2*(n/2147483647)-1}return b}
function burst(c,out,t,b,cut,len,vol,filter='highpass'){
 const s=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain();s.buffer=b;f.type=filter;f.frequency.value=cut;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f).connect(g).connect(out);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect();};s.start(t,(Math.floor(t*107)%70)/100,len+.006);
}
function kick(c,out,t,volume=1,punch=0){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(151,t);o.frequency.exponentialRampToValueAtTime(46,t+.095);g.gain.setValueAtTime(.43*volume*(1+.45*punch),t);g.gain.exponentialRampToValueAtTime(.001,t+.23-.055*punch);o.connect(g).connect(out);o.onended=()=>{o.disconnect();g.disconnect();};o.start(t);o.stop(t+.24);}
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
 const drums=s.drumPattern||defaultDrums,v=s.vocab||{},w=field=>(v[field]??0)/100;
 if(e.drums&&d){
  const p=w('punch');
  if(drums.kick.includes(q))kick(c,out,t,d,p);
  if(drums.snare.includes(q)){burst(c,out,t,b,1550,.12-.035*p,.19*d*(1+.42*p),'bandpass');burst(c,out,t+.016,b,1050,.14,.11*d,'bandpass');synth(c,out,t,[42],.07*d,{dur:.025,fall:.08});}
  const dt=(q%4===2||q%2)?beat*.20*(.75-s.swing/100)*4*w('hatSwing'):0;
  if(drums.hat.includes(q))burst(c,out,t+dt,b,6800,q%4===2?.115:.045,(q%4===2?.103:.045)*d*(1+(q%4===0?1.70:0)*w('drive')));
  if(w('bounce')&&[3,11].includes(q)&&!drums.hat.includes(q))burst(c,out,t+dt,b,7100,.043,.12*d*w('bounce'));
 }
 if(e.bass&&ba&&[0,2,5,8,10,13,15].includes(q)){
  const bassTime=t+beat*.12*w('drag');
  const n=root+12+([2,10].includes(q)&&s.bass==='octave'?12:q===15?7:0);
  if(s.bass==='warm')synth(c,out,bassTime,[n,n+12],.09*ba,{type:'sine',dur:beat*.31,fall:.105});
  else if(s.bass==='acid')synth(c,out,bassTime,[n],.08*ba,{type:'sawtooth',dur:beat*.20,fall:.09});
  else {synth(c,out,bassTime,[n],.128*ba,{type:'triangle',dur:beat*.24,fall:.09});synth(c,out,bassTime,[n+12],.035*ba,{type:'sine',dur:beat*.13,fall:.07});}
 }
 if(e.keys&&kvol&&[2,6,9,14].includes(q)){
  const k=ch.map(n=>n+12), color=s.tone==='bright'?'sawtooth':s.tone==='dark'?'sine':'triangle';
  const edge=w('edge'),width=w('width'),shade=w('color'),strength=[6,14].includes(q)?1-w('sparse'):1;
  if(strength>0){
   const filtered=shade?c.createBiquadFilter():null;
   if(filtered){filtered.type='highshelf';filtered.frequency.value=1100;filtered.gain.value=shade*19;filtered.connect(out);}
   const keysOut=filtered||out;
   let remaining=0;
   const part=(notes,level,opts)=>{
    const attack=(opts.attack??.008)*(edge<0?1-5*edge:1-.7*edge), fall=opts.fall*(1-.52*edge);
    const values={...opts,attack,fall};
    if(width&&notes.length>1){for(const [i,n] of notes.entries()){remaining=Math.max(remaining,opts.dur+fall+.025);synth(c,keysOut,t,[n],level*strength,{...values,pan:width*(2*i/(notes.length-1)-1)});}}
    else{remaining=Math.max(remaining,opts.dur+fall+.025);synth(c,keysOut,t,notes,level*strength,values);}
   };
   if(s.keys==='organ'){part(k,.034*kvol,{type:'sine',dur:beat*.32,fall:.12});part(k.map(n=>n+12),.013*kvol,{type:color,dur:beat*.23,fall:.10});}
   else if(s.keys==='pad')part(k,.035*kvol,{type:color,attack:.075,dur:beat*.57,fall:.24});
   else{part(k,.052*kvol,{type:color,dur:beat*.18,fall:.14});part(k.map(n=>n+12),.012*kvol,{type:'sine',dur:beat*.08,fall:.075});}
   if(filtered){const end=c.createBufferSource();end.buffer=c.createBuffer(1,1,c.sampleRate);end.onended=()=>filtered.disconnect();end.start(t+remaining);}
  }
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
