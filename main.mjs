import { makeNoise, arrangement, route } from "./sound.mjs";
import { pitch, extract } from "./pitch.mjs";
import { wav } from "./wav.mjs";
import { applyAction, commitPendingHook, createState } from "./actions.mjs";
import {interpret, applyBatch} from "./performance.mjs";
import {phraseTracker, classifyPhrase, finalTranscriptTracker} from "./phrasing.mjs";
import {drawScene} from "./scene.mjs";
import {composerRules,decodePlan,requestText,schema} from "./composer.mjs";
const $=id=>document.getElementById(id), spec={drums:'Drums',bass:'Bass',keys:'Keys',perc:'Tambourine',melody:'Hook'};
const state=createState();
let target=null,staged=[],mode="direct",model=null,job=null,lastPlan="",initializing=false;
let recoveryCount=0,lastGapMs=0,visualKey="",editRevision=0;
let ac, master, noise, running=false, timer, step=0, next=0, queue=[], displayStep=0, visualStep=0, lastGridTime=0, pulse=0, recentKick=-1, session=0;
const audioType=window.AudioContext||window.webkitAudioContext;
function tell(s,error=false){const el=$('status');el.textContent=s;el.toggleAttribute('data-error',error);el.removeAttribute('data-audio-recovery');}
let micRouting=false,recoveryTimer,noticeTimer,retried=false;
function audioMode(type){try{if(navigator.audioSession&&navigator.audioSession.type!==type)navigator.audioSession.type=type;}catch{/* browser has no writable Audio Session API */}}
function audioContext(){
 if(!ac){ac=new audioType();const current=ac;current.addEventListener('statechange',()=>{
  if(ac!==current||!running)return;
  if(current.state==='running'){retried=false;clearTimeout(recoveryTimer);clearTimeout(noticeTimer);if($('status').hasAttribute('data-audio-recovery'))tell(state.pending?'Audio resumed. Your hook is still queued for the next four-bar loop.':'Audio resumed. Your groove is still here.');}
  else recoverIfNeeded();
  sync();
 });}
 return ac;
}
function recoverIfNeeded({gesture=false}={}){
 if(!running||!ac||ac.state==='running'||document.hidden)return;
 if(ac.state==='closed'){tell('The browser closed the audio output. Reload the studio to play again.',true);return;}
 if(retried&&!gesture)return;retried=true;clearTimeout(recoveryTimer);clearTimeout(noticeTimer);
 const attempt=()=>{if(!running||ac.state==='running'||document.hidden)return;
  audioMode(micRouting?'play-and-record':'playback');
  try{void ac.resume().catch(()=>{});}catch{} // Some mobile browsers require a fresh gesture.
  noticeTimer=setTimeout(()=>{if(running&&ac.state!=='running'&&!document.hidden){tell('Audio is paused. Tap Resume audio to continue without losing your groove or queued hook.',true);$('status').setAttribute('data-audio-recovery','');}},550);
 };
 if(gesture)attempt();else recoveryTimer=setTimeout(attempt,65);
}
function afterMic(){
 if(capture||opening)return;
 micRouting=false;audioMode(running?'playback':'auto');
 if(running){sync();recoverIfNeeded();}
}

function schedule(){if(!running||ac.state!=='running')return;if(next<ac.currentTime-.12){recoveryCount++;lastGapMs=Math.round((ac.currentTime-next)*1000);next=ac.currentTime+.025;}while(next<ac.currentTime+.10){if(staged.length&&step%4===0)flushEdits(step%16!==0);if(step%64===0&&state.pending){commitPendingHook(state);sync();}const seq=step++,i=seq%64;arrangement(ac,master,noise,next,i,state);queue.push({t:next,i,seq});next+=60/state.bpm/4;}}
async function play(){if(running){recoverIfNeeded({gesture:true});return;}if(!audioType){tell('This browser does not support browser audio.',true);return;}const request=++session;try{audioMode(micRouting?'play-and-record':'playback');audioContext();await ac.resume();if(request!==session)return;master=route(ac);noise=noise||makeNoise(ac);running=true;step=0;queue=[];next=ac.currentTime+.05;schedule();timer=setInterval(schedule,22);sync();tell('Groove playing. Try “add tambourine” or “make the keys an organ”.');}catch{tell('Could not start audio. Try Play groove in desktop Chrome.',true)}}
function stop(){session++;clearInterval(timer);clearTimeout(recoveryTimer);clearTimeout(noticeTimer);retried=false;if(master&&ac)master.gain.setTargetAtTime(.0001,ac.currentTime,.02);running=false;queue=[];if(!micRouting)audioMode('auto');flushEdits();sync();tell('Groove paused. Your changes are still here.');}
// A future adapter receives this function as a callback, not access to the DOM or audio clock.
function dispatch(candidate, source='controls') {
  const result=applyAction(state,candidate,{running});
  if (!result.ok) {tell(result.error,true);return result;}
  editRevision++;
  const entry=document.createElement('li');
  entry.textContent=`${source}: ${result.message}`;
  $('events').prepend(entry);
  if ($('events').children.length>6) $('events').lastElementChild.remove();
  sync();tell(result.message);return result;
}
function tempo(n, source='controls'){return dispatch({type:'tempo.set',bpm:n},source);}
const visualOnly=actions=>actions.every(a=>a.type.startsWith('visual.'));
const nextCue=actions=>visualOnly(actions)&&staged.every(x=>visualOnly(x.actions))?'beat':'bar';
function flushEdits(visualCue=false){let count=staged.length;if(visualCue){const firstMusic=staged.findIndex(x=>!visualOnly(x.actions));if(firstMusic>=0)count=firstMusic;}if(!count)return;const pending=staged.splice(0,count);for(const {actions,source,started,providerMs,summary} of pending){const result=applyBatch(state,actions,{running});if(result.ok){if(summary)lastPlan=summary;const entry=document.createElement('li');entry.textContent=`${source}: ${result.message}`;if(started!==undefined){entry.dataset.requestMs=String(Math.round(performance.now()-started));if(providerMs!==undefined)entry.dataset.providerMs=String(providerMs);}$('events').prepend(entry);if($('events').children.length>6)$('events').lastElementChild.remove();}tell(result.message||result.error,!result.ok);}sync();}
function command(raw,source='text',quiet=false){
 const projected=structuredClone(state);for(const entry of staged)applyBatch(projected,entry.actions,{running});
 const edit=interpret(raw,{target,bpm:projected.bpm});
 if(!edit){if(!quiet)tell('No edit applied. Try “keys organ”, “set tempo to 110”, or “stadium sunset”.',true);return false;}
 if(edit.transport){edit.transport==='play'?play():stop();return true;}
 const check=applyBatch(projected,edit.actions,{running});
 if(!check.ok||staged.length>=12){if(!quiet)tell(check.error||'Wait for the next bar before adding more edits.',true);return false;}
 const cue=nextCue(edit.actions);target=edit.target;editRevision++;staged.push({actions:edit.actions,source});
 if(running)tell(`Queued for the next ${cue}: ${check.message}`);else flushEdits();return true;
}
function setLayer(layer,enabled,source){return dispatch({type:'layer.set',layer,enabled},source);}
function sync(){for(const k of Object.keys(spec))$('layer-'+k).setAttribute('aria-pressed',String(state.enabled[k]));$('tempo').value=state.bpm;const custom=$('scene-custom');custom.value=String(state.density);custom.hidden=[.5,1,1.5].includes(state.density);custom.textContent=`Custom (${Math.round(state.density*100)}%)`;$('scene-detail').value=String(state.density);$('patches').textContent=state.keys+' keys · '+state.bass+' bass · '+(state.pending?state.pending.length+' hook notes queued':state.hook.length?state.hook.length+' hook notes':state.lead+' hook synth');$('chord').textContent=state.voicings?'CUSTOM HARMONY':state.prog.join(' / ');$('scene').textContent=state.scene.toUpperCase();$('visual').setAttribute('aria-label',`${state.scene} three-dimensional scene`);const interrupted=running&&ac?.state!=='running';$('meter').textContent=interrupted?'AUDIO PAUSED':running?'LIVE · '+state.bpm+' BPM':'READY';$('play').textContent=interrupted?'Resume audio':running?'Pause groove':'Play groove';$('play').setAttribute('aria-pressed',String(running&&!interrupted));}
for(const [k, label] of Object.entries(spec)){const el=document.createElement('button');el.textContent=label;el.id='layer-'+k;el.addEventListener('click',()=>setLayer(k,!state.enabled[k]));$('layers').append(el)}
for(const s of ['Darker chords, keep the bass','Make them an organ','Stadium sunset','Orbit ice','Tunnel neon','Add tambourine']){const el=document.createElement('button');el.textContent=s;el.addEventListener('click',()=>command(s));$('examples').append(el);}
$('play').onclick=()=>running&&ac?.state==='running'?stop():play();$('tempo').onchange=()=>{const n=Number($('tempo').value);if(n>=65&&n<=170){tempo(n);tell('Tempo set to '+state.bpm+' BPM.')}else{sync();tell('Pick a tempo from 65 to 170 BPM.',true);}};
$('scene-detail').onchange=()=>dispatch({type:'visual.density',density:Number($('scene-detail').value)});
$('command').onsubmit=e=>{e.preventDefault();submitEdit($('request').value);};
const browserOptions={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]};
const modeStatus=$('composer-mode');
function directMode(){job?.abort();job=null;mode='direct';$('direct-composer').hidden=true;modeStatus.textContent='Direct controls: defined music and scene edits.';}
async function nativeSetup(){
 if(initializing)return;
 initializing=true;$('local-composer').disabled=true;
 try{
  model=model||await LanguageModel.create({...browserOptions,initialPrompts:[{role:'system',content:composerRules}],monitor(m){m.addEventListener('downloadprogress',e=>{modeStatus.textContent=`Getting the browser’s private model: ${Math.round(e.loaded*100)}%.`;});}});
  job?.abort();job=null;mode='native';$('direct-composer').hidden=false;modeStatus.textContent='On-device composer is ready. Prompts stay in this browser.';
 }catch{modeStatus.textContent='The browser model could not start. Direct controls are still available.';}
 finally{initializing=false;$('local-composer').disabled=false;}
}
$('local-composer').onclick=nativeSetup;
$('helium-composer').onclick=()=>{job?.abort();job=null;mode='helium';$('direct-composer').hidden=false;modeStatus.textContent='Helium enabled: only your text or speech transcript and studio state go to Google. No mic audio is sent.';};
$('direct-composer').onclick=directMode;
if(globalThis.LanguageModel)LanguageModel.availability(browserOptions).then(s=>{$('local-composer').hidden=s==='unavailable';}).catch(()=>{});
if(['localhost','127.0.0.1'].includes(location.hostname)&&location.protocol==='http:')fetch('./api/composer',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(x=>{$('helium-composer').hidden=!x?.available;}).catch(()=>{});
async function submitEdit(raw,source='text'){
 const text=raw.trim();if(!text)return false;
 if(mode==='direct'||interpret(text)?.transport)return command(text,source,source!=='text');
 if(job){if(source==='text')tell('An edit is already being composed. The groove keeps playing.');return false;}
 const chosen=mode,started=performance.now(),revision=editRevision,controller=new AbortController();job=controller;
 tell('Composing an edit. The groove keeps playing.');
 try{
  const promptState=structuredClone(state);for(const x of staged)applyBatch(promptState,x.actions,{running});
  const prompt=requestText(text,promptState,staged.filter(x=>x.summary).at(-1)?.summary||lastPlan);let raw,providerMs;
  if(chosen==='helium'){
   const response=await fetch('./api/composer',{method:'POST',headers:{'content-type':'application/json'},body:prompt,signal:controller.signal});const result=await response.json();
   if(!response.ok)throw Error(result.error||'Helium could not complete this edit.');raw=result.raw;providerMs=result.providerMs;
  }else{
   const clone=await model.clone({signal:controller.signal});try{raw=await clone.prompt(prompt,{responseConstraint:schema,signal:controller.signal});}finally{clone.destroy();}
   providerMs=Math.round(performance.now()-started);
  }
  if(controller.signal.aborted||mode!==chosen)return false;
  if(revision!==editRevision){tell('You changed the studio while the composer was thinking. Nothing was overwritten. Try the request again.');return false;}
  const projected=structuredClone(state);for(const x of staged)applyBatch(projected,x.actions,{running});
  const plan=decodePlan(raw,projected,text);
  if(!plan.ok){tell(plan.error,true);return false;}
  if(!plan.actions.length){tell(plan.summary);return false;}
  if(staged.length>=12){tell('Wait for the next bar before adding more edits.',true);return false;}
  const cue=nextCue(plan.actions);editRevision++;staged.push({actions:plan.actions,summary:plan.summary,source:chosen==='helium'?'Helium':'on-device composer',started,providerMs});
  if(running)tell(`Next ${cue}: ${plan.summary}`);else flushEdits();return true;
 }catch(e){if(!controller.signal.aborted)tell(chosen==='helium'?e.message:'The browser model could not complete this edit. The groove is still playing.',true);return false;}
 finally{if(job===controller)job=null;}
}
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let capture=null,micEpoch=0,opening=null;
const speechOptions={langs:['en-US'],processLocally:true};
function updateMic(){
 const live=capture?.mode==='live'||opening==='live', manual=capture?.mode==='manual'||opening==='manual', auto=capture?.mode==='auto'||opening==='auto';
 $('voice').textContent=live?(opening?'Cancel mic setup':'Turn mic off'):'Listen: talk or hum';$('voice').setAttribute('aria-pressed',String(live));$('voice').disabled=!!(manual||auto);
 $('hum').textContent=manual?(capture?'Finish hum':'Cancel mic'):'Hum manually';$('hum').setAttribute('aria-pressed',String(manual));$('hum').disabled=!!(live||auto);$('auto-hum').textContent=auto?'Turn mic off':'Hands-free hum';$('auto-hum').setAttribute('aria-pressed',String(auto));$('auto-hum').disabled=!!(live||manual);
}
function placeHook(notes,source){if(notes.length)dispatch({type:'hook.replace',notes},source);else tell('No clear sustained notes found. Try humming steadily in headphones.',true);}
function closeMic(finish=false,silent=false){
 micEpoch++;opening=null;const x=capture;capture=null;
 if(x){clearInterval(x.tick);clearTimeout(x.pending);clearTimeout(x.restart);try{x.speech?.abort();}catch{}x.stream.getTracks().forEach(t=>t.stop());x.source.disconnect();x.an.disconnect();}
 afterMic();
 updateMic();if(finish&&x?.mode==='manual')placeHook(extract(x.frames,x.bpm),'manual hum');else if(!silent)tell('Mic off.');
}
async function enableVoice(){
 if(capture||opening){closeMic();return;}
 if(!Recognition||typeof Recognition.available!=='function'||!('processLocally' in Recognition.prototype)){tell('Private speech recognition is unavailable here. Type an edit, or use Hands-free hum.',true);return;}
 const epoch=++micEpoch;opening='live';updateMic();
 try{
  let availability=await Recognition.available(speechOptions);
  if(micEpoch!==epoch)return;
  if(['downloadable','downloading'].includes(availability)&&typeof Recognition.install==='function'){
   tell('Getting the browser’s one-time English speech pack. No mic is open yet.');
   availability=(await Recognition.install(speechOptions))?'available':'unavailable';
  }
  if(micEpoch!==epoch)return;
  if(availability!=='available'){closeMic(false,true);tell('No on-device English speech pack. Type an edit, or use Hands-free hum.',true);return;}
  openMic('live',epoch);
 }catch{if(micEpoch===epoch){closeMic(false,true);tell('On-device speech setup failed. Text commands and Hum manually still work.',true);}}
}
async function openMic(captureMode,epoch=++micEpoch){
 if(!navigator.mediaDevices?.getUserMedia||!audioType){closeMic(false,true);tell('Microphone needs a supported browser on a secure page. Type edits instead.',true);return;}
 opening=captureMode;updateMic();let stream;
 try{
  micRouting=true;audioMode('play-and-record');audioContext();
  if(!running)await ac.resume();
  if(micEpoch!==epoch)return;
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}});
  if(micEpoch!==epoch){stream.getTracks().forEach(t=>t.stop());afterMic();return;}
  const track=stream.getAudioTracks()[0];if(!track||!stream.active)throw Error('inactive');if(running)recoverIfNeeded();
  const source=ac.createMediaStreamSource(stream),an=ac.createAnalyser();an.fftSize=2048;source.connect(an);
  const data=new Float32Array(an.fftSize),start=performance.now(),tracker=phraseTracker();
  const x={mode:captureMode,stream,source,an,frames:[],heardAt:-Infinity,bpm:state.bpm};capture=x;opening=null;updateMic();
  track.addEventListener('ended',()=>{if(capture===x){closeMic(false,true);tell('Microphone disconnected. Use text or reconnect it.',true);}});
  if(captureMode==='live'){
   const rec=new Recognition(), finals=finalTranscriptTracker();let started=performance.now(),shortEnds=0;
   const begin=()=>{started=performance.now();finals.reset();rec.start(track);};
   x.speech=rec;rec.lang='en-US';rec.processLocally=true;rec.continuous=true;rec.interimResults=false;
   rec.onresult=e=>{if(capture!==x)return;for(const result of finals.read(e)){
    const words=result.transcript;
    if(mode==='direct'||interpret(words)?.transport){if(command(words,'on-device speech',true)){x.heardAt=(performance.now()-start)/1000;clearTimeout(x.pending);}}
    else if(words.trim().split(/\s+/).length>=2&&(result.confidence??1)>=.5){x.heardAt=(performance.now()-start)/1000;clearTimeout(x.pending);void submitEdit(words,'on-device speech');}
   }};
   rec.onerror=e=>{if(capture===x&&e.error!=='aborted'&&e.error!=='no-speech'){closeMic(false,true);tell('On-device speech stopped. Type an edit, or use Hands-free hum.',true);}};
   rec.onend=()=>{if(capture!==x)return;shortEnds=performance.now()-started<750?shortEnds+1:0;
    if(shortEnds>=2){closeMic(false,true);tell('Speech could not stay active. Type an edit, or use Hands-free hum.',true);return;}
    x.restart=setTimeout(()=>{if(capture!==x)return;try{begin();}catch{closeMic(false,true);tell('Speech ended. Start listening again, or use text.',true);}},250);
   };
   begin();
  }
  x.tick=setInterval(()=>{
   an.getFloatTimeDomainData(data);const t=(performance.now()-start)/1000,rms=Math.sqrt(data.reduce((sum,v)=>sum+v*v,0)/data.length),n=rms>=.012?pitch(data,ac.sampleRate):null;
   if(captureMode==='manual'){x.frames.push({t,n});if(t>10.5)closeMic(true);return;}
   if(t>600){closeMic(false,true);tell('Mic switched off after 10 minutes. Start listening again to continue.');return;}
   const frames=tracker.push({t,n,active:rms>=.014,bpm:state.bpm});
   if(!frames)return;
   const notes=classifyPhrase(frames,frames[0].bpm);
   if(notes.length&&x.heardAt<frames[0].t-.25){clearTimeout(x.pending);x.pending=setTimeout(()=>{if(capture===x)placeHook(notes,'hands-free hum');},captureMode==='live'?1250:0);}
  },45);
  tell(captureMode==='live'?'Mic on, processed on this device. Speak an edit or hum, then leave a short pause.':captureMode==='auto'?'Hum a steady phrase and pause. This mode does not listen for speech edits.':'Hum now, then tap Finish hum. Mic audio stays on this device.');
 }catch{stream?.getTracks().forEach(t=>t.stop());if(micEpoch===epoch){closeMic(false,true);tell('Could not start the mic or on-device recognition. Try text commands or allow the mic.',true);}}
}
$('voice').onclick=enableVoice;
$('hum').onclick=()=>capture||opening?closeMic(!!capture):openMic('manual');
$('auto-hum').onclick=()=>capture||opening?closeMic():openMic('auto');
$('export').onclick=async()=>{const off=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!off){tell('This browser cannot export audio.',true);return;}const b=$('export');b.disabled=true;try{const s=JSON.parse(JSON.stringify(state));if(s.pending){s.hook=s.pending;s.enabled.melody=true;}const beat=60/s.bpm, c=new off(2,Math.ceil((16*beat+.4)*44100),44100), o=route(c),n=makeNoise(c);for(let i=0;i<64;i++)arrangement(c,o,n,.025+i*beat/4,i,s);const audio=await c.startRendering(),url=URL.createObjectURL(wav(audio)), a=document.createElement('a');a.href=url;a.download='disco-jam-'+s.bpm+'bpm.wav';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);tell('WAV exported: four bars at '+s.bpm+' BPM.');}catch{tell('Could not render the WAV. Try desktop Chrome.',true);}finally{b.disabled=false;}};
const can=$('visual'),ctx=can.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
function draw(){if(!ctx)return;const r=can.getBoundingClientRect(),d=Math.min(2,devicePixelRatio),w=Math.max(1,r.width),h=Math.max(1,r.height);if(can.width!==Math.round(w*d)||can.height!==Math.round(h*d)){can.width=Math.round(w*d);can.height=Math.round(h*d);}ctx.setTransform(d,0,0,d,0,0);
 if(running&&ac){while(queue.length&&queue[0].t<=ac.currentTime){const hit=queue.shift();displayStep=hit.i;visualStep=hit.seq;lastGridTime=hit.t;if(hit.i%4===0)recentKick=ac.currentTime;}$('position').dataset.step=String(visualStep);$('position').dataset.recoveries=String(recoveryCount);$('position').dataset.lastGapMs=String(lastGapMs);$('position').textContent=String(1+Math.floor(displayStep/16)).padStart(2,'0')+' · '+String(1+Math.floor(displayStep%16/4)).padStart(2,'0');pulse=Math.exp(-8*(ac.currentTime-recentKick));}else pulse*=.95;
 const moving=!reduce.matches&&running,phase=moving?(visualStep+Math.min(1,Math.max(0,(ac.currentTime-lastGridTime)*state.bpm/15)))/4:0;
 const key=JSON.stringify([w,h,state.scene,state.palette,state.visualStyle,state.density]);if(moving||key!==visualKey){drawScene(ctx,w,h,state,phase,moving?pulse:0);visualKey=key;}requestAnimationFrame(draw);
}
addEventListener('pagehide',()=>{job?.abort();model?.destroy();model=null;if(running)stop();closeMic(false,true);});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(capture||opening)closeMic(false,true);}else{retried=false;recoverIfNeeded();}});
sync();updateMic();tell('Ready at 122 BPM. Play the groove, then try Darker chords or Stadium sunset.');requestAnimationFrame(draw);
