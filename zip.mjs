// ZIP STORE, UTF-8 names, non-ZIP64. The app uses small, fixed-size WAV exports.
const table=Uint32Array.from({length:256},(_,c)=>{for(let n=0;n<8;n++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
export function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
export async function makeZip(files){
 if(!Array.isArray(files)||!files.length||files.length>32)throw Error('Invalid ZIP file count');
 const body=[],directory=[],names=new Set(),encoder=new TextEncoder();let offset=0,cdSize=0;
 for(const {name,data} of files){
  if(typeof name!=='string'||!/^[\w.-]{1,80}$/.test(name)||name==='.'||name==='..'||names.has(name)||!(data instanceof Blob))throw Error('Invalid ZIP entry');
  names.add(name);const utf8=encoder.encode(name),size=data.size;if(size>32*1024**2||offset>32*1024**2)throw Error('ZIP export is too large');
  const crc=crc32(new Uint8Array(await data.arrayBuffer()));
  const header=new Uint8Array(30+utf8.length), h=new DataView(header.buffer);
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,33,true);h.setUint32(14,crc,true);h.setUint32(18,size,true);h.setUint32(22,size,true);h.setUint16(26,utf8.length,true);header.set(utf8,30);
  const entry=new Uint8Array(46+utf8.length),d=new DataView(entry.buffer);
  d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint16(14,33,true);d.setUint32(16,crc,true);d.setUint32(20,size,true);d.setUint32(24,size,true);d.setUint16(28,utf8.length,true);d.setUint32(42,offset,true);entry.set(utf8,46);
  body.push(header,data);directory.push(entry);offset+=header.length+size;cdSize+=entry.length;
 }
 const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cdSize,true);end.setUint32(16,offset,true);
 return new Blob([...body,...directory,end.buffer],{type:'application/zip'});
}
