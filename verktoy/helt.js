// Helten i en gitt stilling. Kroppen ser mot -z, og ry snur den mot høyre.
const{ku,el,ka,bo,sy,O}=require('./former');
module.exports=function helt(p={}){
 const q=[],B='#9c6238',G='#f2bd2b',s=p.s||.95,h=p.hoy||1,b=1/Math.sqrt(h),lut=p.lut||0,Y=p.y||0;
 const v=(x,y,z)=>[x*b,Y+.4+(y-.4)*h,z*b];
 let f;for(let i=0;i<=46;i++){const t=i/46,a=t*3.35*6.283+2.4,R=.72*Math.pow(1-t,.85),r=.37*(1-t)+.075,n=[...v(Math.cos(a)*R+t*t*(.12+lut),.62+Math.pow(t,.82)*1.62,Math.sin(a)*R),r];if(f)q.push(ka(B,f,n.slice(0,3),f[3],r,{k:.02}));f=n}
 q.push(el(B,v(0,.8,0),[.72*b,.5*h,.72*b],{k:.05}),el(B,v(0,1.3,0),[.45*b,.5*h,.45*b],{k:.05}));
 (p.fot||[[-.36,0,0,0],[.36,0,0,0]]).forEach(([x,y,z,t],i)=>{const m=i?1:-1;q.push(ka(B,v(m*.34,.45,0),[x,y+.2,z],.14,.13,{k:.08}),sy(G,[x,y+.2,z],1,.19,.16,.06),el(G,[x,y+.09-t*.1,z-.14],[.2,.14+t*.05,.32-t*.07],{k:.06}),el('#fff3c9',[x,y+.35,z],[.205,.05,.205],{k:.02,kc:1}))});
 const oy=v(0,1.02,0)[1],bl=p.blikk||[.18,0];
 for(const x of[-.3,.3]){if(p.blunk){q.push(ku(B,[x,oy,-.86],.27,{k:.03}),ka('#4a2a1a',[x-.17,oy-.02,-1.11],[x+.17,oy-.02,-1.11],.028));continue}
  const r=.285*(p.store?1.12:1);q.push(ku('#fffdf8',[x,oy,-.88],r,{g:2}),ku('#1d1826',[x+bl[0]*r*1.6,oy+bl[1]*r,-.88-r*.62],r*.54,{g:2}),ku('#ffffff',[x+bl[0]*r*1.6-r*.17,oy+bl[1]*r+r*.24,-.88-r*1.08],r*.14,{g:3}))}
 const my=v(0,.6,0)[1];if(p.munn=='o')q.push(el('#5c1f2a',[.02,my,-1.0],[.17,.19,.11],{k:.02,kc:1}),el('#ee7f86',[.03,my-.1,-1.05],[.1,.06,.07]));
 else q.push(el('#5c1f2a',[.02,my,-1.0],[.36,.18,.11],{k:.02,kc:1}),el('#ee7f86',[.04,my-.1,-1.05],[.2,.075,.08]),bo('#fffdf8',[-.06,my+.1,-1.08],[.085,.075,.045],.03));
 (p.arm||[[-1.2,.5,-.2],[1.2,.5,-.2]]).forEach((a,i)=>{const m=i?1:-1,H=[a[0],a[1]+Y,a[2]];q.push(ka(B,v(m*.85*Math.min(1,1),.78,-.1),H,.13,.1,{k:.12}),ku(B,H,.16,{k:.06}))});
 return O([0,0,0],2.6*s,q,{s,ry:p.ry??-.55,rz:p.rz||0,bc:[0,1.2*s,0]})};
