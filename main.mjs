import {planVocabulary,suggestions} from './vocabulary.mjs';
import {compareClips,renderVocabularyClip} from './vocabulary-audio.mjs';
import { makeNoise, arrangement, route, gridSpan } from "./sound.mjs";
import { pitch, extract } from "./pitch.mjs";
import { wav } from "./wav.mjs";
import {makeZip} from "./zip.mjs";
import { applyAction, commitPendingHook, createState } from "./actions.mjs";
import {applyBatch} from "./performance.mjs";
import {planPrompt} from "./prompting.mjs";
import {phraseTracker, classifyPhrase, finalTranscriptTracker} from "./phrasing.mjs";
import {drawScene} from "./scene.mjs";
import {composerRules,decodePlan,requestText,schema} from "./composer.mjs";
const $=id=>document.getElementById(id), spec={drums:'Drums',bass:'Bass',keys:'Keys',perc:'Tambourine',melody:'Hook',vocal:'Vocal take'};
const state=createState();
let take=null,takeEpoch=0,takeStartAt=0,pcmWorklet=null;
const past=[],future=[];let historyQueued=null;
let sampleBank=null,sampleLoad=null,partialOffer=null,promptSerial=0;
let target=null,staged=[],mode="direct",model=null,job=null,lastPlan="",initializing=false;
let recoveryCount=0,lastGapMs=0,visualKey="",editRevision=0;
let ac, master, noise, running=false, timer, step=0, next=0, queue=[], displayStep=0, visualStep=0, lastGridTime=0, lastSpan=.125, pulse=0, recentKick=-1, session=0;
const audioType=window.AudioContext||window.webkitAudioContext;
function tell(s,error=false){const el=$('status');el.textContent=s;el.toggleAttribute('data-error',error);el.removeAttribute('data-audio-recovery');el.removeAttribute('data-vocal-queued');}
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

function schedule(){if(!running||ac.state!=='running')return;if(next<ac.currentTime-.12){recoveryCount++;lastGapMs=Math.round((ac.currentTime-next)*1000);next=ac.currentTime+.025;}while(next<ac.currentTime+.10){if(staged.length&&step%4===0)flushEdits(step%16!==0);if(historyQueued&&step%historyQueued.steps===0){const {direction}=historyQueued;historyQueued=null;applyHistory(direction);}if(step%64===0&&state.pending){commitPendingHook(state);sync();if($('status').hasAttribute('data-vocal-queued'))tell('Your hook is playing with recorded vowel samples.');}const seq=step++,i=seq%64;arrangement(ac,master,noise,next,i,state,sampleBank,seq>=takeStartAt?take:null);const span=gridSpan(state.bpm,state.swing,i);queue.push({t:next,i,seq,span,kick:state.enabled.drums&&state.mix.drums>0&&state.drumPattern.kick.includes(i%16)});next+=span;}}
async function play(){stopWordAudio();if(running){recoverIfNeeded({gesture:true});return;}if(!audioType){tell('This browser does not support browser audio.',true);return;}const request=++session;try{audioMode(micRouting?'play-and-record':'playback');audioContext();await ac.resume();if(request!==session)return;master=route(ac);noise=noise||makeNoise(ac);running=true;step=0;takeStartAt=0;queue=[];next=ac.currentTime+.05;schedule();timer=setInterval(schedule,22);sync();tell('Groove playing. Try “add tambourine” or “make the keys an organ”.');}catch{tell('Could not start audio. Try Play groove in desktop Chrome.',true)}}
function stop(){stopWordAudio();session++;clearInterval(timer);clearTimeout(recoveryTimer);clearTimeout(noticeTimer);retried=false;if(master&&ac)master.gain.setTargetAtTime(.0001,ac.currentTime,.02);running=false;queue=[];if(!micRouting)audioMode('auto');flushEdits();if(historyQueued){const {direction}=historyQueued;historyQueued=null;applyHistory(direction);}sync();tell('Groove paused. Your changes are still here.');}
// A future adapter receives this function as a callback, not access to the DOM or audio clock.
function pushHistory(snapshot){past.push(snapshot);if(past.length>24)past.shift();future.length=0;}
function applyHistory(direction){wordMemory=[];lastWordMoves=[];const from=direction==='undo'?past:future,to=direction==='undo'?future:past;const snapshot=from.pop();if(!snapshot){tell(`Nothing to ${direction}.`);sync();return;}to.push(structuredClone(state));Object.assign(state,snapshot);target=null;lastPlan='';editRevision++;dismissPartial();sync();tell(direction==='undo'?'Undid the last studio edit.':'Restored the last undone studio edit.');}
function requestHistory(direction){if(historyQueued){tell('Wait for the queued revision.');return false;}if(!(direction==='undo'?past.length||staged.length:future.length&&!staged.length)){tell(`Nothing to ${direction}.`);return false;}editRevision++;dismissPartial();if(running){const snapshot=(direction==='undo'?past:future).at(-1),mayChangeHook=staged.some(x=>x.actions.some(a=>a.type==='hook.replace'))||!!snapshot&&(JSON.stringify(snapshot.hook)!==JSON.stringify(state.hook)||JSON.stringify(snapshot.pending)!==JSON.stringify(state.pending));historyQueued={direction,steps:mayChangeHook?64:16};tell(`${direction==='undo'?'Undo':'Redo'} queued for the next ${mayChangeHook?'four-bar loop':'bar'}.`);sync();}else applyHistory(direction);return true;}
function dispatch(candidate, source='controls') {
  if(historyQueued){tell('Wait for the queued revision before editing.');return {ok:false};}
  const snapshot=structuredClone(state);const result=applyAction(state,candidate,{running});
  if (!result.ok) {tell(result.error,true);return result;}
  pushHistory(snapshot);editRevision++;
  const entry=document.createElement('li');
  entry.textContent=`${source}: ${result.message}`;
  $('events').prepend(entry);
  if ($('events').children.length>6) $('events').lastElementChild.remove();
  sync();tell(result.message);return result;
}
function tempo(n, source='controls'){return dispatch({type:'tempo.set',bpm:n},source);}
const visualOnly=actions=>actions.every(a=>a.type.startsWith('visual.'));
const nextCue=actions=>visualOnly(actions)&&staged.every(x=>visualOnly(x.actions))?'beat':'bar';
function flushEdits(visualCue=false){let count=staged.length;if(visualCue){const firstMusic=staged.findIndex(x=>!visualOnly(x.actions));if(firstMusic>=0)count=firstMusic;}if(!count)return;const pending=staged.splice(0,count);for(const {actions,source,started,providerMs,summary} of pending){const snapshot=structuredClone(state),result=applyBatch(state,actions,{running});if(result.ok){pushHistory(snapshot);if(summary)lastPlan=summary;const entry=document.createElement('li');entry.textContent=`${source}: ${result.message}`;if(started!==undefined){entry.dataset.requestMs=String(Math.round(performance.now()-started));if(providerMs!==undefined)entry.dataset.providerMs=String(providerMs);}$('events').prepend(entry);if($('events').children.length>6)$('events').lastElementChild.remove();}const vocal=result.ok&&actions.some(a=>a.type==='patch.set'&&a.patch==='vocal chop');tell(vocal?(state.pending?'Recorded vocal samples selected. Your captured hook joins at the next four-bar loop.':'Vocal chop is on. The melody uses recorded vowel samples, not a converted voice.'):(source==='sound words'&&result.ok&&summary?summary:result.message||result.error),!result.ok);if(vocal&&state.pending)$('status').setAttribute('data-vocal-queued','');}sync();}
function projectedStudio(){const future=structuredClone(state);for(const entry of staged)applyBatch(future,entry.actions,{running});return future;}
function clearPartial(){partialOffer=null;$('apply-partial').hidden=true;}
function offerPartial(plan,source,started,providerMs){
 partialOffer={plan,source,started,providerMs,revision:editRevision,serial:promptSerial};
 $('apply-partial').hidden=false;$('apply-partial').textContent=`Apply ${plan.actions.length} supported edit${plan.actions.length===1?'':'s'} only`;
 tell(`${plan.reason||plan.summary} Nothing applied. Review the supported edits below.`);
 const peek=applyBatch(projectedStudio(),plan.actions,{running});$('partial-summary').textContent=peek.ok?peek.message:'';$('partial-summary').hidden=!peek.ok;
}
function dismissPartial(){clearPartial();$('partial-summary').hidden=true;$('partial-summary').textContent='';}
async function queueStudio(plan,source,{started,providerMs,serial=promptSerial}={}){
 if(historyQueued){tell('Wait for the queued revision before editing.');return false;}
 const rev=editRevision,needsSample=plan.actions.some(x=>x.type==='patch.set'&&x.patch==='vocal chop');
 try{if(needsSample&&!sampleBank){tell('Loading recorded vocal samples. The groove keeps playing.');await loadVocalSamples();}}
 catch{if(serial===promptSerial)tell('Vocal samples could not load. No edits applied. Try Vocal chop again.',true);return false;}
 if(serial!==promptSerial)return false;
 if(rev!==editRevision){tell('The studio changed while this edit was getting ready. Nothing was overwritten. Try the request again.');return false;}
 const check=applyBatch(projectedStudio(),plan.actions,{running});
 if(!check.ok||staged.length>=12){tell(check.error||'Wait for the next bar before adding more edits.',true);return false;}
 const cue=nextCue(plan.actions);target=plan.target||target;editRevision++;
 staged.push({actions:plan.actions,source,started,providerMs,summary:plan.summary});
 const detail=needsSample?'Vocal chop uses recorded vocal samples on the melody, not a conversion of your voice.':check.message;
 if(running)tell(`Queued for the next ${cue}: ${detail}`);else{flushEdits();if(needsSample)tell(detail);}
 return true;
}
function setLayer(layer,enabled,source){return dispatch({type:'layer.set',layer,enabled},source);}
function sync(){ syncWordUI();fillRhythmDraft();$('quick-edit').textContent=state.enabled.perc?'Mute tambourine':'Try tambourine';$('undo').disabled=!!historyQueued||!(past.length||staged.length);$('redo').disabled=!!historyQueued||!future.length||!!staged.length;$('layer-vocal').disabled=!take;$('discard-vocal').disabled=!take;$('vocal-take-status').textContent=take?`Vocal take ready · ${Math.min(take.buffer.duration,960/state.bpm).toFixed(1)} s in this loop`:'No vocal take yet.';$('rhythm-status').textContent=`${state.swing}% swing · `+Object.entries(state.drumPattern).map(([part,steps])=>`${part}: ${steps.map(n=>n+1).join(', ')||'off'}`).join(' · ');for(const k of Object.keys(spec))$('layer-'+k).setAttribute('aria-pressed',String(state.enabled[k]));$('tempo').value=state.bpm;const custom=$('scene-custom');custom.value=String(state.density);custom.hidden=[.5,1,1.5].includes(state.density);custom.textContent=`Custom (${Math.round(state.density*100)}%)`;$('scene-detail').value=String(state.density);$('patches').textContent=state.keys+' keys · '+state.bass+' bass · '+(state.pending?state.pending.length+' hook notes queued':state.hook.length?state.hook.length+' hook notes':state.lead+' hook synth')+(state.lead==='vocal chop'?' · recorded vocal chop':'');$('chord').textContent=state.voicings?'CUSTOM HARMONY':state.prog.join(' / ');$('scene').textContent=state.scene.toUpperCase();$('visual').setAttribute('aria-label',`${state.scene} three-dimensional scene`);const interrupted=running&&ac?.state!=='running';$('meter').textContent=interrupted?'AUDIO PAUSED':running?'LIVE · '+state.bpm+' BPM':'READY';$('play').textContent=interrupted?'Resume audio':running?'Pause groove':'Play groove';$('play').setAttribute('aria-pressed',String(running&&!interrupted));}
for(const [k, label] of Object.entries(spec)){const el=document.createElement('button');el.textContent=label;el.id='layer-'+k;el.addEventListener('click',()=>setLayer(k,!state.enabled[k]));$('layers').append(el)}
for(const s of ['Darker chords, keep the bass','Make them an organ','Stadium sunset','Orbit ice','Tunnel neon','Add tambourine']){const el=document.createElement('button');el.textContent=s;el.addEventListener('click',()=>void submitEdit(s,'shortcut'));$('examples').append(el);}
$('play').onclick=()=>running&&ac?.state==='running'?stop():play();$('tempo').onchange=()=>{const n=Number($('tempo').value);if(n>=65&&n<=170){tempo(n);tell('Tempo set to '+state.bpm+' BPM.')}else{sync();tell('Pick a tempo from 65 to 170 BPM.',true);}};
$('scene-detail').onchange=()=>dispatch({type:'visual.density',density:Number($('scene-detail').value)});
$('command').onsubmit=e=>{e.preventDefault();submitEdit($('request').value);};
const browserOptions={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]};
const modeStatus=$('composer-mode');
function directMode(){job?.abort();job=null;mode='direct';$('direct-composer').hidden=true;modeStatus.textContent='Studio controls: band, mix, captured hooks and 3D scenes.';}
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
function loadVocalSamples(){
 if(sampleBank)return Promise.resolve(sampleBank);
 if(!audioType)return Promise.reject(Error('audio unavailable'));
 if(!sampleLoad){const ctx=audioContext();sampleLoad=Promise.all([[57.45,'./vocal-ah-a.mp3'],[59.8,'./vocal-ah-c.mp3']].map(async([note,url])=>{
  const response=await fetch(url,{signal:AbortSignal.timeout(5000)});if(!response.ok)throw Error('sample unavailable');return {note,buffer:await ctx.decodeAudioData(await response.arrayBuffer())};
 })).then(bank=>{sampleBank=bank;return bank;}).finally(()=>{sampleLoad=null;});}
 return sampleLoad;
}
$('vocal-chop').onclick=()=>void submitEdit('Play my hook with vocal chop','controls');
$('apply-partial').onclick=()=>{const x=partialOffer;dismissPartial();if(!x||x.revision!==editRevision||x.serial!==promptSerial){tell('The studio changed. Repeat the request to review fresh edits.');return;}void queueStudio(x.plan,x.source,x);};
async function submitEdit(raw,source='text',quiet=false){
 const text=raw.trim();if(!text)return false;
 const serial=++promptSerial;dismissPartial();
 const word=getWordPlan(text);
 if(word){job?.abort();job=null;return handleWord(word,serial);}
 if(!/^(?:nice|good|great|perfect|love it|sounds good)[.!?]*$/i.test(text))clearWordPreview();
 const local=planPrompt(text,{state:projectedStudio(),target});
 if(local.kind==='transport'){local.transport==='play'?play():stop();return true;}
 if(local.kind==='export'){if(local.pack)void exportPack();else void exportWave(local.stem,local.exact);return true;}
 if(local.kind==='history')return requestHistory(local.direction);
 if(local.kind==='ready')return queueStudio(local,source,{started:performance.now(),serial});
 if(local.kind==='partial'){offerPartial(local,source,performance.now());return false;}
 if(local.kind!=='unknown'||mode==='direct'){if(!quiet||local.kind!=='unknown')tell(local.reason,local.kind==='unknown');return false;}
 if(job){job.abort();job=null;}
 const chosen=mode,started=performance.now(),revision=editRevision,controller=new AbortController();job=controller;
 tell('Composing an edit. The groove keeps playing.');
 try{
  const prompt=requestText(text,projectedStudio(),staged.filter(x=>x.summary).at(-1)?.summary||lastPlan);let raw,providerMs;
  if(chosen==='helium'){
   const response=await fetch('./api/composer',{method:'POST',headers:{'content-type':'application/json'},body:prompt,signal:controller.signal});const result=await response.json();
   if(!response.ok)throw Error(result.error||'Helium could not complete this edit.');raw=result.raw;providerMs=result.providerMs;
  }else{
   const clone=await model.clone({signal:controller.signal});try{raw=await clone.prompt(prompt,{responseConstraint:schema,signal:controller.signal});}finally{clone.destroy();}
   providerMs=Math.round(performance.now()-started);
  }
  if(controller.signal.aborted||mode!==chosen||serial!==promptSerial)return false;
  if(revision!==editRevision){tell('You changed the studio while the composer was thinking. Nothing was overwritten. Try the request again.');return false;}
  const plan=decodePlan(raw,projectedStudio(),text),source=chosen==='helium'?'Helium':'on-device composer';
  if(!plan.ok){tell(plan.error,true);return false;}
  if(plan.kind==='partial'){offerPartial(plan,source,started,providerMs);return false;}
  if(plan.kind!=='ready'){tell(plan.summary+' Nothing applied.');return false;}
  return await queueStudio(plan,source,{started,providerMs,serial});
 }catch(e){if(!controller.signal.aborted&&serial===promptSerial)tell(chosen==='helium'?e.message:'The browser model could not complete this edit. The groove is still playing.',true);return false;}
 finally{if(job===controller)job=null;}
}
let wordPreview=null,wordMemory=[],lastWordMoves=[],wordNode=null,wordGain=null,wordGeneration=0,wordChipKey=null;
const getWordPlan=text=>{
 const valid=wordPreview&&wordPreview.rev===editRevision&&!historyQueued;
 const plainLess=/^(?:(?:ok(?:ay)?|good|great)[,.]? )?(?:a little |a bit )?less[.!?]*$/i.test(text.trim());
 const history=plainLess?lastWordMoves:wordMemory;
 const plan=planVocabulary(text,valid?wordPreview.draft:projectedStudio(),valid?wordPreview.plan.moves:history);
 // Only a relative follow-up inherits a pending draft. A new request starts from the project.
 if(valid&&plan?.kind==='preview'&&!plan.moves.some(x=>x.description.startsWith('I dialed back')))return planVocabulary(text,projectedStudio(),wordMemory);
 return plan;
};
function stopWordAudio({handoff=false}={}){
 const current=wordNode;if(!current)return;wordNode=null;
 current.onended=null;try{current.stop();}catch{}current.disconnect();wordGain?.disconnect();wordGain=null;
 if(!handoff&&running&&master&&ac)master.gain.setTargetAtTime(.72,ac.currentTime,.018);
 for(const id of ['vocab-original','vocab-draft'])$(id).setAttribute('aria-pressed','false');
 if(!handoff&&!running&&!micRouting)audioMode('auto');
}
function clearWordPreview(){wordGeneration++;stopWordAudio();wordPreview=null;$('vocab-preview').hidden=true;}
function syncWordUI(){
 if(wordPreview&&(wordPreview.rev!==editRevision||wordPreview.voice!==take?.buffer||historyQueued))clearWordPreview();
 const words=suggestions(state),key=words.join();if(key===wordChipKey)return;wordChipKey=key;
 $('vocab-help').textContent=words.length?'Tap a word to hear it on the same two bars. Keep only what you like.':'Turn on keys, drums or bass to hear a word on your groove.';
 const box=$('vocab-chips');const previous=box.contains(document.activeElement)?document.activeElement.dataset.word:null;box.replaceChildren();
 for(const word of words){const b=document.createElement('button');b.type='button';b.dataset.word=word;b.textContent=word[0].toUpperCase()+word.slice(1);b.setAttribute('aria-label',`${b.textContent}: hear the difference`);b.onclick=()=>void submitEdit(word,'sound word');box.append(b);}
 if(previous)([...box.children].find(b=>b.dataset.word===previous)||box.firstElementChild||$('request')).focus();
}
function previewBlocked(){return opening||capture&&capture.mode!=='live';}
async function hearWord(p,which,sequence=false,handoff=false){
 if(!p||p!==wordPreview||p.rev!==editRevision||previewBlocked())return false;
 stopWordAudio({handoff});
 if(ac.state!=='running'){try{await ac.resume();}catch{return false;}}
 if(p!==wordPreview||p.rev!==editRevision||ac.state!=='running'||previewBlocked())return false;
 if(running&&master)master.gain.setTargetAtTime(.0001,ac.currentTime,.018);
 else if(!micRouting)audioMode('playback');
 const nextNode=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+.06;
 g.gain.value=p.gains[which];nextNode.buffer=which==='draft'?p.draftAudio:p.original;nextNode.connect(g).connect(ac.destination);
 wordNode=nextNode;wordGain=g;
 $('vocab-original').setAttribute('aria-pressed',String(which==='original'));$('vocab-draft').setAttribute('aria-pressed',String(which==='draft'));
 nextNode.onended=()=>{if(wordNode!==nextNode)return;if(sequence&&which==='original'&&!previewBlocked())void hearWord(p,'draft',false,true).then(ok=>{if(!ok&&wordNode===nextNode)stopWordAudio();else if(!ok&&!wordNode&&running&&master)master.gain.setTargetAtTime(.72,ac.currentTime,.018);});else stopWordAudio();};
 nextNode.start(t);return true;
}
async function offerWord(plan,serial){
 if(historyQueued||previewBlocked()){tell('Finish recording or the queued edit before comparing sounds. Nothing changed.');return false;}
 const prior=wordPreview&&wordPreview.rev===editRevision?wordPreview:null;
 const changed=plan.moves.find(x=>x.description.startsWith('I dialed back'));
 if(prior&&changed){
  const moves=prior.plan.moves.map(x=>x.field===changed.field?changed:x);
  plan={...plan,moves,actions:moves.map(x=>({type:'vocab.set',field:x.field,value:x.value}))};
 }
 clearWordPreview();const rev=editRevision,generation=wordGeneration,base=projectedStudio(),draft=structuredClone(base),voice=take?.buffer;
 if(base.pending){tell('Wait for the queued melody to begin, then compare sounds. Nothing changed.');return false;}
 const checked=applyBatch(draft,plan.actions),Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 if(!checked.ok||!Offline||!audioType){tell(checked.error||'This browser cannot make sound comparisons. Nothing changed.',true);return false;}
 try{
  if(!running&&!micRouting)audioMode('playback');
  const ctx=audioContext();
  // Ask for audio permission in the initiating gesture, before offline rendering.
  if(ctx.state!=='running')void ctx.resume().catch(()=>{});
  tell('Getting the same two bars ready to compare. Nothing changed.');
  const [original,change]=await Promise.all([renderVocabularyClip(Offline,base,sampleBank,voice?{buffer:voice}:null),renderVocabularyClip(Offline,draft,sampleBank,voice?{buffer:voice}:null)]);
  if(generation!==wordGeneration||serial!==promptSerial)return false;
  if(rev!==editRevision||voice!==take?.buffer||historyQueued||previewBlocked()){tell('The studio changed before the comparison was ready. Try again.');return false;}
  const gains=compareClips(original,change);
  const p={rev,voice,plan,draft,original,draftAudio:change,gains};
  wordPreview=p;$('vocab-description').textContent=`${plan.description} Preview only.`;$('vocab-preview').hidden=false;
  tell('Compare the original and the change. Nothing changes until you keep it.');
  if(ctx.state!=='running'||!await hearWord(p,'original',true))tell('Tap Hear original or Hear change to start audio. Nothing changed.');
  return true;
 }catch(e){if(serial===promptSerial&&generation===wordGeneration)tell(e.message?.startsWith('This comparison')||e.message?.startsWith('That change')?e.message:'Could not play a sound comparison. Nothing changed.',true);return false;}
}
async function keepWord(serial=++promptSerial){
 const preview=wordPreview;if(!preview||preview.rev!==editRevision||preview.voice!==take?.buffer||historyQueued||previewBlocked()){tell('There is no current comparison to keep. Try a sound word first.');return false;}
 const {plan}=preview;
 // Keep the last effective move on each dimension only when the batch is accepted.
 const ok=await queueStudio({...plan,summary:plan.description},'sound words',{serial});
 if(ok){lastWordMoves=plan.moves;wordMemory=[...wordMemory.filter(x=>!plan.moves.some(y=>y.field===x.field)),...plan.moves];clearWordPreview();tell(running?`At the next bar: ${plan.description}`:plan.description);$('request').focus({preventScroll:true});}
 return ok;
}
async function handleWord(word,serial){
 if(word.kind==='keep')return keepWord(serial);
 if(word.kind==='replay'){if(!await hearWord(wordPreview,word.which))tell('Try a sound word before replaying a comparison.');return true;}
 if(word.kind!=='preview'){stopWordAudio();tell(`${word.reason} ${/nothing changed/i.test(word.reason)?'':'Nothing changed.'}`.trim());return false;}
 return offerWord(word,serial);
}
$('quick-words').onclick=()=>{const first=$('vocab-chips').firstElementChild;$('vocabulary').scrollIntoView({block:'center',behavior:'instant'});(first||$('request')).focus({preventScroll:true});};
$('vocab-original').onclick=()=>void hearWord(wordPreview,'original');
$('vocab-draft').onclick=()=>void hearWord(wordPreview,'draft');
$('vocab-keep').onclick=()=>void keepWord();
$('vocab-less').onclick=()=>void submitEdit('a little less','sound words');
$('vocab-dismiss').onclick=()=>{clearWordPreview();tell('Preview closed. Nothing changed.');($('vocab-chips').firstElementChild||$('request')).focus();};
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let capture=null,micEpoch=0,opening=null;
const speechOptions={langs:['en-US'],processLocally:true};
function updateMic(){
 const vocal=capture?.mode==='vocal'||opening==='vocal';
 $('record-vocal').textContent=vocal?(capture?'Finish vocal take':'Cancel mic setup'):'Record vocal take';$('record-vocal').disabled=!!((capture||opening)&&!vocal)||!(window.MediaRecorder||window.AudioWorkletNode);$('record-vocal').setAttribute('aria-pressed',String(vocal));
 const live=capture?.mode==='live'||opening==='live', manual=capture?.mode==='manual'||opening==='manual', auto=capture?.mode==='auto'||opening==='auto';
 $('voice').textContent=live?(opening?'Cancel mic setup':'Turn mic off'):'Listen: talk or hum';$('voice').setAttribute('aria-pressed',String(live));$('voice').disabled=!!(manual||auto||vocal);
 $('hum').textContent=manual?(capture?'Finish hum':'Cancel mic'):'Hum manually';$('hum').setAttribute('aria-pressed',String(manual));$('hum').disabled=!!(live||auto||vocal);$('quick-hum').textContent=manual?(capture?'Finish hum':'Cancel mic setup'):'Hum a melody';$('quick-hum').disabled=$('hum').disabled;$('quick-hum').setAttribute('aria-pressed',String(manual));$('auto-hum').textContent=auto?'Turn mic off':'Hands-free hum';$('auto-hum').setAttribute('aria-pressed',String(auto));$('auto-hum').disabled=!!(live||manual||vocal);
}
function placeHook(notes,source){if(notes.length)dispatch({type:'hook.replace',notes},source);else tell('No clear sustained notes found. Try humming steadily in headphones.',true);}
function closeMic(finish=false,silent=false){
 micEpoch++;opening=null;const x=capture;capture=null;
 if(x){clearInterval(x.tick);clearTimeout(x.pending);clearTimeout(x.restart);try{x.speech?.abort();}catch{}if(x.recorder?.state==='recording'){x.keep=finish;x.recorder.stop();}x.finishPcm?.(finish);x.stream.getTracks().forEach(t=>t.stop());x.source?.disconnect();x.an?.disconnect();}
 afterMic();
 updateMic();if(finish&&x?.mode==='manual')placeHook(extract(x.frames,x.bpm),'manual hum');else if(finish&&x?.mode==='vocal')tell('Preparing your vocal take on this device.');else if(!silent)tell('Mic off.');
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
 stopWordAudio();
 if(!navigator.mediaDevices?.getUserMedia||!audioType){closeMic(false,true);tell('Microphone needs a supported browser on a secure page. Type edits instead.',true);return;}
 opening=captureMode;updateMic();let stream;
 try{
  micRouting=true;audioMode('play-and-record');audioContext();
  if(!running)await ac.resume();
  if(micEpoch!==epoch)return;
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}});
  if(micEpoch!==epoch){stream.getTracks().forEach(t=>t.stop());afterMic();return;}
  const track=stream.getAudioTracks()[0];if(!track||!stream.active)throw Error('inactive');if(running)recoverIfNeeded();
  if(captureMode==='vocal'){
   const token=++takeEpoch,x={mode:'vocal',stream,keep:false};
   if(window.MediaRecorder){
    const recorder=new MediaRecorder(stream),parts=[];x.recorder=recorder;
    recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
    recorder.onerror=()=>{if(capture===x){closeMic(false,true);tell('Vocal recording stopped. You can import a take instead.',true);}};
    recorder.onstop=()=>{if(x.keep&&token===takeEpoch)void loadTake(new Blob(parts,{type:recorder.mimeType}),token);};recorder.start(250);
   }else if(window.AudioWorkletNode&&ac.audioWorklet){
    if(!pcmWorklet)pcmWorklet=ac.audioWorklet.addModule('./vocal-capture.mjs').catch(e=>{pcmWorklet=null;throw e;});await pcmWorklet;
    if(micEpoch!==epoch){stream.getTracks().forEach(t=>t.stop());return;}
    const source=ac.createMediaStreamSource(stream),node=new AudioWorkletNode(ac,'local-vocal-pcm'),quiet=ac.createGain(),chunks=[];
    quiet.gain.value=0;source.connect(node).connect(quiet).connect(ac.destination);let finishTimer;
    const disconnect=()=>{clearTimeout(finishTimer);node.port.close();source.disconnect();node.disconnect();quiet.disconnect();};
    node.port.onmessage=({data})=>{if(data.pcm)chunks.push(data.pcm);if(data.done){disconnect();if(token!==takeEpoch)return;const size=chunks.reduce((n,c)=>n+c.length,0);if(!size){tell('No audible vocal was captured. Try an import.',true);return;}const buf=ac.createBuffer(1,size,ac.sampleRate),pcm=buf.getChannelData(0);let offset=0;for(const chunk of chunks){pcm.set(chunk,offset);offset+=chunk.length;}installTake(buf,token);}};
    x.finishPcm=keep=>{if(!keep){disconnect();return;}finishTimer=setTimeout(()=>{disconnect();if(token===takeEpoch)tell('Could not finish the local take. Try recording again or import a short file.',true);},1200);node.port.postMessage('finish');};
   }else throw Error('no local recorder');
   capture=x;opening=null;updateMic();
   track.addEventListener('ended',()=>{if(capture===x){closeMic(false,true);tell('Microphone disconnected. No take kept.',true);}});
   x.restart=setTimeout(()=>{if(capture===x)closeMic(true);},Math.min(15000,960000/state.bpm));tell('Recording your vocal locally. Use headphones, then tap Finish vocal take.');return;
  }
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
    const plan=planPrompt(words,{state:projectedStudio(),target});
    if(getWordPlan(words)||plan.kind!=='unknown'||(mode!=='direct'&&words.trim().split(/\s+/).length>=2&&(result.confidence??1)>=.5)){
     x.heardAt=(performance.now()-start)/1000;clearTimeout(x.pending);void submitEdit(words,'on-device speech',true);
    }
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
$('quick-hum').onclick=()=>$('hum').click();
$('quick-type').onclick=()=>{const field=$('request');field.scrollIntoView({block:'center'});field.focus({preventScroll:true});};
$('quick-edit').onclick=()=>void submitEdit(projectedStudio().enabled.perc?'Mute tambourine':'Add tambourine','shortcut');
$('auto-hum').onclick=()=>capture||opening?closeMic():openMic('auto');
function stopTake(){if(take)for(const node of take.nodes)try{node.stop();}catch{}}
function resetRevision(){const pending=staged.length;staged=staged.filter(x=>!x.actions.some(a=>a.layer==='vocal'||a.type==='vocal.tone'));for(const snapshot of [...past,...future]){snapshot.hasVocal=state.hasVocal;snapshot.enabled.vocal=state.enabled.vocal;snapshot.vocalTone=state.vocalTone;snapshot.mix.vocal=state.mix.vocal;}editRevision++;dismissPartial();return pending!==staged.length;}
function installTake(buffer,token){
 if(token!==takeEpoch)return;
 if(buffer.duration<.08||buffer.duration>30||buffer.numberOfChannels>2){tell('Choose mono or stereo audio from 0.08 to 30 seconds.',true);return;}
 let peak=0;for(let k=0;k<buffer.numberOfChannels;k++){const pcm=buffer.getChannelData(k);for(let i=0;i<pcm.length;i++)if(Math.abs(pcm[i])>peak)peak=Math.abs(pcm[i]);}
 if(peak<.003){tell('No audible vocal found. Record again or choose another file.',true);return;}
 stopTake();take={buffer,nodes:new Set()};state.hasVocal=true;state.enabled.vocal=true;state.vocalTone='natural';const cancelled=resetRevision();takeStartAt=running?Math.ceil(step/64)*64:0;sync();tell((running?'Vocal take ready for the next four-bar loop. It stays on this device.':'Vocal take ready. Press Play groove to hear it. It stays on this device.')+(cancelled?' A queued edit involving the previous take was cancelled.':''));
}
async function loadTake(blob,token=++takeEpoch){
 if(!blob?.size||blob.size>12*1024**2){tell('Use a nonempty audio file up to 12 MB.',true);return;}
 try{audioContext();installTake(await ac.decodeAudioData(await blob.arrayBuffer()),token);}
 catch{if(token===takeEpoch)tell('Could not read this audio. Try a short WAV or MP3.',true);}
}
$('record-vocal').onclick=()=>capture||opening?closeMic(!!capture):openMic('vocal');
$('import-vocal').onclick=()=>$('vocal-file').click();$('vocal-file').onchange=e=>{const file=e.target.files?.[0];e.target.value='';if(file)void loadTake(file);};
$('discard-vocal').onclick=()=>{takeEpoch++;stopTake();take=null;state.hasVocal=false;state.enabled.vocal=false;const cancelled=resetRevision();sync();tell('Vocal take discarded. The original file, if any, was not changed.'+(cancelled?' A queued edit involving the take was cancelled.':''));};
const rhythmDraft=new Map(),drumButtons={};let draftSwing=null;
for(const [instrument,label] of [['kick','Kick'],['snare','Snare'],['hat','Hi-hat']]){
 const group=document.createElement('fieldset'),legend=document.createElement('legend'),bars=document.createElement('div');
 legend.textContent=label;group.append(legend,bars);bars.className='step-bars';drumButtons[instrument]=[];
 for(let beat=0;beat<4;beat++){
  const g=document.createElement('div');g.className='step-beat';g.setAttribute('role','group');g.setAttribute('aria-label',`Beat ${beat+1}`);bars.append(g);
  for(let j=0;j<4;j++){
   const step=beat*4+j,button=document.createElement('button');button.type='button';button.dataset.step=String(step+1);button.dataset.lane=instrument;button.setAttribute('aria-label',`${label} step ${step+1}`);button.textContent=step+1;button.tabIndex=step===0?0:-1;
   drumButtons[instrument].push(button);g.append(button);
   const activate=index=>{for(const [i,b] of drumButtons[instrument].entries())b.tabIndex=i===index?0:-1;};
   button.onfocus=()=>activate(step);
   button.onclick=()=>{const key=instrument+step,current=projectedStudio().drumPattern[instrument].includes(step),next=button.getAttribute('aria-pressed')!=='true';if(next===current)rhythmDraft.delete(key);else rhythmDraft.set(key,next);fillRhythmDraft();};
   button.onkeydown=e=>{const offsets={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8};const next=e.key==='Home'?0:e.key==='End'?15:Object.hasOwn(offsets,e.key)?(step+offsets[e.key]+16)%16:null;if(next!==null){e.preventDefault();activate(next);drumButtons[instrument][next].focus();}};
  }
 }
 $('rhythm-grid').append(group);
}
function fillRhythmDraft(){
 const s=projectedStudio();for(const [instrument,buttons] of Object.entries(drumButtons))for(const [i,b] of buttons.entries())b.setAttribute('aria-pressed',String(rhythmDraft.get(instrument+i)??s.drumPattern[instrument].includes(i)));
 if(draftSwing===null||document.activeElement!==$('rhythm-swing'))$('rhythm-swing').value=draftSwing??s.swing;
 $('rhythm-reset').disabled=!rhythmDraft.size&&draftSwing===null;
}
$('rhythm-swing').oninput=()=>{draftSwing=$('rhythm-swing').value;$('rhythm-reset').disabled=false;};
$('rhythm-reset').onclick=()=>{rhythmDraft.clear();draftSwing=null;fillRhythmDraft();tell('Drum draft reset. No studio changes.');};
$('rhythm-form').onsubmit=async event=>{
 event.preventDefault();const baseline=projectedStudio(),actions=[];
 for(const instrument of Object.keys(drumButtons)){
  const steps=Array.from({length:16},(_,i)=>i).filter(i=>rhythmDraft.get(instrument+i)??baseline.drumPattern[instrument].includes(i));
  if(steps.length!==baseline.drumPattern[instrument].length||steps.some((n,i)=>n!==baseline.drumPattern[instrument][i]))actions.push({type:'rhythm.steps',instrument,steps});
 }
 if(draftSwing!==null&&Number(draftSwing)!==baseline.swing)actions.push({type:'rhythm.swing',percent:Number(draftSwing)});
 if(!actions.length){tell('Drum pattern is already set.');return;}
 if(await queueStudio({actions,target:'drums'},'controls')){rhythmDraft.clear();draftSwing=null;fillRhythmDraft();}
};
$('undo').onclick=()=>requestHistory('undo');$('redo').onclick=()=>requestHistory('redo');
const waveRate=44100;let exporting=false;
function setExporting(active){exporting=active;for(const id of ['export','export-loop','export-stem','export-pack'])$(id).disabled=active;}
function exportSnapshot(){const s=structuredClone(state);if(s.pending){s.hook=s.pending;s.enabled.melody=true;}return {s,samples:sampleBank,voice:take?{buffer:take.buffer}:null};}
async function renderWave(off, snapshot, stem, loopOnly){
 const {samples,voice}=snapshot,s=structuredClone(snapshot.s);if(stem)for(const lane of Object.keys(s.enabled))s.enabled[lane]=lane===stem;
 const beat=60/s.bpm,c=new off(2,Math.round((16*beat+(loopOnly?0:.4))*waveRate),waveRate),o=route(c),n=makeNoise(c);let t=loopOnly?0:.025;
 for(let i=0;i<64;i++){arrangement(c,o,n,t,i,s,samples,voice);t+=gridSpan(s.bpm,s.swing,i);}
 const audio=await c.startRendering();if(loopOnly){for(let k=0;k<2;k++){const y=audio.getChannelData(k);for(let i=0,n=Math.round(waveRate*.004);i<n;i++)y[y.length-1-i]*=i/n;}}
 return wav(audio);
}
function downloadBlob(data,name){const url=URL.createObjectURL(data),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
async function exportWave(stem,loopOnly=Boolean(stem)){
 const off=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!off){tell('This browser cannot export audio.',true);return;}
 if((stem&&!Object.hasOwn(spec,stem))||exporting)return;
 const snapshot=exportSnapshot(),s=snapshot.s;
 if(stem==='vocal'&&!snapshot.voice){tell('Record or import a vocal take before exporting it.',true);return;}
 if(stem&&s.mix[stem]===0){tell('This track is at 0%. Raise its level before exporting a stem.',true);return;}
 setExporting(true);try{const data=await renderWave(off,snapshot,stem,loopOnly);if(snapshot.voice&&(stem==='vocal'||!stem&&s.enabled.vocal)&&take?.buffer!==snapshot.voice.buffer){tell('Vocal take changed during export. No file downloaded.',true);return;}downloadBlob(data,`effervescence-${stem||'mix'}-${s.bpm}bpm.wav`);tell(`WAV exported: four bars at ${s.bpm} BPM${stem?' · '+spec[stem]+' stem':''}.`);}
 catch{tell('Could not render the WAV. Try desktop Chrome.',true);}finally{setExporting(false);}
}
async function exportPack(){
 const off=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!off){tell('This browser cannot export audio.',true);return;}if(exporting)return;
 const snapshot=exportSnapshot(),s=snapshot.s,packStatus=$('stem-pack-status');
 const lanes=Object.keys(spec).filter(k=>s.enabled[k]&&s.mix[k]>0&&(k!=='vocal'||!!snapshot.voice)&&(k!=='drums'||Object.values(s.drumPattern).some(a=>a.length)));
 if(!lanes.length){packStatus.textContent='No audible tracks selected.';tell('Turn on a track with a nonzero level before exporting a stem pack.',true);return;}
 setExporting(true);const parts=[],wasVocal=lanes.includes('vocal'),sameVoice=()=>!wasVocal||take?.buffer===snapshot.voice.buffer;
 try{
  for(const [i,lane] of lanes.entries()){
   packStatus.textContent=`Rendering ${spec[lane]} (${i+1} of ${lanes.length})…`;
   if(!sameVoice())throw Error('vocal-changed');
   parts.push({name:`${lane==='perc'?'tambourine':lane==='melody'?'hook':lane}.wav`,data:await renderWave(off,snapshot,lane,true)});
  }
  if(!sameVoice())throw Error('vocal-changed');
  const notes=`Effervescence stem pack\n${s.bpm} BPM · 4 bars · 16 beats · ${waveRate} Hz stereo PCM WAV\nStart every file at the same DAW position. Only enabled tracks with nonzero levels are included.\nEach track has its own export through the studio compressor; summed stems may differ from the mix WAV.\nTracks: ${parts.map(p=>p.name).join(', ')}\n`;
  parts.push({name:'README.txt',data:new Blob([notes],{type:'text/plain'})});packStatus.textContent='Packing the WAV files…';
  const file=await makeZip(parts);if(!sameVoice())throw Error('vocal-changed');downloadBlob(file,`effervescence-stems-${s.bpm}bpm.zip`);
  packStatus.textContent=`Stem pack downloaded: ${lanes.length} aligned WAVs.`;tell(packStatus.textContent);
 }catch(e){packStatus.textContent=e.message==='vocal-changed'?'Vocal take changed. No pack downloaded.':'Could not finish the stem pack. Try again or download a single stem.';tell(packStatus.textContent,true);}
 finally{setExporting(false);}
}
$('export').onclick=()=>exportWave();$('export-loop').onclick=()=>exportWave(null,true);$('export-stem').onclick=()=>exportWave($('stem').value);$('export-pack').onclick=()=>exportPack();
const can=$('visual'),ctx=can.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
function draw(){if(!ctx)return;const r=can.getBoundingClientRect(),d=Math.min(2,devicePixelRatio),w=Math.max(1,r.width),h=Math.max(1,r.height);if(can.width!==Math.round(w*d)||can.height!==Math.round(h*d)){can.width=Math.round(w*d);can.height=Math.round(h*d);}ctx.setTransform(d,0,0,d,0,0);
 if(running&&ac){while(queue.length&&queue[0].t<=ac.currentTime){const hit=queue.shift();displayStep=hit.i;visualStep=hit.seq;lastGridTime=hit.t;lastSpan=hit.span;if(hit.kick)recentKick=ac.currentTime;}$('position').dataset.step=String(visualStep);$('position').dataset.recoveries=String(recoveryCount);$('position').dataset.lastGapMs=String(lastGapMs);$('position').textContent=String(1+Math.floor(displayStep/16)).padStart(2,'0')+' · '+String(1+Math.floor(displayStep%16/4)).padStart(2,'0');pulse=Math.exp(-8*(ac.currentTime-recentKick));}else pulse*=.95;
 const moving=!reduce.matches&&running,phase=moving?(visualStep+Math.min(1,Math.max(0,(ac.currentTime-lastGridTime)/lastSpan)))/4:0;
 const key=JSON.stringify([w,h,state.scene,state.palette,state.visualStyle,state.density,state.cameraMotion]);if(moving||key!==visualKey){drawScene(ctx,w,h,state,phase,moving?pulse:0);visualKey=key;}requestAnimationFrame(draw);
}
addEventListener('pagehide',()=>{job?.abort();model?.destroy();model=null;if(running)stop();closeMic(false,true);});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(capture||opening)closeMic(false,true);}else{retried=false;recoverIfNeeded();}});
sync();updateMic();tell('Ready at 122 BPM. Play the groove, then try Darker chords or Stadium sunset.');requestAnimationFrame(draw);
