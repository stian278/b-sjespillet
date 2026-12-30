// Leireformene alt i spillet er bygget av: kuler, egg, pølser, klosser, ringer og sylindere.

const ku=(c,a,r,x={})=>({t:0,c,a,r,...x}),el=(c,a,e,x={})=>({t:1,c,a,e,...x}),ka=(c,a,b,r,r2=r,x={})=>({t:2,c,a,b,r,r2,...x}),bo=(c,a,e,r=.08,x={})=>({t:3,c,a,e,r,...x}),ri=(c,a,ax,R,r,x={})=>({t:4,c,a,ax,R,r,...x}),sy=(c,a,ax,R,h,r=.06,x={})=>({t:5,c,a,ax,R,h,r,...x});
let sd=7;const rn=(a=0,b=1)=>{sd=(sd*1664525+1013904223)>>>0;return a+sd/4294967296*(b-a)};
const O=(c,r,p,x={})=>({c,r,p,...x});
const sekk=(a,b)=>{for(const p of b)a.push(p)};
function oyne(p,xs,y,z,r,bl=[.1,0]){for(const x of xs){p.push(ku('#fffdf8',[x,y,z],r,{g:2}));p.push(ku('#1d1826',[x+bl[0]*r*1.6,y+bl[1]*r,z-r*.62],r*.54,{g:2}));p.push(ku('#ffffff',[x+bl[0]*r*1.6-r*.17,y+bl[1]*r+r*.24,z-r*1.08],r*.14,{g:3}))}}
function utedo(c,v,dor,inne,side){const p=[],dk=v[1],ly=v[0];const W=1.25,H=3;
 p.push(bo(inne.bak,[0,1.5,.9],[1.15,1.5,.08],.04));for(let i=0;i<5;i++){const z=-.95+i*.47;for(const s of[-1,1])p.push(bo(i%2?ly:dk,[s*W,1.5,z],[.1,1.5,.225],.07))}
 for(const s of[-1,1])p.push(bo(ly,[s*1.02,1.5,-1.15],[.24,1.5,.1],.08));for(let i=0;i<5;i++)p.push(bo(i%2?ly:dk,[-.99+i*.495,3+(2-Math.abs(i-2))*.2,-1.15],[.235,.42+(2-Math.abs(i-2))*.2,.1],.08));
 for(const s of[-1,1])p.push(bo('#fbeeda',[s*.76,1.3,-1.2],[.09,1.34,.12],.06));p.push(bo('#fbeeda',[0,2.66,-1.2],[.86,.1,.12],.06));p.push(el('#c9bda9',[0,.05,-1.6],[.95,.17,.42]));
 for(const s of[-1,1]){const a=s*-.72;for(let i=0;i<4;i++){const q=.2+i*.5;p.push(bo(i%2?'#cdbfd9':'#dccfe6',[s*(q*.76),4.3-q*.66,-.12],[.31,.1,1.5],.09,{rz:a}))}}p.push(ka('#efe6f5',[0,4.38,-1.6],[0,4.38,1.35],.14));
 p.push(ka('#ff6f7d',[-.17,3.55,-1.32],[0,3.3,-1.34],.15,.08));p.push(ka('#ff6f7d',[.17,3.55,-1.32],[0,3.3,-1.34],.15,.08));
 const a=side*.95;const dx=side*.78;for(let i=0;i<3;i++){const u=.25+i*.46;p.push(bo(i%2?dor[1]:dor[0],[dx+side*Math.cos(1.15)*u,1.32,-1.25-Math.sin(1.15)*u],[.235,1.25,.075],.07,{ry:side*1.15}))}
 p.push(ku('#ffd13b',[dx+side*Math.cos(1.15)*1.3-side*.12,1.3,-1.25-Math.sin(1.15)*1.3],.12,{g:2}));sekk(p,inne.p);return O(c,3.6,p,{bc:[0,2.2,-.3],ry:0,s:1})}
const mais=(c,s=.24)=>O(c,s*1.7,[el('#ffc928',[0,0,0],[s,s*1.12,s*.6]),el('#fff3b5',[0,-s*.95,0],[s*.45,s*.4,s*.42],{k:s*.35})],{});
function basill(c,f,o={}){const p=[ku(f[0],[0,.62,0],.52)];for(let i=0;i<26;i++){const a=i*2.4,y=1-2*(i+.5)/26,r=Math.sqrt(1-y*y),q=[r*Math.cos(a),y,r*Math.sin(a)];if(q[2]<-.72)continue;p.push(ka(f[1],[q[0]*.45,.62+q[1]*.45,q[2]*.45],[q[0]*.74,.62+q[1]*.74,q[2]*.74],.075,.045,{k:.03}))}if(o.en)oyne(p,[0],.75,-.4,.25,[0,0]);else oyne(p,[-.18,.18],.76,-.4,.17,[0,0]);p.push(el('#4a1730',[0,.42,-.48],[.2,.09,.06],{k:.02,kc:1}));for(const x of[-.09,.09])p.push(bo('#fff',[x,.46,-.54],[.04,.045,.03],.015));for(const s of[-1,1])p.push(ka(f[1],[s*.2,.2,0],[s*.24,.02,-.05],.09,.1));return O(c,1.1*(o.s||1),p,{bc:[0,.6,0],...o})}
function do_(c,o={}){const p=[];p.push(ka('#f4f1f6',[0,.15,0],[0,.7,-.1],.5,.42,{}));p.push(el('#fbfaff',[0,1.05,-.25],[.85,.42,.95],{k:.2}));p.push(el('#54c7dc',[0,1.44,-.3],[.52,.1,.6],{g:2}));p.push(ri('#ffcb38',[0,1.42,-.3],1,.66,.15,{kz:.88}));p.push(bo('#fbfaff',[0,1.9,.75],[.85,.75,.3],.16));p.push(bo('#ebe5f2',[0,2.7,.75],[.95,.12,.38],.1));p.push(ka('#ffcb38',[0,2.8,.75],[0,3.05,.75],.07));p.push(ku('#f0525f',[0,3.15,.75],.17,{g:2}));return O(c,2.4*(o.s||1),p,{bc:[0,1.5*(o.s||1),0],...o})}
module.exports={ku,el,ka,bo,ri,sy,O,rn,oyne,mais,basill,do_,utedo,frø:v=>{sd=v}};
