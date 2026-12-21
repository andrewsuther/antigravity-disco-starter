/* Local PCM capture only. Nothing is transmitted off-device. */
class VocalCapture extends AudioWorkletProcessor {
 constructor(){super();this.block=new Float32Array(2048);this.at=0;this.done=false;this.port.onmessage=({data})=>{if(data==='finish'){this.flush(true);this.done=true;this.port.postMessage({done:true});}};}
 flush(partial=false){if(!this.at)return;const pcm=partial?this.block.slice(0,this.at):this.block;this.port.postMessage({pcm},[pcm.buffer]);this.block=new Float32Array(2048);this.at=0;}
 process(inputs){if(this.done)return false;const channel=inputs[0]?.[0];if(channel)for(const value of channel){this.block[this.at++]=value;if(this.at===this.block.length)this.flush();}return true;}
}
registerProcessor('local-vocal-pcm',VocalCapture);
