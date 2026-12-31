// Prøver reglene i den åpne verdenen uten skjerm: kan alt nås til fots, og virker bygging, dyr, bil og lagring?
const path = require('path'), { Rike, K, N, H, VANN, BYGG, START, TAARN, AAKER, TAARNTRINN } = require(path.join(__dirname, '../js/klosser.js')); let feil = 0;
const sjekk = (navn, ok, mer = '') => { if (!ok) feil++; console.log(`${ok ? 'ok  ' : 'FEIL'} ${navn} ${mer}`); }, DT = 1 / 60;
const r = new Rike(), topp = (x, z) => r.topp(x + .5, z + .5);

// 1. korteste vei fra start til alle steder man kan stå, med én kloss opp om gangen og så langt ned som man vil
const st = (x, y, z) => x + N * (z + N * y), fra = new Int32Array(N * N * H).fill(-1), ko = [st(Math.floor(START.x), 7, Math.floor(START.z))]; fra[ko[0]] = ko[0]; const ledig = (x, y, z) => !r.fast(x, y, z) && !r.fast(x, y + 1, z);
for (let q = 0; q < ko.length; q++) { const i = ko[q], x = i % N, z = Math.floor(i / N) % N, y = Math.floor(i / N / N); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b; if (X < 2 || Z < 2 || X >= N - 2 || Z >= N - 2) continue; let Y = y; if (!ledig(X, Y, Z)) { Y++; if (!ledig(X, Y, Z) || r.fast(x, y + 2, z)) continue; } while (Y > VANN && !r.fast(X, Y - 1, Z)) Y--; const j = st(X, Y, Z); if (fra[j] < 0) { fra[j] = i; ko.push(j); } } }
const vei = (x, z, y = r.bakke(x, z)) => { let i = st(Math.floor(x), y, Math.floor(z)); if (fra[i] < 0) return null; const l = []; while (fra[i] !== i) { l.push([i % N + .5, Math.floor(i / N) % N + .5]); i = fra[i]; } return l.reverse(); };
sjekk('alle maiskorn har en vei', r.mais.every(m => vei(m.x, m.z)), r.mais.filter(m => !vei(m.x, m.z)).map(m => m.x + ',' + m.z).join(' '));
sjekk('alle dyr og basiller har en vei', [...r.dyr, ...r.basiller].every(m => vei(m.x, m.z)));

// 2. roboten går til maiskornene med ekte styring
const gaa = (v, x, z, sek = 70) => { const l = vei(x, z); if (!l) return false; const h = v.h; let sist = 0, px = h.x, pz = h.z; const n = l.findIndex(([a, b]) => Math.hypot(a - h.x, b - h.z) < 2); let i = Math.max(0, n);
  for (let s = 0; s < sek * 60 && i < l.length; s++) { const [a, b] = l[i], dx = a - h.x, dz = b - h.z, d = Math.hypot(dx, dz); if (d < .4) { i++; continue; } if (s % 45 === 44) { sist = Math.hypot(h.x - px, h.z - pz) < .3 ? 12 : 0; px = h.x; pz = h.z; } v.steg(DT, { x: dx / d, z: dz / d, hopp: sist-- > 0 }); } return Math.hypot(h.x - x, h.z - z) < 1.6; };
let tatt = 0; const mangler = []; r.mais.forEach((m, i) => { const v = new Rike(); gaa(v, m.x, m.z); if (v.mais[i].tatt) tatt++; else mangler.push(`${i}:${m.x},${m.z} sto på ${v.h.x.toFixed(1)},${v.h.y.toFixed(1)},${v.h.z.toFixed(1)}`); });
sjekk('roboten finner maiskornene', tatt === r.mais.length, `${tatt}/${r.mais.length} ${mangler.join(' | ')}`);

// 3. tårnet bygges ferdig, og skya kaster bæsjen opp på toppen
{ const v = new Rike(); v.lager = [100, 0, 0, 0]; v.dyr = []; v.basiller = []; Object.assign(v.h, { x: TAARN.x + 3, y: 7, z: TAARN.z - 1.5 }); for (let i = 0; i < 90 * TAARNTRINN && !v.taarnferdig(); i++) v.steg(DT, { x: 0, z: 0, handling: i % 30 === 0 }); sjekk('tårnet blir ferdig', v.taarnferdig() && v.hendelser.some(e => e.hva === 'taarnferdig'), `${v.taarn.length} trinn, ${100 - v.lager[0]} bæsj`);
  let hoyest = 0; for (let i = 0; i < 60 * 5; i++) { v.steg(DT, { x: 0, z: v.h.y < 8 ? 1 : 0 }); hoyest = Math.max(hoyest, v.h.y); } sjekk('skya i tårnet kaster bæsjen over toppen', hoyest > 7 + TAARN.hoy + .5, 'høyest ' + hoyest.toFixed(1));
  const igjen = new Rike(JSON.parse(JSON.stringify(v.tilLagring()))); sjekk('tårnet huskes', igjen.taarnferdig() && Buffer.compare(Buffer.from(igjen.b), Buffer.from(v.b)) === 0); }

// 4. bygge, stable, bygge på vann, suge opp igjen og huske
{ const v = new Rike(); v.dyr = []; v.basiller = []; Object.assign(v.h, { x: 48.5, z: 38.5, y: 7, a: 0 }); let av = 0; const trykk = k => { v.steg(DT, { [k]: true }); v.steg(DT, {}); av++; }; for (let i = 0; i < 4; i++) trykk('handling'); const f = v.foran(); sjekk('klosser stables', v.topp(f.x, f.z) === 11, 'topp ' + v.topp(f.x, f.z) + ', lager ' + v.lager);
  const igjen = new Rike(JSON.parse(JSON.stringify(v.tilLagring()))); sjekk('klosser huskes', igjen.topp(f.x, f.z) === 11 && igjen.lager[0] === 8); for (let i = 0; i < 6; i++) trykk('plumper'); sjekk('plumperen gir klossene tilbake', v.topp(f.x, f.z) === 7 && v.lager[0] === 12, 'lager ' + v.lager);
  v.lager = [0, 0, 0, 0]; v.hendelser = []; trykk('handling'); sjekk('tomt lager bygger ikke', v.hendelser.some(e => e.hva === 'tom') && v.topp(f.x, f.z) === 7); }

// 5. åkeren, dyr, basill, vann og bil
{ const v = new Rike(); v.lager = [20, 0, 0, 0]; v.basiller = []; Object.assign(v.h, { x: AAKER.x + 4, z: AAKER.z - 1, y: 7 }); for (let i = 0; i < 600; i++) v.steg(DT, { handling: i % 20 === 0 && v.planter.some(p => !p.gjodslet) }); sjekk('jordbærene blir modne', v.planter.every(p => p.g === 1), `brukte ${20 - v.lager[0]} bæsj`); }
{ const v = new Rike(); const n = v.hauger.length; for (let i = 0; i < 60 * 60; i++) v.steg(DT, {}); sjekk('dyra bæsjer og holder seg på land', v.hauger.length > n && v.dyr.every(d => d.y > VANN && isFinite(d.x)), `${v.hauger.length} hauger`); sjekk('bæsjen står trygt i ro', Math.hypot(v.h.x - START.x, v.h.z - START.z) < 3 && v.h.y === 7); }
{ const v = new Rike(), b = v.basiller[0]; Object.assign(v.h, { x: b.x, z: b.z, y: b.y + 4, vy: 0, paa: false }); for (let i = 0; i < 90; i++) v.steg(DT, {}); sjekk('basillen klemmes når noen lander på den', !!b.borte); }
{ const v = new Rike(); Object.assign(v.h, { x: 25.5, z: 31.5, y: 8 }); for (let i = 0; i < 240; i++) v.steg(DT, {}); sjekk('bæsjen flyter i dammen', v.h.vann && v.h.y > 3.2 && v.h.y < 4.6, 'y ' + v.h.y.toFixed(2)); for (let i = 0; i < 60 * 8; i++) v.steg(DT, { x: 1, z: 0 }); sjekk('og kommer opp på land igjen', !v.h.vann && v.h.x > 33, `x ${v.h.x.toFixed(1)}`); }
{ const v = new Rike(); Object.assign(v.h, { x: v.bil.x - 2, z: v.bil.z, y: 7 }); v.steg(DT, {}); v.steg(DT, { handling: true }); const inni = v.h.bil, x0 = v.bil.x, z0 = v.bil.z; for (let i = 0; i < 90; i++) v.steg(DT, { x: -1, z: 0 }); const langt = Math.hypot(v.bil.x - x0, v.bil.z - z0); for (let i = 0; i < 60 * 25; i++) v.steg(DT, { x: Math.sin(i / 200), z: Math.cos(i / 270) }); const tort = v.bil.y > VANN; v.steg(DT, { handling: true }); sjekk('dobilen kjører, holder seg på land og slipper bæsjen ut', inni && langt > 6 && tort && !v.h.bil && !v.krasj(v.h, v.h.x, v.h.y, v.h.z), `kjørte ${langt.toFixed(1)}`); }

{ const v = new Rike({ lager: [50, 0, 0, 0] }), d = v.dyr[0], b = v.bil; for (const e of [d, b]) for (let y = 0; y < 3; y++) for (let x = -2; x < 3; x++) for (let z = -2; z < 3; z++) v.sett(Math.floor(e.x) + x, Math.floor(e.y) + y, Math.floor(e.z) + z, BYGG[0]); const w = new Rike(JSON.parse(JSON.stringify(v.tilLagring()))); for (let i = 0; i < 300; i++) w.steg(DT, {}); sjekk("dyr og bil kommer løs når noen har bygget over dem", [...w.dyr, w.bil].every(e => !w.krasj(e, e.x, e.y, e.z))); }

// dyr som er satt ut i dammen, havet, åkeren eller tårnet, kommer hjem, og kan ikke dyttes ut igjen
{ let borte = 0, dyttet = 0; for (const [x, z] of [[25, 31], [48, 3], [31, 47.5], [41, 60]]) { const v = new Rike(); for (const d of v.dyr) { d.x = x; d.z = z; d.y = v.topp(x, z); } v.h.x = 80; v.h.z = 46; v.h.y = v.topp(80, 46); for (let i = 0; i < 60 * 45; i++) v.steg(DT, {}); borte += v.dyr.filter(d => v.stengt(d, d.x, d.z)).length; }
  for (let i = 0; i < 4; i++) { const v = new Rike(), d = v.dyr[i], h = v.h; h.x = d.x + 2; h.z = d.z + 2; h.y = v.topp(h.x, h.z); for (let s = 0; s < 60 * 40; s++) { const dx = 25 - d.x, dz = 31 - d.z, l = Math.hypot(dx, dz) || 1, mx = d.x - dx / l * .5 - h.x, mz = d.z - dz / l * .5 - h.z, m = Math.hypot(mx, mz) || 1; v.steg(DT, { x: mx / m, z: mz / m }); if (v.stengt(d, d.x, d.z)) { dyttet++; break; } } }
  sjekk("dyr kommer hjem fra vann, åker og tårn", !borte, borte); sjekk("dyr kan ikke dyttes ut i vannet", !dyttet, dyttet); }
// den gule pila har alltid noe å vise, og bytter ikke fram og tilbake
{ const v = new Rike(), h = v.h; let bytter = 0, tom = 0, f = ""; const sted = [[48, 52], [40, 54], [31, 43], [57, 50], [48, 41]]; for (let s = 0; s < 60 * 60; s++) { const [x, z] = sted[Math.floor(s / 720) % 5], l = Math.hypot(x - h.x, z - h.z) || 1; v.steg(DT, l > 1 ? { x: (x - h.x) / l, z: (z - h.z) / l } : {}); if (!v.maal()) tom++; if (v.pil !== f) { bytter++; f = v.pil; } } const w = new Rike({ taarn: Array(28).fill(0), aaker: [...Array(24).keys()], mais: [...Array(20).keys()], lager: [5, 0, 0, 0] }); sjekk("den gule pila viser alltid vei", !tom && !!w.maal(), bytter + " bytter på et minutt, til slutt: " + w.pil); sjekk("pila hopper ikke fram og tilbake", bytter < 25, bytter); }

// 6. tilfeldige trykk i lang tid skal aldri låse bæsjen fast eller gi ugyldige tall
{ let verst = 0; for (let k = 0; k < 6; k++) { const v = new Rike(); let fro = k * 999 + 5; const s = () => (fro = Math.imul(fro, 1664525) + 1013904223 >>> 0) / 4294967296; let inn = {}; for (let i = 0; i < 60 * 60; i++) { if (i % 25 === 0) { const a = s() * 6.28; inn = { x: Math.cos(a), z: Math.sin(a), hopp: s() > .6, handling: s() > .6, plumper: s() > .85 }; } v.steg(DT, inn); if (!isFinite(v.h.x + v.h.y + v.h.z) || (!v.h.bil && v.krasj(v.h, v.h.x, v.h.y, v.h.z))) verst++; } } sjekk('tilfeldige trykk i seks minutter', !verst, verst + ' ugyldige steg'); }
process.exit(feil ? 1 : 0);
