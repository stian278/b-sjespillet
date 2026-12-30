// node verktoy/lag.js <mappe> [skarphet] [mønster]: tegner bildene i liste.js som PNG.
// Alle kjernene deler på radene i ett bilde om gangen: først form, så fuger, så maling.
const{Worker}=require('worker_threads'),fs=require('fs'),path=require('path'),liste=require('./liste'),{pngA}=require('./png');
const[, ,ut,skarp='2',m='']=process.argv;fs.mkdirSync(ut,{recursive:true});
const A=Array.from({length:12},()=>new Worker(path.join(__dirname,'arbeider.js')));for(const a of A)a.on('error',e=>{console.error(e);process.exit(1)});
const S=(T,n)=>new T(new SharedArrayBuffer(n*T.BYTES_PER_ELEMENT)),alle=D=>Promise.all(A.map(a=>new Promise(ok=>{a.once('message',ok);a.postMessage(D)})));
(async()=>{for(const navn of Object.keys(liste).filter(n=>new RegExp(m).test(n))){const t=Date.now(),j=liste[navn](),k=(j.skala||1)*skarp,marg=j.periode?14:0,w=Math.round((j.b+2*marg)*k),h=Math.round(j.h*k),N=w*h;
 const D={navn,w,h,k,ax:j.ax+marg,marg,ppu:j.ppu||64,bulk:j.bulk??.55,b:.5,fro:j.fro||0,B:S(Float32Array,N*9),id:S(Uint16Array,N),lg:S(Uint8Array,N),kn:S(Uint8Array,N),out:S(Uint8Array,N*4)};
 for(const steg of[0,1,2])await alle({...D,steg,rad:S(Int32Array,1)});
 const M=Math.round(marg*k),W=w-2*M,b=new Uint8Array(W*h*4);for(let y=0;y<h;y++)b.set(D.out.subarray((y*w+M)*4,(y*w+M+W)*4),y*W*4);
 pngA(`${ut}/${navn}.png`,W,h,b);console.log(navn,W+'x'+h,Math.round((Date.now()-t)/100)/10+'s')}process.exit()})();
