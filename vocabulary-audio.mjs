import {arrangement, gridSpan, makeNoise, route} from './sound.mjs';

export async function renderVocabularyClip(Offline,state,samples,voice,{rate=32000,steps=32}={}){
  const duration=steps*60/state.bpm/4,c=new Offline(2,Math.ceil((duration+.18)*rate),rate),out=route(c),noise=makeNoise(c);
  let t=.012;
  for(let i=0;i<steps;i++){arrangement(c,out,noise,t,i,state,samples,voice);t+=gridSpan(state.bpm,state.swing,i);}
  out.gain.setValueAtTime(.72,t-.036);out.gain.linearRampToValueAtTime(0,t+.055);
  return c.startRendering();
}
export function clipMeter(b){
  let power=0,peak=0;
  for(let ch=0;ch<b.numberOfChannels;ch++){const x=b.getChannelData(ch);for(let i=0;i<x.length;i++){power+=x[i]*x[i];peak=Math.max(peak,Math.abs(x[i]));}}
  return {rms:Math.sqrt(power/(b.length*b.numberOfChannels)),peak};
}
export function compareClips(a,b){
  if(!a||!b||a.length!==b.length||a.numberOfChannels!==b.numberOfChannels)throw Error('The two previews do not match.');
  const sa=clipMeter(a),sb=clipMeter(b);
  if(Math.min(sa.rms,sb.rms)<.0002)throw Error('This comparison is too quiet. Turn on an audible part first.');
  const aloud=Math.min(sa.rms,sb.rms),original=aloud/sa.rms,draft=aloud/sb.rms;
  let sum=0;
  for(let c=0;c<a.numberOfChannels;c++){const x=a.getChannelData(c),y=b.getChannelData(c);for(let i=0;i<a.length;i++)sum+=(x[i]*original-y[i]*draft)**2;}
  if(Math.sqrt(sum/(a.length*a.numberOfChannels))<.00016)throw Error('That change is not audible in this passage. Nothing changed.');
  return {original,draft};
}
