// Only serves this app's explicit allowlist, and only on the local machine.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import {heliumBridge} from './model-bridge.mjs';
const types = {html:'text/html',css:'text/css',mjs:'text/javascript',mp3:'audio/mpeg'};
const files = new Set(['index.html','studio.css','main.mjs','actions.mjs','chords.mjs','pitch.mjs','sound.mjs','wav.mjs','zip.mjs','performance.mjs','phrasing.mjs','scene.mjs','composer.mjs','prompting.mjs','vocabulary.mjs','vocabulary-audio.mjs','vocal-capture.mjs','vocal-ah-a.mp3','vocal-ah-c.mp3']);
const host='localhost';
const port = Number(process.env.PORT || 4173);
if (!Number.isInteger(port) || port<1024 || port>65535) throw new Error('Set PORT to an integer from 1024 to 65535.');
const origin=`http://${host}:${port}`;
const composer=heliumBridge({key:process.env.EFFERVESCENCE_HELIUM_KEY});
const server=createServer(async (req,res)=>{
  const path=req.url?.split('?')[0];
  if(path==='/api/composer'&&req.headers.host===`${host}:${port}`)return composer(req,res,origin);
  const relative=path==='/'?'index.html':path?.slice(1);
  if(!files.has(relative) || !['GET','HEAD'].includes(req.method)){res.writeHead(404).end('Not found');return;}
  try{
    const data=await readFile(new URL(relative,import.meta.url));
    res.writeHead(200,{'Content-Type':types[relative.split('.').at(-1)]+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'microphone=(self)'}).end(req.method==='HEAD'?undefined:data);
  }catch{res.writeHead(500).end('Could not read the studio file');}
});
server.on('error',e=>{console.error(e.code==='EADDRINUSE' ? `Port ${port} is busy. Try PORT=4174 npm start.` : e.message);process.exitCode=1;});
server.listen(port,host,()=>console.log(`Disco Jam Studio: http://${host}:${port}\nPress Ctrl+C to stop.`));
