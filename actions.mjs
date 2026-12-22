import {vocabularyControls} from './vocabulary.mjs';
import { CH } from './chords.mjs';

const layers = {drums:'Drums',bass:'Bass',keys:'Keys',perc:'Tambourine',melody:'Hook',vocal:'Vocal take'};
const patches = {keys:['electric piano','organ','pad'],bass:['octave','warm','acid'],melody:['pluck','bell','saw','vocal chop']};
const palettes = ['neon','ice','sunset'];
const int = (n,min,max) => Number.isInteger(n) && n>=min && n<=max;
const fail = error => ({ok:false,error});
const done = message => ({ok:true,message});
const own = (object,key) => typeof key==='string' && Object.hasOwn(object,key);
const shape = (x,...keys) => Object.keys(x).length===keys.length && keys.every(k=>Object.hasOwn(x,k));
const record = value => value !== null && typeof value==='object' && !Array.isArray(value);

export const defaultDrums = Object.freeze({kick:Object.freeze([0,4,8,12]),snare:Object.freeze([4,12]),hat:Object.freeze([0,2,4,6,8,10,12,14])});
export const createState = () => ({bpm:122,swing:50,drumPattern:structuredClone(defaultDrums),hasVocal:false,vocalTone:'natural',vocab:{},prog:['Dm7','F'],keys:'electric piano',bass:'octave',lead:'pluck',palette:'neon',scene:'tunnel',density:1,cameraMotion:1,mix:{drums:100,bass:100,keys:100,perc:100,melody:100,vocal:100},tone:'neutral',voicings:null,visualStyle:null,enabled:{drums:true,bass:true,keys:true,perc:false,melody:false,vocal:false},hook:[],pending:null});

export function commitPendingHook(state){
  if (!state.pending) return false;
  state.hook=state.pending; state.pending=null; state.enabled.melody=true;
  return true;
}

// Input is a candidate JSON object. Never evaluate code or accept a path, URL, or command here.
export function applyAction(state, action, {running=false}={}) {
  if (!record(action) || !Object.hasOwn(action,'type')) return fail('Expected a studio action.');
  switch(action.type){
    case 'vocab.set': {
      const d=own(vocabularyControls,action.field)&&vocabularyControls[action.field];
      if(!shape(action,'type','field','value')||!d||!int(action.value,d.min,d.max))return fail('Invalid sound-word setting.');
      state.vocab={...state.vocab,[action.field]:action.value};return done(`${action.field} adjusted.`);
    }
    case 'tempo.set':
      if(!shape(action,'type','bpm') || !int(action.bpm,65,170)) return fail('Use a tempo from 65 to 170 BPM.');
      state.bpm=action.bpm;
      return done(`Tempo set to ${action.bpm} BPM.`);
    case 'rhythm.swing':
      if(!shape(action,'type','percent')||!int(action.percent,50,75))return fail('Choose swing from 50% (straight) to 75%.');
      state.swing=action.percent;return done(`Swing: ${action.percent}%.`);
    case 'rhythm.steps':
      if(!shape(action,'type','instrument','steps')||!own(defaultDrums,action.instrument)||!Array.isArray(action.steps)||action.steps.length>16||!Array.from(action.steps).every((n,i,a)=>int(n,0,15)&&(!i||n>a[i-1])))return fail('Choose kick, snare or hats and unique steps 1 through 16.');
      state.drumPattern[action.instrument]=action.steps.slice();state.enabled.drums=true;return done(`${action.instrument} steps: ${action.steps.map(n=>n+1).join(', ')||'none'}.`);
    case 'vocal.tone':
      if(!shape(action,'type','tone')||!['bright','warm','natural'].includes(action.tone)||!state.hasVocal)return fail('Add a vocal take before changing its tone.');
      state.vocalTone=action.tone;return done(`Vocal take tone: ${action.tone}.`);
    case 'harmony.set':
      if(!shape(action,'type','chords') || !Array.isArray(action.chords) || action.chords.length!==2 || !own(CH,action.chords[0]) || !own(CH,action.chords[1])) return fail('Choose two supported chords.');
      state.prog=action.chords.slice();state.voicings=null;
      return done(`Progression: ${state.prog.join(' / ')}.`);
    case 'harmony.voicings':
      if(!shape(action,'type','bars')||!Array.isArray(action.bars)||action.bars.length!==4||!Array.from(action.bars).every(ns=>Array.isArray(ns)&&int(ns.length,2,5)&&Array.from(ns).every((n,i)=>int(n,42,76)&&(!i||n>ns[i-1]))))return fail('Use four ascending playable voicings.');
      state.voicings=action.bars.map(ns=>ns.slice());return done('New four-bar harmony.');
    case 'layer.gain':
      if(!shape(action,'type','layer','percent')||!own(layers,action.layer)||!int(action.percent,0,150))return fail('Choose a track level from 0 to 150 percent.');
      state.mix[action.layer]=action.percent;return done(`${layers[action.layer]} level: ${action.percent}%.`);
    case 'layer.set':
      if(!shape(action,'type','layer','enabled') || !own(layers,action.layer) || typeof action.enabled!=='boolean') return fail('Choose a supported layer and an on/off state.');
      if(action.layer==='vocal'&&action.enabled&&!state.hasVocal)return fail('Record or import a vocal take first.');
      state.enabled[action.layer]=action.enabled;
      return done(`${layers[action.layer]} ${action.enabled?'on':'muted'}.`);
    case 'patch.set':
      if(!shape(action,'type','layer','patch') || !own(patches,action.layer) || !patches[action.layer].includes(action.patch)) return fail('Choose a patch defined for that layer.');
      state[action.layer==='melody'?'lead':action.layer]=action.patch; state.enabled[action.layer]=true;
      return done(`${layers[action.layer]}: ${action.patch}.`);
    case 'visual.palette':
      if(!shape(action,'type','palette') || !palettes.includes(action.palette)) return fail('Choose neon, ice or sunset.');
      state.palette=action.palette;state.visualStyle=null;
      return done(`Scene palette: ${action.palette}.`);
    case 'visual.motion':
      if(!shape(action,'type','motion')||!Number.isFinite(action.motion)||action.motion<0||action.motion>2)return fail('Camera motion must be 0 to 2.');
      state.cameraMotion=action.motion;return done('Camera motion updated.');
    case 'visual.density':
      if(!shape(action,'type','density')||!Number.isFinite(action.density)||action.density<.5||action.density>1.5)return fail('Scene density must be 0.5 to 1.5.');
      state.density=action.density;return done('Scene detail updated.');
    case 'visual.style':
      if(!shape(action,'type','scene','rgb','motion')||!['tunnel','stadium','orbit'].includes(action.scene)||!Array.isArray(action.rgb)||action.rgb.length!==3||!Array.from(action.rgb).every(n=>int(n,0,255))||!Number.isFinite(action.motion)||action.motion<0||action.motion>2)return fail('Choose valid scene colors and motion.');
      state.scene=action.scene;state.visualStyle={rgb:action.rgb.slice(),motion:action.motion};return done(`Custom ${action.scene} lighting.`);
    case 'visual.scene':
      if(!shape(action,'type','scene')||!['tunnel','stadium','orbit'].includes(action.scene))return fail('Choose tunnel, stadium or orbit.');
      state.scene=action.scene;return done(`Scene: ${action.scene}.`);
    case 'keys.tone':
      if(!shape(action,'type','tone')||!['dark','neutral','bright'].includes(action.tone))return fail('Choose a supported keys tone.');
      state.tone=action.tone;return done(`Keys tone: ${action.tone}.`);
    case 'hook.replace': {
      if(!shape(action,'type','notes') || !Array.isArray(action.notes) || !int(action.notes.length,1,64)) return fail('Send 1–64 timed hook notes.');
      let previous=-1;
      const notes=[];
      for(const note of action.notes){
        if(!record(note) || !shape(note,'at','n','len') || !int(note.at,0,63) || note.at<=previous || !int(note.n,40,88) || !int(note.len,1,64-note.at)) return fail('Hook notes need increasing 16th-note positions, playable pitch, and duration inside the loop.');
        notes.push({at:note.at,n:note.n,len:note.len}); previous=note.at;
      }
      state.pending=notes;
      if(!running) commitPendingHook(state);
      return done(`${notes.length} hook note${notes.length===1?'':'s'} ${running?'queued for the next four-bar loop':'ready to play'}.`);
    }
    default: return fail('That studio action is not supported.');
  }
}
