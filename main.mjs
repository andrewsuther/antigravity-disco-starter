import { CH } from "./chords.mjs";
import { makeNoise, arrangement, route } from "./sound.mjs";
import { pitch, extract } from "./pitch.mjs";
import { wav } from "./wav.mjs";
import { applyAction, commitPendingHook, createState } from "./actions.mjs";
const $=id=>document.getElementById(id), spec={drums:'Drums',bass:'Bass',keys:'Keys',perc:'Tambourine',melody:'Hook'};
const state=createState();
let ac, master, noise, running=false, timer, step=0, next=0, queue=[], displayStep=0, visualStep=0, lastGridTime=0, pulse=0, recentKick=-1, session=0;
const audioType=window.AudioContext||window.webkitAudioContext;
function tell(s,error=false){const el=$('status');el.textContent=s;el.toggleAttribute('data-error',error);}
function schedule(){if(!running)return;if(next<ac.currentTime-.12)next=ac.currentTime+.025;while(next<ac.currentTime+.10){if(step%64===0&&state.pending){commitPendingHook(state);sync();}const seq=step++,i=seq%64;arrangement(ac,master,noise,next,i,state);queue.push({t:next,i,seq});next+=60/state.bpm/4;}}
async function play(){if(running)return;if(!audioType){tell('This browser does not support browser audio.',true);return;}const request=++session;try{ac=ac||new audioType();await ac.resume();if(request!==session)return;master=route(ac);noise=noise||makeNoise(ac);running=true;step=0;queue=[];next=ac.currentTime+.05;schedule();timer=setInterval(schedule,22);sync();tell('Groove playing. Try “add tambourine” or “make the keys an organ”.');}catch{tell('Could not start audio. Try Play groove in desktop Chrome.',true)}}
function stop(){session++;clearInterval(timer);if(master&&ac)master.gain.setTargetAtTime(.0001,ac.currentTime,.02);running=false;queue=[];sync();tell('Groove paused. Your changes are still here.');}
// A future adapter receives this function as a callback, not access to the DOM or audio clock.
function dispatch(candidate, source='controls') {
  const result=applyAction(state,candidate,{running});
  if (!result.ok) {tell(result.error,true);return result;}
  const entry=document.createElement('li');
  entry.textContent=`${source}: ${result.message}`;
  $('events').prepend(entry);
  if ($('events').children.length>6) $('events').lastElementChild.remove();
  sync();tell(result.message);return result;
}
function tempo(n, source='controls'){return dispatch({type:'tempo.set',bpm:n},source);}
function command(raw, source='text'){
 const s=raw.toLowerCase().replace(/[’']/g,'').trim().replace(/[.!?,]+$/,'');if(!s)return;
 const number=s.match(/\b(\d{2,3})\b/), names=s.match(/\b(?:dm7|am7|em7|gm7|cm7|bb|ab|f|g|c)\b/g);
 if((/bpm|tempo|speed/.test(s)||/^\d+$/.test(s))&&number){tempo(+number[1],source);return;}
 if(/slow (it |the beat )?down|slower|lower tempo/.test(s)){tempo(Math.max(65,state.bpm-5),source);return;}
 if(/speed (it |the beat )?up|faster|raise tempo/.test(s)){tempo(Math.min(170,state.bpm+5),source);return;}
 if(/^play( groove| the groove)?$|^start( playing| the groove)?$/.test(s)){play();return;}
 if(/^stop( playing| the groove)?$|^pause( groove| the groove)?$/.test(s)){stop();return;}
 const palette=s.match(/\b(?:tunnel|palette) (neon|ice|sunset)\b/);
 if(palette){dispatch({type:'visual.palette',palette:palette[1]},source);return;}
 if(names?.length>=2&&/to|progression|chords/.test(s)){dispatch({type:'harmony.set',chords:names.slice(0,2).map(n=>n[0].toUpperCase()+n.slice(1))},source);return;}
 const layer=/tambourine|percussion/.test(s)?'perc':/kick|drum|beat/.test(s)?'drums':/bass/.test(s)?'bass':/hook|melody|lead|pluck|bell/.test(s)?'melody':/chord|key|organ|piano|pad/.test(s)?'keys':null;
 if(layer){if(/\b(mute|remove|drop|disable)\b|turn .* off/.test(s)&&!s.includes('unmute')){setLayer(layer,false,source);return;}
 const swap=s.split(/\b(?:for|to|with|into)\b/).pop();
 const patch=layer==='keys'?swap.match(/organ|electric piano|piano|pad/)?.[0]:layer==='bass'?swap.match(/warm|acid|octave/)?.[0]:layer==='melody'?swap.match(/pluck|bell|saw/)?.[0]:null;
 if(patch){dispatch({type:'patch.set',layer,patch:patch==='piano'?'electric piano':patch},source);return;}
 if(/\b(add|unmute|enable|bring|layer|with|put|turn|give|play|start)\b/.test(s)||s===spec[layer].toLowerCase()){setLayer(layer,true,source);return;}}
 tell('Edit not recognized. Try “add tambourine”, “keys organ”, or “tunnel ice”.',true);
}
function setLayer(layer,enabled,source){return dispatch({type:'layer.set',layer,enabled},source);}
function sync(){for(const k of Object.keys(spec))$('layer-'+k).setAttribute('aria-pressed',String(state.enabled[k]));$('tempo').value=state.bpm;$('patches').textContent=state.keys+' keys · '+state.bass+' bass · '+(state.pending?state.pending.length+' hook notes queued':state.hook.length?state.hook.length+' hook notes':state.lead+' hook synth');$('chord').textContent=state.prog.join(' / ');$('meter').textContent=running?'LIVE · '+state.bpm+' BPM':'READY';$('play').textContent=running?'Pause groove':'Play groove';$('play').setAttribute('aria-pressed',String(running));}
for(const [k, label] of Object.entries(spec)){const el=document.createElement('button');el.textContent=label;el.id='layer-'+k;el.addEventListener('click',()=>setLayer(k,!state.enabled[k]));$('layers').append(el)}
for(const s of ['Add tambourine','Keys organ','Warm bass','Tunnel ice']){const el=document.createElement('button');el.textContent=s;el.addEventListener('click',()=>command(s));$('examples').append(el);}
$('play').onclick=()=>running?stop():play();$('tempo').onchange=()=>{const n=Number($('tempo').value);if(n>=65&&n<=170){tempo(n);tell('Tempo set to '+state.bpm+' BPM.')}else{sync();tell('Pick a tempo from 65 to 170 BPM.',true);}};
$('command').onsubmit=e=>{e.preventDefault();command($('request').value);};
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;let speech=null;
$('voice').onclick=()=>{if(speech){speech.abort();return;}if(!Recognition){tell('This browser has no speech recognizer. Use device dictation in the command box or type the command.',true);$('request').focus();return;}if(capture||asking){tell('Finish humming before starting spoken commands.',true);return;}
 const r=new Recognition();let outcome=false;r.lang='en-US';r.continuous=true;r.interimResults=false;r.onstart=()=>{$('voice').textContent='Stop listening';$('voice').setAttribute('aria-pressed','true');tell('Listening for music commands. Tap Stop listening to turn the mic off.');};r.onresult=e=>{for(let j=e.resultIndex;j<e.results.length;j++)if(e.results[j].isFinal){outcome=true;command(e.results[j][0].transcript,'browser speech');}};r.onerror=e=>{if(e.error!=='aborted'){outcome=true;tell('Browser speech is unavailable ('+e.error+'). Use dictation in the command box or type the command.',true);}};r.onend=()=>{speech=null;$('voice').textContent='Speak a command';$('voice').setAttribute('aria-pressed','false');if(!outcome)tell('Mic off. You can still type commands.');};try{speech=r;r.start()}catch{speech=null;tell('Could not start speech. Use dictation or type the command.',true);}
};
let capture=null,asking=false;
function finishHum(discard=false){const x=capture;if(!x)return;capture=null;clearInterval(x.tick);x.stream.getTracks().forEach(t=>t.stop());x.source.disconnect();x.an.disconnect();$('hum').textContent='Hum a hook';$('hum').setAttribute('aria-pressed','false');if(discard)return;const notes=extract(x.frames,state.bpm);if(!notes.length){tell('No clear notes found. Try a steady hum in headphones, holding each note for a moment.',true);return;}dispatch({type:'hook.replace',notes},'local pitch');}
$('hum').onclick=async()=>{if(capture){finishHum();return;}if(asking)return;if(speech){tell('Stop spoken commands before humming.',true);return;}if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!audioType){tell('Mic unavailable in this view. Open the HTTPS demo in a full browser tab. You can still play and type commands.',true);return;}asking=true;let stream;try{ac=ac||new audioType();await ac.resume();stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}});if(!stream.active)throw new Error('No active mic.');const source=ac.createMediaStreamSource(stream),an=ac.createAnalyser();an.fftSize=2048;source.connect(an);const data=new Float32Array(an.fftSize), frames=[], start=performance.now();capture={stream,source,an,frames,tick:setInterval(()=>{an.getFloatTimeDomainData(data);const t=(performance.now()-start)/1000;frames.push({t,n:pitch(data,ac.sampleRate)});if(t>10.5)finishHum();},45)};$('hum').textContent='Finish hum';$('hum').setAttribute('aria-pressed','true');tell('Humming now. Tap Finish hum when done, or it stops after 10 seconds.');}catch{stream?.getTracks().forEach(t=>t.stop());tell('Could not open the mic. Check microphone permission for this site and try again.',true);}finally{asking=false;}};
$('export').onclick=async()=>{const off=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!off){tell('This browser cannot export audio.',true);return;}const b=$('export');b.disabled=true;try{const s=JSON.parse(JSON.stringify(state));if(s.pending){s.hook=s.pending;s.enabled.melody=true;}const beat=60/s.bpm, c=new off(2,Math.ceil((16*beat+.4)*44100),44100), o=route(c),n=makeNoise(c);for(let i=0;i<64;i++)arrangement(c,o,n,.025+i*beat/4,i,s);const audio=await c.startRendering(),url=URL.createObjectURL(wav(audio)), a=document.createElement('a');a.href=url;a.download='disco-jam-'+s.bpm+'bpm.wav';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);tell('WAV exported: four bars at '+s.bpm+' BPM.');}catch{tell('Could not render the WAV. Try desktop Chrome.',true);}finally{b.disabled=false;}};
const palettes={neon:['#b264fd','#25d8ff','#ee6ebf','#ffc05c'],ice:['#45d8ff','#8affec','#bfc9ff','#ebfbff'],sunset:['#f84f75','#ff8844','#ffd06a','#f994d9']};
const can=$('visual'),ctx=can.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
function draw(now){if(!ctx)return;const r=can.getBoundingClientRect(),d=Math.min(2,devicePixelRatio),w=Math.max(1,r.width),h=Math.max(1,r.height);if(can.width!==Math.round(w*d)||can.height!==Math.round(h*d)){can.width=Math.round(w*d);can.height=Math.round(h*d)}ctx.setTransform(d,0,0,d,0,0);
 if(running&&ac){while(queue.length&&queue[0].t<=ac.currentTime){const hit=queue.shift();displayStep=hit.i;visualStep=hit.seq;lastGridTime=hit.t;if(hit.i%4===0)recentKick=ac.currentTime;}$('position').textContent=String(1+Math.floor(displayStep/16)).padStart(2,'0')+' · '+String(1+Math.floor(displayStep%16/4)).padStart(2,'0');pulse=Math.exp(-8*(ac.currentTime-recentKick));}else pulse*=.95;
 const cx=w*.5,cy=h*.45, spread=Math.max(w,h), pal=palettes[state.palette];const bg=ctx.createRadialGradient(cx,cy,8,cx,cy,spread*.64);bg.addColorStop(0,'#3d1853');bg.addColorStop(.62,'#1d102e');bg.addColorStop(1,'#0c0816');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 const flow=reduce.matches?0:(running?(visualStep+Math.min(1,Math.max(0,(ac.currentTime-lastGridTime)*state.bpm/15)))/4:0), drift=reduce.matches||!running?0:Math.sin(now*.00055)*.085;
 for(let j=15;j>=0;j--){const z=((j+flow*.52)%16)+1.12,ratio=2.15/z, rad=spread*.35*ratio;ctx.beginPath();ctx.ellipse(cx,cy,rad,rad*.63,drift,0,Math.PI*2);ctx.globalAlpha=Math.max(.14,.59-z*.022);ctx.lineWidth=j%4===0?2:1;ctx.strokeStyle=pal[j%4];ctx.stroke();}
 for(let k=0;k<6;k++){const on=[state.enabled.drums,state.enabled.bass,state.enabled.keys,state.enabled.perc,state.enabled.melody,true][k];if(!on)continue;const a=(k/6)*Math.PI*2+drift;for(let j=10;j>=0;j--){const z=((j+flow*.7)%11)+1.4, q=spread*.38/z, x=cx+q*Math.cos(a)*2.1,y=cy+q*Math.sin(a)*1.2, sz=Math.max(1.2,15/z);ctx.globalAlpha=.24+.57/z;ctx.fillStyle=pal[k%4];ctx.fillRect(x-sz,y-sz*.45,sz*2,sz*.9);}}
 ctx.globalAlpha=.34+pulse*.42;ctx.fillStyle='#ffc3fa';ctx.beginPath();ctx.arc(cx,cy,3+pulse*6,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;requestAnimationFrame(draw);
}
addEventListener('pagehide',()=>{if(speech)speech.abort();if(capture)finishHum(true);if(running)stop();});sync();tell('Ready at 122 BPM. Play the groove, then try Keys organ or Tunnel ice.');requestAnimationFrame(draw);
