const zlib=require('zlib'),fs=require('fs');const T=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc=b=>{let c=~0;for(const x of b)c=T[(c^x)&255]^(c>>>8);return~c>>>0};
exports.pngA=(fil,w,h,d)=>{const r=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++)Buffer.from(d.buffer,d.byteOffset+y*w*4,w*4).copy(r,y*(w*4+1)+1);
 const del=(t,x)=>{const l=Buffer.alloc(4),c=Buffer.alloc(4),k=Buffer.concat([Buffer.from(t),x]);l.writeUInt32BE(x.length);c.writeUInt32BE(crc(k));return Buffer.concat([l,k,c])},i=Buffer.alloc(13);i.writeUInt32BE(w);i.writeUInt32BE(h,4);i[8]=8;i[9]=6;
 fs.writeFileSync(fil,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),del('IHDR',i),del('IDAT',zlib.deflateSync(r,{level:4})),del('IEND',Buffer.alloc(0))]))};
