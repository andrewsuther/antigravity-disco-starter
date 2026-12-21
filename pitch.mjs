export function pitch(data,sr){
 const dec=Math.max(1,Math.floor(sr/12000)),rate=sr/dec,n=Math.floor(data.length/dec);const z=new Float32Array(n);let energy=0;for(let i=0;i<n;i++){let v=0;for(let j=0;j<dec;j++)v+=data[i*dec+j];v/=dec;z[i]=v;energy+=v*v;}
 if(Math.sqrt(energy/n)<.012)return null;
 const hi=Math.min(Math.floor(rate/82),Math.floor(n/2)-1), lo=Math.max(2,Math.floor(rate/1320)), q=new Float32Array(hi+1);q[0]=1;let roll=0;
 for(let p=1;p<=hi;p++){let d=0;for(let i=0;i<n-hi;i++){const a=z[i]-z[i+p];d+=a*a;}roll+=d;q[p]=roll?d*p/roll:1;}
 let t=0;for(let p=lo;p<hi;p++)if(q[p]<.18&&q[p]<=q[p+1]){t=p;break;}if(!t)return null;
 const a=q[t-1],b=q[t],c=q[t+1], den=a-2*b+c;const interpolated=t+(den?.5*(a-c)/den:0);const note=Math.round(69+12*Math.log2(rate/interpolated/440));return note>=40&&note<=88?note:null;
}
export function stabilizeFrames(frames){
 return frames.map((f,i)=>{const prev=frames[i-1],next=frames[i+1];return prev&&next&&f.n!==null&&prev.n!==null&&prev.n===next.n&&Math.abs(prev.n-f.n)===12&&next.t-prev.t<.15?{...f,n:prev.n}:f;});
}
export function extract(frames,bpm){
 frames=stabilizeFrames(frames);
 const segments=[];let cur=null;for(const f of frames){if(cur&&cur.n===f.n){cur.frames++;cur.end=f.t;continue;}if(cur&&cur.n!==null&&cur.frames>=3)segments.push(cur);cur={n:f.n,start:f.t,end:f.t,frames:1};}if(cur&&cur.n!==null&&cur.frames>=3)segments.push(cur);if(!segments.length)return [];
 const first=segments[0].start, unit=60/bpm/4;const notes=[];for(const a of segments){const at=Math.round((a.start-first)/unit);if(at>=64)break;const len=Math.max(1,Math.min(64-at,Math.round((a.end-a.start+.05)/unit)));const last=notes.at(-1);if(last&&last.at===at){if(len>last.len){last.n=a.n;last.len=len;}continue;}if(last&&last.n===a.n&&at<=last.at+last.len){last.len=Math.max(last.len,at+len-last.at);continue;}notes.push({at,n:a.n,len});}return notes;
}
