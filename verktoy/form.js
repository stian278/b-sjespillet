// Regner ut form, lys og farge for leireformene, sett rett forfra og litt ovenfra.
module.exports=function form(D){
D.obj.forEach((o,i)=>{o.nr??=i});
const {w,h,obj,B,id,lg}=D;
const H3=(a,b,c)=>Math.sqrt(a*a+b*b+c*c),HY=(a,b,c=0)=>Math.sqrt(a*a+b*b+c*c);
const lin=c=>Math.pow(c/255,2.2),C=x=>(x=x.length==4?'#'+[...x.slice(1)].map(a=>a+a).join(''):x,[1,3,5].map(i=>lin(parseInt(x.slice(i,i+2),16))));
const n3=v=>{const l=H3(v[0],v[1],v[2]);return[v[0]/l,v[1]/l,v[2]/l]},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
for(const o of obj){o.co=Math.cos(o.ry||0);o.si=Math.sin(o.ry||0);o.cz=Math.cos(o.rz||0);o.sz=Math.sin(o.rz||0);o.s=o.s||1;const fl=[];for(const p of o.p){if(!fl.includes(p.c))fl.push(p.c);p.i=Math.min(30,fl.indexOf(p.c));p.C=C(p.c);if(p.t==0)p.K=[...p.a,p.r];else if(p.t==1)p.K=[...p.a,Math.max(...p.e)];else if(p.t==2){const b=p.b;p.K=[...p.a.map((v,i)=>(v+b[i])/2),H3(p.a[0]-b[0],p.a[1]-b[1],p.a[2]-b[2])/2+Math.max(p.r,p.r2)]}else if(p.t==3)p.K=[...p.a,H3(...p.e)];else if(p.t==5)p.K=[...p.a,H3(p.R,p.h,0)];if(p.rz){p.cz=Math.cos(p.rz);p.sz=Math.sin(p.rz)}if(p.ry){p.cy=Math.cos(p.ry);p.sy=Math.sin(p.ry)}}}
function prim(p,x,y,z){const a=p.a;switch(p.t){
 case 0:return HY(x-a[0],y-a[1],z-a[2])-p.r;
 case 1:{let X=x-a[0],Y=y-a[1],Z=z-a[2];if(p.rz){const q=X*p.cz+Y*p.sz;Y=Y*p.cz-X*p.sz;X=q}if(p.ry){const q=X*p.cy-Z*p.sy;Z=X*p.sy+Z*p.cy;X=q}const k=HY(X/p.e[0],Y/p.e[1],Z/p.e[2]),m=HY(X/(p.e[0]*p.e[0]),Y/(p.e[1]*p.e[1]),Z/(p.e[2]*p.e[2]));return m<1e-9?-Math.min(...p.e):k*(k-1)/m}
 case 2:{const b=p.b,bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],X=x-a[0],Y=y-a[1],Z=z-a[2];let t=(X*bx+Y*by+Z*bz)/(bx*bx+by*by+bz*bz);t=t<0?0:t>1?1:t;return HY(X-bx*t,Y-by*t,Z-bz*t)-(p.r+(p.r2-p.r)*t)}
 case 3:{let X=x-a[0],Y=y-a[1],Z=z-a[2];if(p.rz){const q=X*p.cz+Y*p.sz;Y=Y*p.cz-X*p.sz;X=q}if(p.ry){const q=X*p.cy-Z*p.sy;Z=X*p.sy+Z*p.cy;X=q}const qx=Math.abs(X)-p.e[0]+p.r,qy=Math.abs(Y)-p.e[1]+p.r,qz=Math.abs(Z)-p.e[2]+p.r;return HY(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0)-p.r}
 case 4:{const X=x-a[0],Y=y-a[1],Z=z-a[2];const u=p.ax==0?X:p.ax==1?Y:Z,v=p.ax==0?HY(Y,Z):p.ax==1?HY(X,Z*(p.kz||1)):HY(X,Y);return HY(v-p.R,u)-p.r}
 case 5:{const X=x-a[0],Y=y-a[1],Z=z-a[2];const u=p.ax==0?X:p.ax==1?Y:Z,v=p.ax==0?HY(Y,Z):p.ax==1?HY(X,Z):HY(X,Y);const q=v-p.R+p.r,e=Math.abs(u)-p.h+p.r;return HY(Math.max(q,0),Math.max(e,0))+Math.min(Math.max(q,e),0)-p.r}
 case 6:return (y-a[1]-p.f[0]*Math.sin(x*p.f[1]+p.f[2])*Math.cos(z*p.f[3]+p.f[4])-(p.sk?Math.max(0,z-p.sk[0])*p.sk[1]:0))*.8;}}
let mc=[0,0,0],mg=0,mi=0,HIT=0,ID=0;
function od(o,x,y,z,farge){let X=x-o.c[0],Y=y-o.c[1],Z=z-o.c[2];if(o.ry){const q=X*o.co-Z*o.si;Z=X*o.si+Z*o.co;X=q}if(o.rz){const q=X*o.cz+Y*o.sz;Y=Y*o.cz-X*o.sz;X=q}X/=o.s;Y/=o.s;Z/=o.s;let d=1e9;
 for(const p of o.p){if(!farge&&p.K){const u=X-p.K[0],v=Y-p.K[1],w=Z-p.K[2],q=d+(p.k||0)+p.K[3];if(q>0&&u*u+v*v+w*w>q*q)continue}const e=prim(p,X,Y,Z);if(p.minus){const m=-e;if(m>d){d=m;if(farge)mc=p.C}continue}
  const k=p.k||0;if(k&&d<1e8){const q=.5+.5*(d-e)/k,hh=q<0?0:q>1?1:q;d=d+(e-d)*hh-k*hh*(1-hh);if(farge){const f=p.kc?(hh>.5?1:0):hh;mc=[mc[0]+(p.C[0]-mc[0])*f,mc[1]+(p.C[1]-mc[1])*f,mc[2]+(p.C[2]-mc[2])*f];if(hh>.5){mg=p.g||0;mi=p.i}}}else if(e<d){d=e;if(farge){mc=p.C;mg=p.g||0;mi=p.i}}}return d*o.s}
const alle=obj.map((o,i)=>i);
function liste(ox,oy,oz,dx,dy,dz){const l=[];for(const o of obj){if(o.inf){l.push(o);continue}const X=o.c[0]+(o.bc?o.bc[0]:0)-ox,Y=o.c[1]+(o.bc?o.bc[1]:0)-oy,Z=o.c[2]+(o.bc?o.bc[2]:0)-oz,t=Math.max(0,X*dx+Y*dy+Z*dz),q=(X-dx*t)**2+(Y-dy*t)**2+(Z-dz*t)**2;if(q<o.r*o.r)l.push(o)}return l}
function nar(x,y,z,R){return obj.filter(o=>o.inf||HY(o.c[0]+(o.bc?o.bc[0]:0)-x,o.c[1]+(o.bc?o.bc[1]:0)-y,o.c[2]+(o.bc?o.bc[2]:0)-z)<o.r+R)}
for(const o of obj){const q=o.bc||[0,0,0];o.B=[o.c[0]+q[0],o.c[1]+q[1],o.c[2]+q[2]]}
// omtr er sann når avstanden bare gjelder kula rundt en figur. Den skal ikke gi skygge
let omtr=false;const kart=(l,x,y,z)=>{let d=1e9;omtr=false;for(const o of l){if(!o.inf){const e=HY(o.B[0]-x,o.B[1]-y,o.B[2]-z)-o.r;if(e>=d)continue;if(e>.25){d=e;omtr=true;continue}}const e=od(o,x,y,z);if(e<d){d=e;omtr=false}}return d};
// støy
const hs=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1440662683);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const st=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=a=>a*a*(3-2*a),u=f(x-X),v=f(y-Y),t=f(z-Z),l=(a,b,k)=>a+(b-a)*k;return l(l(l(hs(X,Y,Z),hs(X+1,Y,Z),u),l(hs(X,Y+1,Z),hs(X+1,Y+1,Z),u),v),l(l(hs(X,Y,Z+1),hs(X+1,Y,Z+1),u),l(hs(X,Y+1,Z+1),hs(X+1,Y+1,Z+1),u),v),t)};
const bulk=(x,y,z)=>{const a=st(x*2.2,y*2.2,z*2.2)*.05+st(x*6,y*6,z*6)*.018,m=st(x*1.3+9,y*1.3,z*1.3);let f=0;if(m>.5&&D.spor!==0){const q=HY(x*1.1+st(x*2,y*2,z*2)*.8,y*1.5+st(z*2,x*2,3)*.6,z);f=Math.sin(q*88)*.0003*Math.min(1,(m-.5)*7)}return a+f};
const a=D.vipp??.14,F=[0,-Math.sin(a),Math.cos(a)],R=[1,0,0],U=[0,Math.cos(a),Math.sin(a)],sol=n3(D.sol||[-.55,.8,-.72]);

// skriver form, lys og farge per piksel. Malingen gjøres i mal.js
for(;;){const y=Atomics.add(D.rad,0,1);if(y>=h)break;for(let x=0;x<w;x++){const X=((x+.5)/D.k-D.ax)/D.ppu,Y=(D.ay-(y+.5)/D.k)/D.ppu,d=F,o=[X-F[0]*30,U[1]*Y-F[1]*30,U[2]*Y-F[2]*30];
 const l=liste(o[0],o[1],o[2],d[0],d[1],d[2]);let t=.5,tr=0;for(let i=0;i<240;i++){const e=kart(l,o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t);if(e<.00012){tr=1;break}t+=e*.92;if(t>(D.maks||60))break}
 const q=(y*w+x)*9;if(!tr){B[q+5]=999;continue}
 const px=o[0]+d[0]*t,py=o[1]+d[1]*t,pz=o[2]+d[2]*t;let bo=l[0],bd=1e9;for(const b of l){const e=od(b,px,py,pz);if(e<bd){bd=e;bo=b}}mg=0;od(bo,px,py,pz,true);const A=mc;
 const E=.0025+t*.0003,ne=nar(px,py,pz,.02),bk=D.bulk*(bo.bulk??1),f=(a,b,c)=>kart(ne,a,b,c)-bk*bulk(a-(bo.dx||0),b,c);
 const a1=f(px+E,py-E,pz-E),a2=f(px-E,py-E,pz+E),a3=f(px-E,py+E,pz-E),a4=f(px+E,py+E,pz+E),n=n3([a1-a2-a3+a4,-a1-a2+a3+a4,-a1+a2-a3+a4]);
 let sh=1;{const j=sol,ox=px+n[0]*.02,oy=py+n[1]*.02,oz=pz+n[2]*.02,L=liste(ox,oy,oz,...j);let tt=.02;for(let i=0;i<60;i++){const e=kart(L,ox+j[0]*tt,oy+j[1]*tt,oz+j[2]*tt);if(e<.0015){sh=0;break}if(!omtr)sh=Math.min(sh,9*e/tt);tt+=Math.max(.012,e*.6);if(tt>9)break}sh=Math.max(0,sh)}
 let ao=0,sc=1;const N=nar(px,py,pz,1);for(let i=1;i<=4;i++){const hh=.05+.05*i*i;ao+=Math.max(0,hh-kart(N,px+n[0]*hh,py+n[1]*hh,pz+n[2]*hh))*sc;sc*=.7}ao=Math.max(0,1-ao*1.3);
 const nl=n[0]*sol[0]+n[1]*sol[1]+n[2]*sol[2],H=n3([sol[0]-d[0],sol[1]-d[1],sol[2]-d[2]]),nh=Math.max(0,n[0]*H[0]+n[1]*H[1]+n[2]*H[2]);
 // normal i kameraets akser
 const nx=n[0]*R[0]+n[1]*R[1]+n[2]*R[2],ny=n[0]*U[0]+n[1]*U[1]+n[2]*U[2];
 B[q]=A[0];B[q+1]=A[1];B[q+2]=A[2];B[q+3]=nx;B[q+4]=ny;B[q+5]=t;B[q+6]=Math.max(0,(nl+.25)/1.25)*((bo.lag?.5:.15)+(bo.lag?.5:.85)*sh);B[q+7]=ao;B[q+8]=nh*Math.min(1,sh*1.6);id[y*w+x]=(bo.nr+1)*32+mi;lg[y*w+x]=bo.lag||0}}
return D};
