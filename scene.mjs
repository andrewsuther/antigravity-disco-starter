const TAU=2*Math.PI;
const colors={neon:['#BD82FF','#64DBFF','#FF7CDC','#FFC267'],ice:['#73DFFF','#95FFEA','#B6C4FF','#F0F7FF'],sunset:['#FF6A91','#FF9A53','#FFD472','#FC83BD']};
export function project([x,y,z],w,h){
 if(z<=.25)return null;
 const f=Math.min(w*.55,h*1.25);return [w*.5+x*f/z,h*.48-y*f/z];
}
const ring=(n,rx,ry,z,twist=0)=>Array.from({length:n},(_,j)=>{const a=j*TAU/n+twist;return [rx*Math.cos(a),ry*Math.sin(a),z];});
const segment=(out,a,b,color,width=1,alpha=.8)=>out.push({a,b,color,width,alpha});
function connect(out,points,color,width,alpha){for(let i=0;i<points.length;i++)segment(out,points[i],points[(i+1)%points.length],color,width,alpha);}
export function geometry(scene,phase,pulse,density=1){
 density=Math.max(.5,Math.min(1.5,density));
 const out=[];
 if(scene==='stadium'){
  // Perspective view of a stage, seating tiers and overhead light rig.
  const tiers=Math.round(8*density);
  for(let i=0;i<tiers;i++){
   const tier=i*7/Math.max(1,tiers-1),rx=3+tier*.65, ry=1.6+tier*.34, elev=-.55+tier*.22, pts=Array.from({length:24},(_,j)=>{
    const a=j*TAU/24;return [Math.cos(a)*rx,elev,9+Math.sin(a)*ry];
   });connect(out,pts,i%4,i===0?2:1,.45+tier*.056);
  }
  const floor=[[-2.25,-.5,6.6],[2.25,-.5,6.6],[2.25,-.5,11],[-2.25,-.5,11]];
  connect(out,floor,2,2,.95);
  for(let i=-4;i<=4;i++){const x=i*.52;segment(out,[x,-.49,6.6],[x,-.49,11],1,1,.45);}
  for(let i=-3;i<=3;i++){
   const x=i*1.42,p=(1+Math.sin(phase*1.3+i))*.5;
   segment(out,[x,2.6,10],[x*.24,-.48,7.2+p*2.5],(i+4)%4,1+pulse*1.4,.19+p*.42);
  }
  segment(out,[-4.7,2.6,10],[4.7,2.6,10],1,2,.75);
 }else if(scene==='orbit'){
  const ringCount=Math.round(5*density);
  for(let k=0;k<ringCount;k++){
   const pts=Array.from({length:36},(_,j)=>{
    const a=j*TAU/36, r=1.15+k*1.6/Math.max(1,ringCount-1), t=k*.65+phase*.23;
    const x=r*Math.cos(a), y=r*Math.sin(a);
    return [x*Math.cos(t)-y*.45*Math.sin(t),x*Math.sin(t)+y*.45*Math.cos(t),6.1+y*.8];
   }); connect(out,pts,k%4,k===0?2:1,.64);
  }
  const v=[[0,1,0],[0,-1,0],[-1,0,0],[1,0,0],[0,0,1],[0,0,-1]].map(([x,y,z])=>[x*Math.cos(phase*.5)+z*Math.sin(phase*.5),y,6.1-x*Math.sin(phase*.5)+z*Math.cos(phase*.5)]);
  for(const [i,j] of [[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[4,3],[3,5],[5,2]])segment(out,v[i],v[j],3,1+pulse*1.8,.88);
 }else{
  const rings=[];
  const ringCount=Math.round(13*density), spacing=14.56/ringCount;
  for(let k=0;k<ringCount;k++){
   const z=1.12+((k*spacing-(phase*.46)%spacing+spacing)%14.56),twist=.17*z+Math.sin(phase*.19)*.25;
   const pts=ring(8,2.65,1.6,z,twist);rings.push(pts);connect(out,pts,k%4,k%3?1:2,.65);
  }
  rings.sort((a,b)=>a[0][2]-b[0][2]);
  for(let i=1;i<rings.length;i++)for(let j=0;j<8;j++)segment(out,rings[i-1][j],rings[i][j],j%4,1,.28);
 }
 return out;
}
export function drawScene(ctx,w,h,state,phase,pulse){
 const pal=[...(colors[state.palette]||colors.neon)];if(state.visualStyle){const c=state.visualStyle.rgb;pal[1]=`rgb(${c.join(',')})`;pal[3]=`rgb(${c.map(v=>Math.round(140+v*.45)).join(',')})`;} const bg=ctx.createRadialGradient(w*.5,h*.48,3,w*.5,h*.48,Math.max(w,h)*.6);
 bg.addColorStop(0,'#2f1b4a');bg.addColorStop(.57,'#161329');bg.addColorStop(1,'#080914');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 const lines=geometry(state.scene,phase*(state.cameraMotion??1)*(state.visualStyle?.motion??1),pulse,state.density).sort((a,b)=>(b.a[2]+b.b[2])-(a.a[2]+a.b[2]));
 for(const line of lines){const a=project(line.a,w,h),b=project(line.b,w,h);if(!a||!b)continue;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.globalAlpha=line.alpha;ctx.strokeStyle=pal[line.color];ctx.lineWidth=line.width;ctx.stroke();}
 ctx.globalAlpha=1;
}
