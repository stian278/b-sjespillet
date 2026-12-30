const{parentPort}=require('worker_threads'),form=require('./form'),mal=require('./mal'),liste=require('./liste');let J,sist;
parentPort.on('message',D=>{if(D.navn!=sist){J=liste[D.navn]();sist=D.navn}const d={...J,...D};D.steg?mal(d):form(d);parentPort.postMessage(0)});
