// Maler formene med vannfarge og tegner dem med blekk.
// periode gir et bilde som kan gjentas bortover, frø gir streken nytt håndskjelv.
const hs=(x,y)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const st0=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y);let u=x-X,v=y-Y;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=hs(X,Y),c=hs(X+1,Y),d=hs(X,Y+1),e=hs(X+1,Y+1);return a+(c-a)*u+(d-a)*v+(a-c-d+e)*u*v};
const ss=(a,c,x)=>{x=Math.max(0,Math.min(1,(x-a)/(c-a)));return x*x*(3-2*x)},mx=(a,c,t)=>a+(c-a)*t;
const P=[.988,.972,.935],BL=[.2,.135,.11];
module.exports=function mal({B,id,lg,kn,out,rad,steg,w,h,k,b=.5,marg=0,periode=0,fro=0,him}){let NX=0;him=him&&him.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255));
// g regner støyen for en gitt X. Mot slutten av en periode glir den over i starten
const per=g=>{if(!periode)return g(NX);let X=NX;if(X<0)X+=periode;if(X>=periode)X-=periode;const t=ss(periode-160,periode,X);return t?mx(g(X),g(X-periode),t):g(X)};
const fbm0=(x,y)=>st0(x,y)*.5+st0(x*2.1+7,y*2.1+3)*.28+st0(x*4.3+1,y*4.3+9)*.22;
// knekker i formen (fuger mellom leirepølsene)
if(steg==1){for(;;){const y=Atomics.add(rad,0,1);if(y>=h-1)return;for(let x=0;x<w-1;x++){const p=y*w+x;if(!id[p])continue;for(const q of[p+1,p+w]){if((id[q]>>5)!=(id[p]>>5))continue;const a=p*9,c=q*9,dn=Math.abs(B[a+3]-B[c+3])+Math.abs(B[a+4]-B[c+4]),dt=Math.abs(B[a+5]-B[c+5]);if(dt>.13||dn>.62/Math.max(.6,k))kn[p]=1}}}}
const LW=mx(1.2,3,b),IW=mx(.3,1.3,b),RAD=Math.ceil((LW+1.4)*k);
for(;;){const y=Atomics.add(rad,0,1);if(y>=h)return;for(let x=0;x<w;x++){const X=x/k-marg,Y=y/k,p=y*w+x;NX=X;
 // fargen ligger litt forskjøvet fra streken, slik vannfarge gjør
 const fx=Math.round((per(X=>st0(X/46,Y/46))-.5)*mx(1,5,b)*k),fy=Math.round((per(X=>st0(X/46+50,Y/46))-.5)*mx(1,5,b)*k);let cx=Math.max(0,Math.min(w-1,x+fx)),cy=Math.max(0,Math.min(h-1,y+fy)),q=cy*w+cx;if((id[q]>>5)!=(id[p]>>5))q=p;
 const korn=hs(x,y)*.5+st0(x/(1.5*k),y/(1.5*k))*.5,flekk=per(X=>fbm0(X/62+(id[q]>>5)*3.7,Y/62)),fin=per(X=>fbm0(X/17,Y/17));let c;
 const tom=!id[q];if(tom)c=him?[0,1,2].map(i=>mx((him[2]||P)[i],him[1][i],Y/820)):BL.slice();
 else{const a=q*9,l=lg[q],nx=B[a+3],ny=B[a+4],L=B[a+6],ao=B[a+7],sp=B[a+8];
  // pigment: tykkere og tynnere vask, korn i papiret, mørk tørkekant
  let kant=0;const R=Math.round(5*k);for(const[i,j]of[[R,0],[-R,0],[0,R],[0,-R]]){const u=cx+i,v=cy+j;if(u<0||v<0||u>=w||v>=h)continue;if(id[v*w+u]!=id[q])kant=1}
  const d=mx(1,1+(flekk-.5)*1.5+(fin-.5)*.55+kant*.16,mx(.45,1,b))*(l==2?.6:l==1?.72:.94)*mx(1.04,.9,b);
  c=[0,1,2].map(i=>{const A=Math.pow(B[a+i],1/2.2);return P[i]*Math.pow(Math.max(.02,Math.min(1,A/P[i])),Math.max(.25,d))});
  // lys: myk leireform + to lag skyggevask med ujevn kant
  const uj=(fin-.5)*.3+(korn-.5)*.06,w1=ss(.62,.62-mx(.5,.13,b),L+uj),w2=ss(.3,.3-mx(.3,.09,b),L+uj*.8),svak=l==2?.4:l==1?.55:.92;
  const form=1-(1-Math.min(1,L*1.15))*mx(.4,.06,b)*svak,g=[.8,.73,.76],g2=[.74,.67,.74];
  c=c.map((v,i)=>v*form*mx(1,g[i],w1*mx(.55,.85,b)*svak)*mx(1,g2[i],w2*mx(.5,.7,b)*svak)*mx([.55,.44,.42][i],1,1-(1-ao)*mx(.75,.5,b)*svak));
  // høylys: upapiret hvitt
  const hl=ss(mx(.955,.968,b),mx(.99,.976,b),sp+(fin-.5)*.02)*mx(.42,.55,b)*(l?0.2:1);c=c.map((v,i)=>mx(v,P[i],hl));
  // skravering som følger formen
  const lys=c[0]*.3+c[1]*.59+c[2]*.11;const vink=.9,s1=(X*Math.cos(vink)+Y*Math.sin(vink)+nx*13+(per(X=>st0(X/30,Y/30))-.5)*5)/mx(8,6.2,b),lang=st0((X*Math.sin(vink)-Y*Math.cos(vink))/20+Math.floor(s1)*7.3,Math.floor(s1)),af=Math.abs(s1-Math.floor(s1)-.5)*mx(8,6.2,b);
  const sty=ss(.42,.12,L)*ss(.36,.5,lang)*(l==2?0:l==1?.6:1)*mx(0,.9,ss(.1,.9,b)),st1=(1-ss(.42,1.05,af))*sty;c=c.map((v,i)=>mx(v,BL[i],st1*.55));
  if(l){const f=l==2?.3:.1;c=c.map((v,i)=>mx(v,P[i],f))}
  c=c.map(v=>v*(1+(korn-.5)*mx(.05,.13,b)))}
 // blekk: ytterstrek, strek mellom farger og i fugene, med håndskjelv og varierende trykk
 const sx=x+(per(X=>fbm0(X/19+fro,Y/19))-.5)*mx(2,5.4,b)*k,sy=y+(per(X=>fbm0(X/19+31+fro,Y/19))-.5)*mx(2,5.4,b)*k,ix=Math.max(0,Math.min(w-1,Math.round(sx))),iy=Math.max(0,Math.min(h-1,Math.round(sy))),m=id[iy*w+ix];let dy=99,di=99,Ly=lg[iy*w+ix],ft=B[(iy*w+ix)*9+5];
 for(let j=-RAD;j<=RAD;j++)for(let i=-RAD;i<=RAD;i++){const u=ix+i,v=iy+j;if(u<0||v<0||u>=w||v>=h)continue;const z=v*w+u,e=id[z];if(e==m&&!kn[z])continue;const D=Math.hypot(u-sx,v-sy);if((e>>5)!=(m>>5)){if(D<dy){dy=D;if(!e||!m||B[z*9+5]!=ft)Ly=B[z*9+5]<ft?lg[z]:lg[iy*w+ix]}}else if(D<di)di=D}
 const tr=.62+per(X=>fbm0(X/44+9,Y/44))*.78,lk=Ly==2?.55:Ly==1?.78:1.12,li=lg[iy*w+ix]==2?0:lg[iy*w+ix]==1?.8:1,op=Ly==2?.55:Ly==1?.8:.94;
 const bl=Math.max(Math.max(0,Math.min(1,LW*lk*tr*k*.8+.5-dy))*op,Math.max(0,Math.min(1,IW*tr*k*li+.4-di))*(li?.78:0));
 c=c.map((v,i)=>mx(v,BL[i]*(1+(korn-.5)*.5),tom&&!him?1:bl*(.86+korn*.14)));
 {const m=c[0]*.3+c[1]*.59+c[2]*.11,s=lg[p]==2?1.08:lg[p]==1?1.16:1.28;c=c.map(v=>Math.pow(Math.max(0,m+(v-m)*s),.88))} for(let i=0;i<3;i++)out[p*4+i]=Math.max(0,Math.min(255,c[i]*255));out[p*4+3]=tom&&!him?Math.min(1,bl)*255:255}}
};
