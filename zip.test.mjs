import assert from 'node:assert/strict';
import test from 'node:test';
import {crc32,makeZip} from './zip.mjs';
const b=new TextEncoder();
test('stem ZIP writes a correct CRC32 and cross-linked local and central entries',async()=>{
 const bytes=b.encode('123456789');assert.equal(crc32(bytes),0xcbf43926);
 const file=await makeZip([{name:'drums.wav',data:new Blob([bytes])},{name:'README.txt',data:new Blob(['Aligned'])}]);
 const view=new DataView(await file.arrayBuffer());const end=file.size-22,central=view.getUint32(end+16,true);
 assert.equal(file.type,'application/zip');assert.equal(view.getUint32(0,true),0x04034b50);assert.equal(view.getUint32(end,true),0x06054b50);assert.equal(view.getUint16(end+10,true),2);assert.equal(view.getUint32(central,true),0x02014b50);assert.equal(view.getUint32(central+16,true),0xcbf43926);assert.equal(view.getUint32(central+42,true),0);
});
test('stem ZIP rejects empty, duplicate and unsafe archive paths',async()=>{
 const data=new Blob(['test']);await assert.rejects(makeZip([]));await assert.rejects(makeZip([{name:'../a.wav',data}]));await assert.rejects(makeZip([{name:'same.wav',data},{name:'same.wav',data}]));
});
