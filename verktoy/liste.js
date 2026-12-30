// Alle bildene spillet bruker. b og h er størrelsen i spillet, og ax, ay er punktet figuren står på.
// skala gir mindre skarpe bakgrunner, og periode gjør at bildet kan gjentas bortover.
// midt er punktet bildet snus rundt, når det ikke er ankerpunktet.
const helt=require('./helt'),{ku,el,ka,bo,ri,sy,O,rn,oyne,mais,basill,do_,utedo,frø}=require('./former');const L=module.exports={};
const GR='#93a648',GR2='#7f9f3f',JO='#a8713f',JO2='#8a5631',STEIN='#b7aca0',ROSA='#d98aa6',LILLA='#8d73b8',ROD='#cf4a3c',VANN='#7fc4dc',S=Math.sin,TAU=Math.PI*2;
const kj=(f,r,punkt,r2=r)=>punkt.slice(1).map((p,i)=>{const n=punkt.length-1;return ka(f,punkt[i],p,r+(r2-r)*i/n,r+(r2-r)*(i+1)/n,{k:.02})});

// ---------- Helten ----------
const H=(navn,p,i=0,x={})=>{L[navn]=()=>({b:230,h:230,ax:115,ay:200,obj:[helt(p)],fro:i*5.3,...x})};
for(let i=0;i<8;i++){const a=i/8*TAU,f=(x,a)=>[x,Math.max(0,S(a))*.34,-Math.cos(a)*.52,Math.max(0,S(a-1))];H('gaa'+i,{fot:[f(-.33,a),f(.33,a+Math.PI)],y:Math.abs(S(a))*.1,hoy:1-Math.cos(a*2)*.035,rz:S(a)*.05,lut:-.12+S(a*2)*.08,arm:[[-1.25,.72+S(a)*.12,-.05+Math.cos(a)*.35],[1.25,.72-S(a)*.12,-.05-Math.cos(a)*.35]]},i)}
[1,.982,.965,.982].forEach((hoy,i)=>H('staa'+i,{hoy,ry:-.35,arm:[[-1.2,.52+i%2*.03,-.2],[1.2,.52+i%2*.03,-.2]]},i));
H('blunk',{ry:-.35,blunk:1},1);
const opp=[[-1.2,1.5,-.1],[1.2,1.55,-.1]],trekk=[[-.36,.22,.12,.5],[.36,.34,-.12,.6]];
H('hopp',{hoy:1.07,fot:trekk,arm:opp,blikk:[.16,.35],rz:-.08},2);
H('fall',{hoy:1.03,fot:[[-.42,-.02,.1,.8],[.42,.05,-.1,.6]],arm:[[-1.32,1.35,-.1],[1.32,1.4,-.1]],store:1,munn:'o',blikk:[.12,-.3]},3);
H('land',{hoy:.8,arm:[[-1.38,.42,-.2],[1.38,.42,-.2]]},4);
H('promp',{hoy:.92,ry:-.75,fot:trekk,rz:-.2,blunk:1,arm:[[-1.1,1.25,-.5],[1.1,1.25,-.5]]},5);
H('au',{ry:-.3,store:1,munn:'o',blikk:[0,.1],rz:.2,arm:[[-1.35,1.15,-.2],[1.35,1.2,-.2]],fot:[[-.45,.1,-.2,.8],[.45,.02,-.2,.5]]},6);
H('jubel0',{ry:-.12,hoy:1.05,arm:opp,blikk:[0,.2]},7);H('jubel1',{ry:.12,hoy:.95,arm:[[-1.35,1.2,-.1],[1.35,1.2,-.1]],blikk:[0,.2]},8);
for(let i=0;i<6;i++){const a=i/6*TAU,f=(x,a)=>[x,-.02+S(a)*.1,S(a)*.42,.4];H('svom'+i,{ry:-.5,rz:-.85,hoy:1.03,fot:[f(-.36,a),f(.36,a+Math.PI)],arm:[[-1.18,1.0+Math.cos(a)*.5,-.3+S(a)*.3],[1.18,1.0+Math.cos(a+.4)*.5,-.3+S(a+.4)*.3]],blikk:[.1,.25]},i,{ax:75,ay:175,midt:[107,136]})}

// ---------- Figurer og ting ----------
const T=(navn,b,h,ax,ay,lag,x={})=>{L[navn]=()=>{frø(5);const o=lag();return{b,h,ax,ay,obj:Array.isArray(o)?o:[o],...x}}};
T('basill1',136,136,68,114,()=>basill([0,0,0],['#c98bb5','#b87aa6'],{s:1.1}));T('basill2',136,136,68,114,()=>basill([0,0,0],['#d9734f','#c8623f'],{en:1,s:1.1}));
T('basill3',136,136,68,114,()=>basill([0,0,0],['#8fb74f','#7ca23f'],{s:1.1}));
T('mais',52,62,26,29,()=>mais([0,0,0],.3));T('mais_stor',90,96,45,48,()=>mais([0,0,0],.52));
T('do',180,256,84,226,()=>do_([0,0,0],{s:.95,ry:.35}));
T('sky',150,110,75,55,()=>{const s=.55;return O([0,0,0],3*s,[ku('#c9d667',[0,0,0],s),ku('#d8e27a',[s*.95,-.12*s,0],s*.72,{k:.06}),ku('#c0ce5a',[-s*.95,-.15*s,.05],s*.7,{k:.06}),ku('#d8e27a',[.15*s,s*.62,.05],s*.62,{k:.06})])});
T('damp',56,52,28,26,()=>O([0,0,0],1,[ku('#d8e27a',[0,0,0],.27),ku('#c9d667',[.2,-.06,0],.17,{k:.05}),ku('#c0ce5a',[-.18,-.05,.02],.18,{k:.05})]));
const boble=(r)=>O([0,0,0],r*1.3,[ri('#eef9fa',[0,0,0],2,r,r*.04+.02),...kj('#ffffff',r*.07,[[-r*.62,r*.05,0],[-r*.5,r*.38,0],[-r*.2,r*.6,0]])]);
T('boble',230,230,115,115,()=>boble(1.62));T('boble_liten',56,56,28,28,()=>boble(.34));
T('ror',290,210,165,105,()=>O([0,0,0],3.4,[sy(LILLA,[-.9,0,0],0,1.05,1.7,.1),sy('#a48bcb',[.95,0,0],0,1.32,.28,.12),sy('#3b2f52',[1.2,0,0],0,.86,.12,.03)],{ry:.45}));
for(let i=0;i<3;i++)T('gjedde'+i,390,170,195,85,()=>{const v=(i-1)*.5,hx=1.75,p=[el('#7f9f3f',[0,0,0],[2,.52,.42]),ka('#7f9f3f',[-1.3,-.02,0],[-2.75,-.12,0],.36,.13,{k:.2}),el('#d5dc94',[-.1,-.24,-.05],[1.7,.31,.38],{k:.06}),ka('#5c3a2a',[-2.8,-.17,-.1],[-1.95,-.2,-.27],.025),ku('#fffdf8',[-1.45,.24,-.3],.2,{g:2}),ku('#1d1826',[-1.52,.24,-.45],.1,{g:2})];
 for(const s of[-1,1]){const l=.62;p.push(el('#d9734f',[hx+Math.cos(v)*.45,s*.34,Math.sin(v)*.45],[l,.24,.09],{rz:s*.55,ry:v,k:.04}))}
 p.push(el('#d9734f',[.85,.6,.05],[.42,.3,.08],{rz:-.3,k:.04}),el('#d9734f',[.75,-.55,-.05],[.36,.26,.08],{rz:.3,k:.04}),el('#d9734f',[-.7,-.5,-.25],[.3,.2,.08],{rz:.4,k:.04}));for(let j=0;j<12;j++)p.push(ku('#d5dc94',[-1+j*.24,.12+(j%3)*.13-Math.abs(j-5)*.012,-.36+(j%3)*.07],.055));
 return O([0,0,0],3.2,p)},{fro:i*5.3});
[['fisk1','#f0b04c'],['fisk2','#e58a70'],['fisk3','#a88ac8']].forEach(([n,f])=>T(n,116,60,52,30,()=>O([0,0,0],1.2,[el(f,[0,0,0],[.5,.27,.16]),el(f,[.55,.14,0],[.24,.11,.07],{rz:.6}),el(f,[.55,-.14,0],[.24,.11,.07],{rz:-.6}),ku('#fffdf8',[-.27,.06,-.12],.08),ku('#1d1826',[-.29,.06,-.18],.04)],{lag:1})));

// ---------- Plattformer: y = 0 er det man står på ----------
const strå=(w,n)=>Array.from({length:n},(_,i)=>O([-w/2+w*(i+rn(.1,.9))/n,-.1,-.5],.6,[ka(i%2?'#86a83f':'#a3bd55',[0,0,0],[rn(-.14,.14),rn(.26,.42),0],.1,.045)]));
const klump=(w,h,F,topp,under)=>{const p=[],n=Math.round(w/.62),rad=(y,ry,f,z,k)=>{for(let i=0;i<n;i++)p.push(el(f[i%f.length],[-w/2+.45+i*(w-.9)/(n-1),y+rn(-.06,.06),z+rn(-.06,.06)],[.6,ry*rn(.92,1.08),.75],{k}))};
 if(under)rad(-h*2.8,h*1.25,[JO2,'#7d4e2e'],.15,.16);rad(-h*1.12,h,F,0,.16);for(let i=0;i<w*1.3;i++)p.push(el(STEIN,[rn(-w/2+.5,w/2-.5),rn(-h*1.45,-h*.6),-.7],[rn(.08,.17),rn(.07,.12),.08]));p.push(el(topp,[0,-.15,-.04],[w/2+.12,.24,.84],{k:.05,kc:1}));return O([0,0,0],Math.hypot(w/2+.4,h*3.6),p)};
const BRUN=['#9a6238','#8a5631','#a56c40'],REV=['#d6906c','#cc845f','#e09e7b'],P=(n,w,h,H,F,topp,u,g)=>T(n,w*64+30,H,w*32+15,40,()=>[klump(w,h,F,topp,u),...(g?strå(w-.8,Math.round(w*1.7)):[])],{vipp:.2,bulk:.35,spor:0});
P('mark_s',4,.8,270,BRUN,GR,1,1);P('mark_m',7,.8,270,BRUN,GR,1,1);P('mark_l',11,.8,270,BRUN,GR,1,1);P('oy',3.6,.55,130,BRUN,GR,0,1);
P('rev_s',3,.55,130,REV,'#a9bf6a');P('rev_m',5,.6,140,REV,'#a9bf6a');P('rev_l',7,1.25,270,REV,'#a9bf6a',0,0);
T('rull',230,150,115,42,()=>{const h=1.45;return O([0,-.48,0],h+.8,[sy('#fbf8f1',[0,0,0],0,.46,h,.06),sy('#b98a58',[-h+.02,0,0],0,.2,.06,.02),ri('#e6dccb',[-h*.3,0,0],0,.46,.012),ri('#e6dccb',[h*.35,0,0],0,.46,.012),bo('#fbf8f1',[h*.55,-.5,-.42],[.42,.36,.03],.02)],{ry:-.18})});

// Skyer å gå på, flyvende dolokk og måker
const skyflate=(w)=>{const p=[],n=Math.round(w/.85);for(let i=0;i<n;i++){const r=rn(.4,.5);p.push(el(i%2?'#ffffff':'#f3f7f8',[-w/2+.55+i*(w-1.1)/(n-1),.04-r,.1],[.72,r,.8],{k:.12}))}const m=n-1;for(let i=0;i<m;i++){const u=(i+.5)/m,h=Math.sin(u*Math.PI);p.push(el(i%2?'#dbe7ee':'#e9f0f4',[-w/2+.95+i*(w-1.9)/(m-1),-.52-h*.14,-.3],[.6*rn(.95,1.15),.32+h*.12,.6],{k:.1}))}return O([0,0,0],w/2+1,p)};
for(const[n,w]of[['luft_s',4],['luft_m',6.5],['luft_l',10]])T(n,w*64+40,130,w*32+20,40,()=>skyflate(w),{vipp:.2,bulk:.35,spor:0});
for(let i=0;i<3;i++){const v=(i-1)*.5;T('dofly'+i,330,190,165,85,()=>{const p=[el('#fbfaff',[0,-.62,0],[.85,.55,.62],{k:.12}),el('#efeaf5',[0,-.2,0],[1.36,.2,.8],{k:.05}),el('#ffcb38',[0,-.1,-.03],[1.28,.13,.78],{k:.03,kc:1})];
 for(const s of[-1,1])for(let j=0;j<3;j++){const a=v+.35-j*.33,l=.62-j*.08;p.push(el(j%2?'#e6edf2':'#fffdf8',[s*(1.15+Math.cos(a)*l),-.32+Math.sin(a)*l,.12+j*.05],[l,.16,.1],{rz:s*a,k:.03}))}
 oyne(p,[-.24,.26],-.52,-.62,.19,[.12,.1]);p.push(...kj('#5a2f1c',.022,[[-.2,-.82,-.6],[-.1,-.89,-.6],[0,-.91,-.6],[.1,-.89,-.6],[.2,-.82,-.6]]));return O([0,0,0],2.6,p)})
 T('fugl'+i,210,170,105,85,()=>{const p=[el('#fbf8f1',[.05,0,0],[.62,.4,.38],{k:.08}),ku('#fbf8f1',[-.56,.34,-.05],.31,{k:.12}),el('#c3ced6',[.72,.1,0],[.34,.12,.2],{rz:.25,k:.05}),ka('#f0a03a',[-.8,.3,-.14],[-1.16,.2,-.16],.1,.045),ka('#f0a03a',[.12,-.36,-.1],[.34,-.56,-.1],.045,.06),ka('#f0a03a',[-.08,-.36,-.1],[.12,-.58,-.1],.045,.06)];
 oyne(p,[-.7,-.46],.46,-.28,.13,[-.1,0]);const a=.85-i*.75;p.push(el('#aebdc8',[.28+Math.cos(a)*.42,.12+Math.sin(a)*.42,-.3],[.6,.17,.12],{rz:a,k:.04}),el('#c3ced6',[.2+Math.cos(a)*.34,.12+Math.sin(a)*.36,.32],[.55,.15,.1],{rz:a,k:.04}));return O([0,0,0],1.6,p)},{fro:i*5.3})}

// ---------- Bakgrunner ----------
// Alt som stikker over kanten av en periode, tegnes også på den andre siden
const rundt=(B,o)=>{o.forEach((q,i)=>q.nr=i);return o.flatMap(q=>[-B,0,B].filter(d=>Math.abs(q.c[0]+d-B/2)<B/2+q.r+1.5).map(d=>({...q,c:[q.c[0]+d,q.c[1],q.c[2]],dx:d})))};
const rekke=(B,n,f)=>Array.from({length:n},(_,i)=>f(i*B/n,i));
const bånd=(B,n,y,z,rx,ry,rz,f,lag,v=.12)=>rekke(B,n,(x,i)=>O([x,y(x/B*TAU)+rn(-v,v)*.5,z+(i%2)*.05],Math.max(rx,ry)*1.5,[el(f[i%f.length],[0,0,0],[rx*rn(.95,1.1),ry*rn(1-v,1+v),rz]),el(f[(i+1)%f.length],[rx*.45,rn(-v,v),.03],[rx*.8,ry*rn(1-v,1),rz*.95],{k:.25})],{lag}));
const samlet=(B,l,lag,nr)=>{const p=[];for(const d of[-B,0,B])for(const o of l)if(Math.abs(o.c[0]+d-B/2)<B/2+4)for(const q of o.p)p.push({...q,a:[q.a[0]+o.c[0]+d,q.a[1]+o.c[1],q.a[2]+o.c[2]],k:.3});return O([0,0,0],0,p,{inf:1,lag,bulk:0,nr})};
const skyen=(c,s)=>O(c,2.5*s,[el('#a9cfe0',[0,0,0],[1.5,.42,.2]),el('#a9cfe0',[-1,-.1,0],[.9,.3,.18],{k:.12}),el('#a9cfe0',[1.05,-.06,0],[1,.32,.18],{k:.12}),el('#a9cfe0',[.3,.25,0],[.8,.36,.18],{k:.12})],{s,lag:2});
const blomst=(c,f,h)=>{const p=[...kj('#55752f',.055,[[0,0,0],[.06,h*.5,0],[0,h,0]]),el(GR2,[.28,h*.45,0],[.3,.13,.06],{rz:.5})];for(let i=0;i<9;i++){const v=i*.698;p.push(el(f,[Math.cos(v)*.3,h+Math.sin(v)*.3,-.04],[.17,.115,.07],{rz:v}))}p.push(el('#e8b53a',[0,h,-.1],[.2,.2,.09]));for(const x of[-.075,.085])p.push(ku('#fffdf8',[x,h+.05,-.17],.066),ku('#1d1826',[x+.01,h+.05,-.225],.03));p.push(...kj('#5a2f1c',.007,[[-.1,h-.05,-.178],[-.055,h-.088,-.182],[0,h-.102,-.184],[.055,h-.088,-.182],[.1,h-.05,-.178]]));return O(c,h+.8,p,{lag:1,bc:[0,h*.5,0]})};
const flatt={vipp:0,bulk:.4};
L.jord_fjern=()=>{frø(3);const B=24;return{...flatt,periode:B*64,skala:.7,b:B*64,h:330,ax:0,ay:300,him:['#fbf7ec','#e4f0f2'],obj:rundt(B,[skyen([4,3,6],1.2),skyen([12.5,3.35,6],.85),skyen([19,2.75,6],1.1),...bånd(B,9,a=>-.6+S(a*2)*.4,5,2.2,1.25,.6,['#c3b552','#b9b04c'],2)])}};
L.jord_naer=()=>{frø(11);const B=28,o=[];
 o.push(...bånd(B,20,a=>-1.0+S(a*3)*.12,1.35,1.12,.88,.62,[JO,'#9c673a','#b27a45'],1),...bånd(B,24,a=>-.1+S(a*2)*.05,1.15,.95,.2,.62,[GR,'#a3b355'],1,.08));
 for(let i=0;i<72;i++)o.push(O([B*(i+rn(.1,.9))/72,0,.75],.6,[ka(i%2?GR2:'#a3b95c',[0,0,0],[rn(-.12,.12),rn(.2,.4),0],.055,.02)],{lag:1}));
 for(const[x,n,f,h]of[[3,5,'#d96a4a',1.5],[10.6,6,'#7fa8cf',1.6],[14.6,5,'#c98bb5',1.35],[22.5,6,'#e0a52a',1.55]]){for(let i=0;i<n;i++){const v=(i/(n-1)-.5)*1.8,p=[[0,0,0]];for(let k=1;k<5;k++)p.push([S(v)*k*.42+rn(-.08,.08),-Math.cos(v*.8)*k*.46,0]);o.push(O([x,-.1,.62],2.4,[...kj('#7a5236',.085,p,.025),ka('#7a5236',p[2],[p[2][0]+(v>0?.28:-.28),p[2][1]-.3,0],.035,.015)],{lag:1,bc:[0,-.9,0]}))}o.push(blomst([x,-.05,.7],f,h))}
 for(const[x,f,g]of[[12.6,[ROD,'#bd4134'],['#5d9a62','#4f8a55']],[25.4,['#eab33a','#dca42c'],['#5f97c4','#5388b4']]]){const u=utedo([x,-.03,1.1],f,g,{bak:'#4a3436',p:[]},1);u.s=.46;u.r=1.95;u.bc=[0,1,0];u.lag=1;for(const p of u.p){if(['#dccfe6','#cdbfd9','#efe6f5'].includes(p.c))p.c=p.c=='#cdbfd9'?'#a79aa0':'#c0b3b6';if(p.c=='#ff6f7d')p.c='#33251f'}o.push(u)}
 for(let i=0;i<13;i++)o.push(O([B*(i+rn(.2,.8))/13,rn(-1.35,-.75),.68],.5,[el(STEIN,[0,0,0],[rn(.2,.32),rn(.14,.2),.16])],{lag:1}));
 // sandjord bak alt, med noen store, bleke steiner i
 o.push(...rekke(B,9,(x,i)=>O([x,-4+(i%3-1)*1.3+rn(-.3,.3),2.45],2.2,[el(i%2?'#e3c58e':'#f1dcb2',[0,0,0],[rn(1.4,1.9),rn(.9,1.2),.18])],{lag:1,bulk:0})));
 const v=O([0,0,0],0,[bo('#ecd3a2',[B/2,-6.6,2.6],[B,6.4,.12],.05)],{inf:1,lag:1,bulk:0,nr:999});
 return{...flatt,periode:B*64,skala:.7,b:B*64,h:820,ax:0,ay:270,obj:[...rundt(B,o),v]}};
L.jord_vann=()=>{frø(2);const B=10,l=bånd(B,5,a=>-1.6+S(a)*.05,0,1.5,1.35,.5,[VANN],1,.05),v=samlet(B,l,1,0),s=[];for(const[x,y]of[[1.4,-.75],[4.6,-1.1],[7.9,-.8]])s.push(O([x,y,-.6],1,kj('#4d92b0',.03,[[-.5,0,0],[-.38,.07,0],[-.25,.1,0],[-.12,.07,0],[0,0,0],[.12,.07,0],[.25,.1,0],[.38,.07,0],[.5,0,0]]),{lag:1,nr:s.length+1}));return{...flatt,periode:B*64,b:B*64,h:150,ax:0,ay:25,obj:[v,...s]}};
L.hav_fjern=()=>{frø(4);const B=24;return{...flatt,periode:B*64,skala:.6,b:B*64,h:820,ax:0,ay:400,him:['#dcedec','#dcedec'],obj:[[4.6,7,['#cfe6e6','#c2e0e2']],[2.4,5.6,['#a5d3dc','#98ccd8']],[-.8,4.4,['#7cbccf','#70b3c9']]].map(([y,z,f],i)=>samlet(B,bånd(B,9,a=>y-1.4+S(a*(i+1)+z)*.45,z,2.5,i==2?5.2:2.6,.5,f,2,.04),2,i))}};
L.hav_naer=()=>{frø(9);const B=28,o=[],tang=(x,h,f,n=3)=>{for(let i=0;i<n;i++){const d=(i-(n-1)/2)*.42,H=h*(1-Math.abs(i-(n-1)/2)*.24),p=[];for(let k=0;k<=6;k++)p.push([d*(.4+k/6)+S(k*1.15+i*2)*.17,H*k/6,0]);o.push(O([x,.1,.6+i*.1],H*.6+.6,kj(f,.17,p,.03),{lag:1,bc:[d*.6,H/2,0]}))}};
 tang(2,2.6,GR2);tang(6.5,2.1,ROSA);tang(10,3.2,GR2);tang(13.2,1.9,'#a88ac8',2);tang(17.5,2.8,GR2);tang(21,2.2,ROSA);tang(25,2.4,'#a88ac8');
 for(const x of[4,5,8.4,12,15.6,19.3,23,26.6])o.push(O([x,rn(-.35,.05),.2],.6,[el(STEIN,[0,0,0],[rn(.2,.32),rn(.13,.2),.14])],{lag:1}));
 return{...flatt,periode:B*64,skala:.7,b:B*64,h:400,ax:0,ay:320,obj:[samlet(B,bånd(B,12,a=>.4+S(a*3)*.35,3.2,2.1,1.6,.5,['#559fbd','#4d96b5'],1,.06),1,900),samlet(B,bånd(B,13,a=>-1.5+S(a*2)*.12,1.5,1.9,1.7,.8,['#e6cc92','#dcc084'],1,.06),1,901),...rundt(B,o)]}};
// Lufta, om dagen og om natta
const skyF=(c,s,F,lag)=>O(c,2.6*s,[el(F[0],[0,0,0],[1.5,.5,.24]),el(F[1],[-1.05,-.1,0],[.9,.36,.2],{k:.12}),el(F[0],[1.05,-.06,0],[1,.4,.2],{k:.12}),el(F[1],[.3,.36,0],[.8,.44,.2],{k:.12}),el(F[0],[-.5,.3,0],[.6,.36,.2],{k:.12})],{s,lag});
const fjes=(p,r,z)=>{for(const x of[-.34,.34])p.push(ku('#fffdf8',[x*r,.12*r,z],r*.2,{g:2}),ku('#1d1826',[x*r+.02,.12*r,z-r*.13],r*.1,{g:2}));p.push(...kj('#5a2f1c',r*.03,[[-.3*r,-.25*r,z],[-.16*r,-.37*r,z-.02],[0,-.41*r,z-.03],[.16*r,-.37*r,z-.02],[.3*r,-.25*r,z]]))};
const ballong=(c,s,f,g)=>O(c,2.6*s,[el(f,[-.72,1.1,.05],[.42,.86,.6]),el(f,[.72,1.1,.05],[.42,.86,.6]),el(g,[-.42,1.1,0],[.42,1,.72],{k:.03}),el(g,[.42,1.1,0],[.42,1,.72],{k:.03}),el(f,[0,1.1,-.06],[.36,1.08,.8],{k:.03}),ka('#7a5236',[-.45,.3,0],[-.2,-.45,0],.025),ka('#7a5236',[.45,.3,0],[.2,-.45,0],.025),bo('#b27a45',[0,-.62,0],[.27,.18,.22],.06),el('#8a5631',[0,-.43,0],[.33,.07,.27])],{s,lag:1,bc:[0,.6,0]});
const himmel=(natt)=>()=>{frø(6);const B=24,o=[],F=natt?['#4a5a94','#415088']:['#eef5f7','#dfecf2'];
 const r=1.05,k=[ku(natt?'#ffe9a8':'#ffd04a',[0,0,0],r)];if(!natt)for(let i=0;i<11;i++){const v=i*TAU/11;k.push(ka('#f7b733',[Math.cos(v)*1.22,Math.sin(v)*1.22,.1],[Math.cos(v)*1.58,Math.sin(v)*1.58,.1],.11,.07))}fjes(k,r,-r*.93);o.push(O([6.5,3.35,4],2,k,{lag:1}));
 for(const[x,y,s]of[[1.5,4.6,.9],[11.5,2.3,1.2],[16.5,4.4,1],[21.5,1.4,1.3],[3.2,.2,1.1],[14.2,-.6,.95]])o.push(skyF([x,y,6],s,F,2));
 if(natt)for(let i=0;i<34;i++){const x=B*(i+rn(.1,.9))/34,y=rn(-1.5,6);if(Math.hypot(x-6.5,y-3.35)<2)continue;const s=rn(.05,.12),q=[];for(let j=0;j<5;j++){const v=j*TAU/5+.3;q.push(ka('#ffe08a',[0,0,0],[Math.cos(v)*s*1.5,Math.sin(v)*s*1.5,0],s*.6,s*.2))}o.push(O([x,y,7],.4,q,{lag:1}))}
 o.push(...bånd(B,9,a=>-4.2+S(a*2)*.4,5,2.3,1.6,.6,natt?F:['#9ccbe2','#8dc1dc'],2));
 return{...flatt,periode:B*64,skala:.65,b:B*64,h:820,ax:0,ay:400,him:natt?['#000000','#7c8cc0','#2f3b70']:['#000000','#e3f1f3','#8ec8e2'],obj:rundt(B,o)}};
L.luft_fjern=himmel(0);L.natt_fjern=himmel(1);
const midt=(natt)=>()=>{frø(12);const B=28,F=natt?['#7f8ec2','#6f7fb6']:['#ffffff','#e4eef3'],o=[];for(const[x,y,s]of[[3,1.6,1.1],[9.2,-1.7,1.3],[14.5,2.6,.9],[19,-.4,1.2],[25,1,1]])o.push(skyF([x,y,2],s,F,1));
 o.push(ballong([12.2,.6,1.2],.95,'#d9604f','#f3d27a'),ballong([22.6,-1.6,1.2],.75,'#5f97c4','#f4efe2'));return{...flatt,periode:B*64,skala:.7,b:B*64,h:640,ax:0,ay:320,obj:rundt(B,o)}};
L.luft_naer=midt(0);L.natt_naer=midt(1);
const teppe=(natt)=>()=>{frø(2);const B=12,l=rekke(B,9,(x,i)=>O([x,-1.35+(i%3)*.16,(i%2)*.2],1.8,[el((natt?['#8796cb','#7686bd']:['#f6fafb','#e2ecf2'])[i%2],[0,0,0],[1.05*rn(.9,1.12),1.1,.5])]));return{...flatt,periode:B*64,b:B*64,h:150,ax:0,ay:25,obj:[samlet(B,l,1,0)]}};
L.luft_bunn=teppe(0);L.natt_bunn=teppe(1);
