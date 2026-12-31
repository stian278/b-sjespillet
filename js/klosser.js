/* ============================================================
   Reglene i den åpne verdenen: øya, bæsjen, dyra, bygging og dobilen.
   Ingenting her tegner eller lager lyd. Det som skjer, legges i hendelser.
   Ingen kan tape: i vannet flyter bæsjen, og basillene bare dytter.
   Én enhet er én kloss. y er oppover, og en figur med vinkel a ser mot (-sin a, -cos a).
   ============================================================ */
const Klosser = (() => {
  const N = 96, H = 34, VANN = 4;                  // øya er N x N klosser, og vannet står til toppen av lag 4
  const K = { luft: 0, gress: 1, jord: 2, sand: 3, vann: 4, stein: 5, stamme: 6, lov: 7, lovlys: 8, ku: 9, hare: 10, hone: 11, regnbue: 12, aaker: 13, vindu: 14, vegg: 15 };      // vegg er usynlig og står der de store modellene er
  const BYGG = [K.ku, K.hare, K.hone, K.regnbue];  // bæsj fra hvert dyr er sin egen kloss
  const DYR = { ku: { type: 0, n: 5, r: .9, h: 2, fart: 1.3 }, hare: { type: 1, n: 3, r: .45, h: 1.3, fart: 2.6 }, hone: { type: 2, n: 3, r: .4, h: 1.2, fart: 1.6 }, enhjorning: { type: 3, n: 5, r: .9, h: 2.2, fart: 1.7 } };
  const slump = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 873012613); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const glatt = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, bland = (a, b, t) => a + (b - a) * t, mot = (a, b, d) => a < b ? Math.min(b, a + d) : Math.max(b, a - d);
  const vinkel = (a, b) => { let d = (b - a) % 6.28318; if (d > 3.14159) d -= 6.28318; if (d < -3.14159) d += 6.28318; return d; };

  /* ---------- Stedene på øya ---------- */
  const START = { x: 48.5, z: 40.5 }, DO = { x: 57, z: 54 }, BIL = { x: 57, z: 43.5, a: 1.9 };
  const TAARN = { x: 38, z: 57, b: 6, hoy: 9 }, AAKER = { x: 27, z: 45, b: 8, d: 5 };
  const inni = (x, z, r, m = 0) => x >= r.x - m && x < r.x + r.b + m && z >= r.z - m && z < r.z + (r.d || r.b) + m;
  const FRI = [{ ...TAARN, m: 3 }, { ...AAKER, m: 2 }, { x: 55, z: 51, b: 8, d: 8, m: 1 }, { x: 44, z: 36, b: 20, d: 14, m: 0 }];      // her skal det ikke stå trær

  const land = (x, z) => {
    const v = Math.atan2(z - 48, x - 48), r = Math.hypot(x - 48, z - 48) / 45 + .05 * Math.sin(v * 3 + 1) + .04 * Math.sin(v * 5), topp = (a, b, h, s) => h * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (2 * s * s));
    let h = 6.6 + 1.4 * Math.sin(x * .13 + 1) * Math.cos(z * .11) + topp(70, 73, 11, 11) + topp(22, 70, 6, 8) + topp(72, 24, 4, 9);
    h = bland(h, 6, glatt((27 - Math.hypot(x - 46, z - 49)) / 9)); const dam = Math.hypot((x - 25) / 7, (z - 31) / 6), k = glatt((1 - r) / .24);
    h = bland(1, h, k); if (dam < 1.9) h = Math.min(h, bland(1.6, 6.4, glatt((dam - .75) / 1.1))); return { h: Math.max(1, Math.round(h)), strand: k < .75 || dam < 1.7 };
  };

  /* ---------- Tårnet bygges i denne rekkefølgen, seks klosser for hver bæsj ---------- */
  const TAARNKLOSSER = (() => {
    const l = [], b = TAARN.b - 1; for (let y = 0; y < TAARN.hoy; y++) { const ring = []; for (let i = 0; i < b; i++) ring.push([i, 0]); for (let i = 0; i < b; i++) ring.push([b, i]); for (let i = b; i > 0; i--) ring.push([i, b]); for (let i = b; i > 0; i--) ring.push([0, i]);
      for (const [i, k] of ring) { if (y < 3 && k === 0 && (i === 2 || i === 3)) continue; if (y === TAARN.hoy - 1 && (i + k) % 2) continue; const hjorne = i && i < b ? i : k; l.push({ x: TAARN.x + i, y: 7 + y, z: TAARN.z + k, vindu: y % 2 === 1 && y < 8 && (hjorne === 1 || hjorne === 4) }); } }
    return l;
  })(), PER = 6, TAARNTRINN = Math.ceil(TAARNKLOSSER.length / PER);

  class Rike {
    constructor(lagret) {
      this.b = new Uint8Array(N * N * H); this.t = 0; this.hendelser = []; this.endret = new Set(); this.diff = {}; this.lagre = false; this.slumpfro = 7; this.lagLand();
      const s = lagret || {}; this.lager = Array.isArray(s.lager) && s.lager.length === 4 ? s.lager.map(n => Math.max(0, n | 0)) : [12, 0, 0, 0]; this.valgt = BYGG[s.valgt] ? s.valgt : 0; this.taarn = []; this.planter = []; this.bygger = [];
      for (let z = 0; z < 3; z++) for (let x = 0; x < AAKER.b; x++) this.planter.push({ x: AAKER.x + x + .5, y: 7, z: AAKER.z + z * 2 + .5, gjodslet: false, g: 0, plukket: 0 });
      this.mais = this.lagMais().map((m, i) => ({ ...m, tatt: (s.mais || []).includes(i) })); this.krone = this.mais.every(m => m.tatt);
      for (const [k, v] of Object.entries(s.diff || {})) { const i = +k; if (i >= 0 && i < this.b.length && (v === 0 || BYGG.includes(v))) { this.b[i] = v; this.diff[i] = v; } }
      for (const t of (s.taarn || []).slice(0, TAARNTRINN)) if (BYGG[t]) { this.taarn.push(t); for (const c of this.trinn(this.taarn.length - 1)) this.b[this.i(c.x, c.y, c.z)] = c.vindu ? K.vindu : BYGG[t]; }
      for (const i of s.aaker || []) if (this.planter[i]) { this.planter[i].gjodslet = true; this.planter[i].g = 1; }
      this.h = { x: START.x, y: this.topp(START.x, START.z), z: START.z, vx: 0, vy: 0, vz: 0, a: Math.PI, r: .42, hoy: 1.9, paa: true, ekstra: 1, loft: 0, gaa: 0, au: 0, promp: 0, bil: false, vann: false, coyote: 0, stille: 0 };
      this.bil = { x: BIL.x, y: 7, z: BIL.z, a: BIL.a, r: 1.05, hoy: 2.2, vy: 0, fart: 0, loft: 0, hjul: 0 }; this.hauger = []; this.dyr = []; this.basiller = []; this.forrige = {};
      const dyr = (slag, x, z, rom) => { [x, z] = this.plass(x, z, DYR[slag].r); this.dyr.push({ slag, ...DYR[slag], hoy: DYR[slag].h, x, z, y: this.bakke(x, z), a: slump(x | 0, 3, z | 0) * 6, hjem: { x, z, rom }, vent: 1 + slump(x | 0, 8, z | 0) * 4, mage: 5 + slump(x | 0, 5, z | 0) * 12, vy: 0, loft: 0, gaa: 0, glad: 0, mal: null }); };
      dyr("ku", 38.5, 42.5, 8); dyr("ku", 33.5, 38.5, 8); dyr("ku", 62.5, 62.5, 8); dyr("hare", 45.5, 45.5, 9); dyr("hare", 51.5, 34.5, 9); dyr("hare", 41.5, 51.5, 8); dyr("hare", 24.5, 60.5, 9); dyr("hone", 54.5, 47.5, 7); dyr("hone", 60.5, 50.5, 7); dyr("hone", 52.5, 58.5, 7); dyr("enhjorning", 70.5, 72.5, 6);
      for (const [x, z, t] of [[33.5, 29.5, 1], [28.5, 40.5, 2], [36.5, 25.5, 3], [68.5, 36.5, 1], [72.5, 45.5, 2], [46.5, 71.5, 3], [54.5, 74.5, 1]]) { const [a, b] = this.plass(x, z, .5); this.basiller.push({ t, x: a, z: b, y: this.bakke(a, b), r: .5, hoy: 1.4, a: 0, hjem: { x: a, z: b, rom: 4 }, vent: 0, vy: 0, loft: 0, gaa: 0, mal: null, borte: 0 }); }
      for (const [slag, x, z] of [["ku", 44.5, 41.5], ["ku", 42.5, 39.5], ["hare", 46.5, 37.5]]) this.haug(slag, x, z);
    }
    si(hva, x = this.h.x, y = this.h.y + 1, z = this.h.z, mer) { this.hendelser.push({ hva, x, y, z, mer }); }
    tilfeldig() { this.slumpfro = Math.imul(this.slumpfro, 1664525) + 1013904223 >>> 0; return this.slumpfro / 4294967296; }

    /* ---------- Øya ---------- */
    i(x, y, z) { return x + N * (z + N * y); }
    kloss(x, y, z) { return x < 0 || z < 0 || x >= N || z >= N || y >= H ? 0 : y < 0 ? K.jord : this.b[x + N * (z + N * y)]; }
    fast(x, y, z) { if (x < 1 || z < 1 || x >= N - 1 || z >= N - 1) return true; const k = this.kloss(x, y, z); return k !== K.luft && k !== K.vann; }
    /* Høyden på det man kan stå på i en rute, sett ovenfra eller fra en gitt høyde */
    topp(x, z, fra = H - 1) { x = Math.floor(x); z = Math.floor(z); let y = Math.min(H - 1, Math.floor(fra)); while (y > 0 && !this.fast(x, y, z)) y--; return y + 1; }
    /* Bakken under trærne, og nærmeste sted på den der en figur får plass */
    bakke(x, z) { return land(Math.floor(x), Math.floor(z)).h + 1; }
    plass(x, z, r) { for (let n = 0; n < 60; n++) { const v = n * 2.4, a = x + Math.cos(v) * n * .12, b = z + Math.sin(v) * n * .12, y = this.bakke(a, b); if (y > VANN + 1 && !this.krasj({ r, hoy: 2.2 }, a, y, b)) return [a, b]; } return [x, z]; }
    lagLand() {
      const b = this.b, sett = (x, y, z, k) => { if (x >= 0 && z >= 0 && x < N && z < N && y >= 0 && y < H) b[this.i(x, y, z)] = k; };
      for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) { const { h, strand } = land(x, z); for (let y = 0; y <= h; y++) sett(x, y, z, y === h && !(strand && h <= 5) ? K.gress : h <= 5 && strand ? K.sand : K.jord); for (let y = h + 1; y <= VANN; y++) sett(x, y, z, K.vann); }
      for (let x = 0; x < AAKER.b; x++) for (let z = 0; z < AAKER.d; z++) sett(AAKER.x + x, 6, AAKER.z + z, K.aaker);
      // trær, ett i noen av rutene i et grovt rutenett
      for (let i = 1; i < 16; i++) for (let j = 1; j < 16; j++) {
        if (slump(i, 1, j) > .62) continue; const x = i * 6 + Math.floor(slump(i, 2, j) * 4), z = j * 6 + Math.floor(slump(i, 3, j) * 4), { h } = land(x, z); if (h < 6 || FRI.some(f => inni(x, z, f, f.m + 2)) || Math.hypot(x - 70, z - 72) < 5 || Math.hypot(x - 46, z - 49) < 17 + slump(i, 6, j) * 9) continue;
        const s = 4 + Math.floor(slump(i, 4, j) * 2), lov = slump(i, 5, j) > .65 ? K.lovlys : K.lov; for (let y = 1; y <= s; y++) sett(x, h + y, z, K.stamme);
        for (let y = -1; y < 3; y++) for (let a = -2; a < 3; a++) for (let c = -2; c < 3; c++) { const r = y > 0 ? 1 : 2; if (Math.abs(a) > r || Math.abs(c) > r || (Math.abs(a) === r && Math.abs(c) === r && slump(x + a, y + 9, z + c) > .4) || (!a && !c && y < 0)) continue; if (!this.kloss(x + a, h + s + 1 + y, z + c)) sett(x + a, h + s + 1 + y, z + c, lov); }
      }
      // utedoen er en modell, men veggene må man ikke kunne gå gjennom
      for (let x = 0; x < 5; x++) for (let z = 0; z < 4; z++) for (let y = 7; y < 13; y++) if (z === 3 || x === 0 || x === 4 || y > 11) sett(DO.x - 2 + x, y, DO.z + z, K.vegg);
    }
    lagMais() {
      const l = [], sett = (x, z, o = 0) => { const [a, b] = this.plass(x + .5, z + .5, 1.2); l.push({ x: a, y: this.bakke(a, b) + .25 + o, z: b }); };
      for (const [x, z] of [[48, 44], [48, 47], [48, 50], [57, 51], [31, 43], [40, 54], [64, 62], [67, 67], [70, 71], [75, 78], [22, 70], [27, 74], [16, 58], [14, 44], [18, 24], [34, 22], [50, 18], [72, 24], [82, 46], [50, 80]]) sett(x, z);
      return l;
    }

    /* ---------- Bevegelse: esker mot klosser ---------- */
    krasj(e, x, y, z) {
      const r = e.r, y1 = Math.floor(y + e.hoy - .001); for (let j = Math.floor(y + .001); j <= y1; j++) for (let k = Math.floor(z - r); k <= Math.floor(z + r); k++) for (let i = Math.floor(x - r); i <= Math.floor(x + r); i++) if (this.fast(i, j, k)) return true; return false;
    }
    /* Flytter bortover. Er det en kloss i veien, går figuren opp på den av seg selv */
    flytt(e, dx, dz, steg = true) {
      let fri = true; for (const [a, b] of [[dx, 0], [0, dz]]) {
        if (!a && !b) continue; const x = e.x + a, z = e.z + b; if (!this.krasj(e, x, e.y, z)) { e.x = x; e.z = z; continue; }
        const y = Math.floor(e.y + .001) + 1; if (steg && !this.krasj(e, e.x, y, e.z) && !this.krasj(e, x, y, z)) { e.loft -= y - e.y; e.x = x; e.z = z; e.y = y; if (e.vy < 0) e.vy = 0; } else fri = false;
      } return fri;
    }
    fall(e, dt, g = 26) {
      if (this.krasj(e, e.x, e.y, e.z)) { e.y = Math.floor(e.y + .001) + 1; e.loft -= 1; e.vy = 0; return true; }      // er det bygget der noen står, løftes de opp på klossen
      e.vy = Math.max(-24, e.vy - g * dt); const y = e.y + e.vy * dt; e.loft *= Math.exp(-dt * 14);
      if (!this.krasj(e, e.x, y, e.z)) { e.y = y; return false; } if (e.vy > 0) { e.vy = 0; return false; } e.y = Math.floor(e.y + .001); e.vy = 0; return true;
    }

    /* ---------- Ett steg. inn er { x, z } i verden, hopp, handling og plumper ---------- */
    steg(dt, inn) {
      this.t += dt; const h = this.h, ny = k => inn[k] && !this.forrige[k], hopp = ny("hopp"), handling = ny("handling"), plumper = ny("plumper"); this.forrige = { hopp: inn.hopp, handling: inn.handling, plumper: inn.plumper };
      h.au = Math.max(0, h.au - dt); h.promp = Math.max(0, h.promp - dt); const ix = h.au > .6 ? 0 : inn.x || 0, iz = h.au > .6 ? 0 : inn.z || 0;
      if (h.bil) this.kjor(dt, ix, iz, hopp); else this.lop(dt, ix, iz, inn.hopp, hopp); if (!h.bil) this.fall(this.bil, dt);
      if (handling) this.gjor(); if (plumper) this.plump(); for (const d of this.dyr) this.lev(d, dt); this.basillsteg(dt); this.plukk(dt);
      // klossene i tårnet spretter på plass én etter én
      if (this.bygger.length && this.t >= this.bygger[0].naar) { const c = this.bygger.shift(); this.sett(c.x, c.y, c.z, c.k, false); this.si("kloss", c.x + .5, c.y + .5, c.z + .5, c.nr); if (!this.bygger.length && this.taarn.length === TAARNTRINN) this.si("taarnferdig", TAARN.x + 3, 17, TAARN.z + 3); }
    }

    lop(dt, ix, iz, holder, trykk) {
      const h = this.h, vil = Math.min(1, Math.hypot(ix, iz)), dyp = this.kloss(Math.floor(h.x), Math.floor(h.y + .8), Math.floor(h.z)) === K.vann, fart = dyp ? 4 : 6.4;
      if (dyp && !h.vann) this.si("plask"); h.vann = dyp; const a = (h.paa || dyp ? 42 : 26) * dt * (h.au > .6 ? .2 : 1); h.vx = mot(h.vx, ix * fart, a); h.vz = mot(h.vz, iz * fart, a);
      if (vil > .1) { h.a += vinkel(h.a, Math.atan2(-ix, -iz)) * (1 - Math.exp(-dt * 13)); h.stille = 0; } else h.stille += dt;
      h.coyote = h.paa ? .14 : Math.max(0, h.coyote - dt);
      if (trykk && (h.coyote > 0 || dyp)) { h.vy = dyp ? 10.5 : 11.4; h.coyote = 0; h.paa = false; this.si("hopp"); } else if (trykk && h.ekstra > 0) { h.vy = 10.4; h.ekstra--; h.promp = .3; this.si("promp", h.x, h.y + .3, h.z); }
      const for_x = h.x, for_z = h.z; this.flytt(h, h.vx * dt, h.vz * dt, h.paa || dyp || h.vy < 3); h.gaa += Math.hypot(h.x - for_x, h.z - for_z); const vy = h.vy;
      if (dyp) { h.vy += ((VANN + .95 - 1.05 - h.y) * 22 - h.vy * 5 + 26) * dt; h.ekstra = 1; }      // flyter med hodet over vannet
      const sto = h.paa; h.paa = this.fall(h, dt, holder && h.vy < 0 ? 17 : 26); if (h.paa) { h.ekstra = 1; if (!sto && vy < -7) this.si("land", h.x, h.y, h.z); }
      // den store modellen av bilen er myk å gå mot
      const b = this.bil, dx = h.x - b.x, dz = h.z - b.z, d = Math.hypot(dx, dz); if (d < 1.7 && Math.abs(h.y - b.y) < 2 && d > .01) this.flytt(h, dx / d * (1.7 - d), dz / d * (1.7 - d), false);
      // den grønne skya inne i det ferdige tårnet
      if (this.taarnferdig() && Math.hypot(h.x - TAARN.x - 3, h.z - TAARN.z - 3) < 1.3 && h.y < 7.9 && h.vy <= 0) { h.vy = 23.5; h.paa = false; h.ekstra = 1; h.promp = .5; this.si("sprett", h.x, 7.5, h.z); }
    }

    kjor(dt, ix, iz, tut) {
      const b = this.bil, h = this.h, vil = Math.min(1, Math.hypot(ix, iz)); if (tut) this.si("tut", b.x, b.y + 2, b.z);
      if (vil > .1) { const d = vinkel(b.a, Math.atan2(-ix, -iz)); b.a += Math.max(-2.7 * dt, Math.min(2.7 * dt, d)); b.fart = mot(b.fart, 11.5 * vil * Math.max(.25, Math.cos(d)), 14 * dt); } else b.fart = mot(b.fart, 0, 18 * dt);
      const dx = -Math.sin(b.a) * b.fart * dt, dz = -Math.cos(b.a) * b.fart * dt, foran = [b.x - Math.sin(b.a) * 1.8, b.z - Math.cos(b.a) * 1.8];
      if (this.topp(...foran, b.y + 2) <= VANN || !this.flytt(b, dx, dz)) { if (b.fart > 6) this.si("dunk", ...[foran[0], b.y + 1, foran[1]]); b.fart = Math.min(b.fart, 1.5); } b.hjul += b.fart * dt; this.fall(b, dt);
      h.x = b.x; h.y = b.y + .75; h.z = b.z; h.a = b.a; h.vx = h.vz = h.vy = 0; h.paa = true; h.loft = b.loft; h.stille = 0;
    }
    /* Setter bæsjen ned ved siden av bilen, der det er plass */
    utavbil() {
      const h = this.h, b = this.bil; h.bil = false; b.fart = 0; for (const r of [2, 2.6, 3.4]) for (const v of [1.57, -1.57, 3.14, 0, .8, -.8]) { const x = b.x - Math.sin(b.a + v) * r, z = b.z - Math.cos(b.a + v) * r, y = this.topp(x, z, b.y + 3); if (Math.abs(y - b.y) < 2.5 && !this.krasj(h, x, y, z)) { h.x = x; h.y = y; h.z = z; return; } } h.y = this.topp(b.x, b.z) + 0;
    }

    /* ---------- Handlingsknappen gjør det som passer der bæsjen står ---------- */
    kan() {
      const h = this.h, b = this.bil; if (h.bil) return "ut"; if (Math.hypot(h.x - b.x, h.z - b.z) < 2.9 && Math.abs(h.y - b.y) < 2) return "kjor";
      if (this.taarn.length < TAARNTRINN && inni(h.x, h.z, TAARN, 3)) return "taarn"; if (inni(h.x, h.z, AAKER, 2.5) && this.planter.some(p => !p.gjodslet)) return "aaker"; return "bygg";
    }
    velg() { for (let i = 1; i <= 4; i++) { const n = (this.valgt + i) % 4; if (this.lager[n] > 0) { this.valgt = n; this.lagre = true; return true; } } return false; }
    /* Tar én bæsj fra lageret, helst av den som er valgt. Gir -1 når det er tomt */
    bruk() { if (!this.lager[this.valgt] && !this.velg()) { this.si("tom"); return -1; } this.lager[this.valgt]--; this.lagre = true; return this.valgt; }
    taarnferdig() { return this.taarn.length === TAARNTRINN && !this.bygger.length; }
    trinn(n) { return TAARNKLOSSER.slice(n * PER, n * PER + PER); }
    gjor() {
      const h = this.h, hva = this.kan(); if (hva === "ut") { this.utavbil(); return this.si("ut"); } if (hva === "kjor") { h.bil = true; return this.si("kjor"); }
      if (hva === "taarn") { const t = this.bruk(); if (t < 0) return; let naar = Math.max(this.t, this.bygger.length ? this.bygger[this.bygger.length - 1].naar + .07 : 0); this.trinn(this.taarn.length).forEach((c, i) => { this.bygger.push({ ...c, k: c.vindu ? K.vindu : BYGG[t], naar, nr: i }); naar += .07; }); this.taarn.push(t); if (this.krasjTaarn()) h.z = TAARN.z - 1.2; return; }
      if (hva === "aaker") { const t = this.bruk(); if (t < 0) return; this.planter.filter(p => !p.gjodslet).sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z)).slice(0, 3).forEach(p => { p.gjodslet = true; this.si("gjodsle", p.x, 7.3, p.z); }); if (this.planter.every(p => p.gjodslet)) this.si("aakerferdig", AAKER.x + 4, 8, AAKER.z + 2.5); return; }
      const m = this.byggested(); if (!m) return this.si("dunk"); const t = this.bruk(); if (t < 0) return; this.settned(m, t);
    }
    krasjTaarn() { return inni(this.h.x, this.h.z, TAARN, .5) && this.taarn.length < 12; }
    settned(m, t) { this.sett(m.x, m.y, m.z, BYGG[t]); this.si("kloss", m.x + .5, m.y + .5, m.z + .5, m.y); }
    sett(x, y, z, k, husk = true) { const i = this.i(x, y, z); this.b[i] = k; if (husk) this.diff[i] = k; this.lagre = true; this.endret.add(x >> 4 | z >> 4 << 4); if (x % 16 === 0) this.endret.add(x - 1 >> 4 | z >> 4 << 4); if (x % 16 === 15) this.endret.add(x + 1 >> 4 | z >> 4 << 4); if (z % 16 === 0) this.endret.add(x >> 4 | z - 1 >> 4 << 4); if (z % 16 === 15) this.endret.add(x >> 4 | z + 1 >> 4 << 4); }
    /* Er ruta ledig å bygge i? Ikke der noen står, og ikke der tårnet, åkeren eller doen er */
    ledig(x, y, z) {
      if (x < 2 || z < 2 || x >= N - 2 || z >= N - 2 || y < 1 || y >= H - 2) return false; const k = this.kloss(x, y, z); if (k !== K.luft && k !== K.vann) return false; if (inni(x, z, TAARN, 1) || inni(x, z, AAKER) || (Math.abs(x - DO.x) < 3 && z > DO.z - 3 && z < DO.z + 4)) return false;
      return ![this.h, this.bil, ...this.dyr].some(e => !(e === this.h && this.h.bil) && x + 1 > e.x - e.r && x < e.x + e.r && z + 1 > e.z - e.r && z < e.z + e.r && y + 1 > e.y + .01 && y < e.y + e.hoy);
    }
    /* Klossen settes rett foran bæsjen. Står det noe der fra før, havner den oppå */
    foran() { const h = this.h, fx = -Math.sin(h.a), fz = -Math.cos(h.a); for (const d of [1.3, 1.7, 2.1]) { const x = Math.floor(h.x + fx * d), z = Math.floor(h.z + fz * d); if (x + 1 <= h.x - h.r || x >= h.x + h.r || z + 1 <= h.z - h.r || z >= h.z + h.r) return { x, z }; } return null; }
    byggested() {
      const f = this.foran(); if (!f || this.h.bil) return null; const { x, z } = f; let y = Math.floor(this.h.y + .3); while (y > 1 && this.kloss(x, y - 1, z) === K.luft) y--; if (this.kloss(x, y - 1, z) === K.vann) y--; while (this.fast(x, y, z) && y < this.h.y + 7) y++; return this.ledig(x, y, z) ? { x, y, z } : null;
    }
    /* Plumperen suger opp den øverste klossen foran bæsjen, men bare klosser noen har bygd, og trær */
    kanplumpe(x, y, z) { const k = this.kloss(x, y, z); return (BYGG.includes(k) || [K.stamme, K.lov, K.lovlys].includes(k)) && !inni(x, z, TAARN); }
    sug(x, y, z) { const k = this.kloss(x, y, z), n = BYGG.indexOf(k); this.sett(x, y, z, y <= VANN && land(x, z).h < y ? K.vann : K.luft); if (n >= 0) this.lager[n]++; this.si("sug", x + .5, y + .5, z + .5, k); }
    plump() { const f = this.foran(); if (this.h.bil || !f) return; for (let y = Math.floor(this.h.y) + 7; y >= Math.floor(this.h.y) - 2; y--) if (this.kanplumpe(f.x, y, f.z)) return this.sug(f.x, y, f.z); this.si("plump"); }

    /* ---------- Trykk rett på noe i verden. o er øyet, d er retningen ---------- */
    trykk(o, d, bareDyr = false) {
      const naer = (e, r, opp) => { const x = e.x - o[0], y = e.y + opp - o[1], z = e.z - o[2], u = x * d[0] + y * d[1] + z * d[2]; return u > 0 && Math.hypot(x - d[0] * u, y - d[1] * u, z - d[2] * u) < r ? u : 1e9; };
      let best = 1e9, hvem = null; for (const e of this.dyr) { const u = naer(e, e.r + .5, e.hoy * .5); if (u < best) { best = u; hvem = e; } } const ub = naer(this.bil, 1.7, 1), treff = this.straale(o, d, 34);
      if (hvem && best < (treff ? treff.u + 1 : 40)) { this.kos(hvem); return true; } if (bareDyr) return false; if (ub < (treff ? treff.u + 1 : 40)) { if (this.kan() === "kjor" || this.h.bil) this.gjor(); else this.si("tut", this.bil.x, this.bil.y + 2, this.bil.z); return; }
      if (this.h.bil || !treff || Math.hypot(treff.x + .5 - this.h.x, treff.y + .5 - this.h.y, treff.z + .5 - this.h.z) > 10) return; const m = { x: treff.x + treff.n[0], y: treff.y + treff.n[1], z: treff.z + treff.n[2] };
      if (this.ledig(m.x, m.y, m.z)) { const t = this.bruk(); if (t >= 0) this.settned(m, t); }
    }
    straale(o, d, langt) {
      let [x, y, z] = o.map(Math.floor), u = 0, n = [0, 0, 0]; const s = d.map(v => v > 0 ? 1 : -1), dd = d.map(v => Math.abs(1 / (v || 1e-9))), m = o.map((v, i) => (d[i] > 0 ? Math.floor(v) + 1 - v : v - Math.floor(v)) * dd[i]);
      while (u < langt) { const k = this.kloss(x, y, z); if (k !== K.luft && !(k === K.vann && y < VANN)) return { x, y, z, n, u, k }; const a = m[0] < m[1] ? (m[0] < m[2] ? 0 : 2) : (m[1] < m[2] ? 1 : 2); u = m[a]; m[a] += dd[a]; n = [0, 0, 0]; n[a] = -s[a]; if (a === 0) x += s[0]; else if (a === 1) y += s[1]; else z += s[2]; } return null;
    }

    /* ---------- Dyr og bæsj ---------- */
    haug(slag, x, z, y = this.topp(x, z)) { if (this.hauger.length > 28) this.hauger.shift(); this.hauger.push({ slag, x, y, z, t: this.t, type: DYR[slag].type, n: DYR[slag].n }); }
    /* Dyra holder seg unna vannet, åkeren og tårnet, og kan ikke dyttes dit heller. Haren får løpe i åkeren */
    stengt(d, x, z) { return this.topp(x, z, d.y + 2) <= VANN + 1 || (d.slag !== "hare" && inni(x, z, AAKER, .3)) || inni(x, z, TAARN, .8); }
    skubb(d, dx, dz) { if (this.stengt(d, d.x, d.z) || !this.stengt(d, d.x + dx, d.z + dz)) this.flytt(d, dx, dz); }
    kos(d) { if (d.glad > .2) return; d.glad = 1; d.vent = Math.max(d.vent, 1.6); d.mal = null; this.si("lyd", d.x, d.y + d.hoy, d.z, d.slag); if (this.hauger.filter(q => Math.hypot(q.x - d.x, q.z - d.z) < 7).length < 5) d.mage = .35; }
    lev(d, dt) {
      d.glad = Math.max(0, d.glad - dt); d.mage -= dt; const h = this.h, til = Math.hypot(h.x - d.x, h.z - d.z);
      if (d.mage <= 0) { d.mage = 16 + this.tilfeldig() * 16; if (this.hauger.filter(q => Math.hypot(q.x - d.x, q.z - d.z) < 9).length < 4) { const x = d.x + Math.sin(d.a) * (d.r + .5), z = d.z + Math.cos(d.a) * (d.r + .5), y = this.topp(x, z, d.y + 2); if (y > VANN) { this.haug(d.slag, x, z, y); this.si("baesjet", x, y + .5, z, d.slag); } } }
      // har et dyr likevel havnet et sted det ikke skal være, går det rett hjem. Kommer det seg ikke løs, settes det hjem
      const ute = this.stengt(d, d.x, d.z); d.ute = ute ? (d.ute || 0) + dt : 0; if (ute) { d.mal = { x: d.hjem.x, z: d.hjem.z }; if (d.ute > 8) { [d.x, d.z] = this.plass(d.hjem.x, d.hjem.z, d.r); d.y = this.bakke(d.x, d.z); d.vy = d.loft = d.ute = 0; d.mal = null; } }
      if (d.mal) { const dx = d.mal.x - d.x, dz = d.mal.z - d.z, l = Math.hypot(dx, dz); d.a += vinkel(d.a, Math.atan2(-dx, -dz)) * (1 - Math.exp(-dt * 5)); const s = d.fart * dt, nx = -Math.sin(d.a) * s, nz = -Math.cos(d.a) * s; d.gaa += s; if (l < .4 || (!ute && this.stengt(d, d.x + nx * 22, d.z + nz * 22)) || !this.flytt(d, nx, nz)) { d.mal = null; d.vent = 1 + this.tilfeldig() * 4; } }
      else { d.vent -= dt; if (til < 4 && !h.bil) d.a += vinkel(d.a, Math.atan2(-(h.x - d.x), -(h.z - d.z))) * (1 - Math.exp(-dt * 4)); if (d.vent <= 0 && d.hjem) { const v = this.tilfeldig() * 6.28, r = this.tilfeldig() * d.hjem.rom; d.mal = { x: d.hjem.x + Math.cos(v) * r, z: d.hjem.z + Math.sin(v) * r }; } }
      if (!h.bil && til < d.r + .5 && til > .01 && Math.abs(h.y - d.y) < 1.6) { if (Math.hypot(h.vx, h.vz) > 1) { const s = 3.2 * dt / til; this.skubb(d, (d.x - h.x) * s, (d.z - h.z) * s); d.mal = null; d.vent = Math.max(d.vent, .4); } this.flytt(h, (h.x - d.x) / til * (d.r + .5 - til), (h.z - d.z) / til * (d.r + .5 - til), false); } else if (h.bil && til < d.r + 1.4 && til > .01) this.skubb(d, (d.x - h.x) / til * .2, (d.z - h.z) / til * .2);
      this.fall(d, dt);
    }
    basillsteg(dt) {
      const h = this.h; for (const b of this.basiller) {
        if (b.borte) { if (this.t - b.borte > 45 && Math.hypot(h.x - b.hjem.x, h.z - b.hjem.z) > 12) { b.borte = 0; b.x = b.hjem.x; b.z = b.hjem.z; b.y = this.bakke(b.x, b.z); } continue; }
        b.vent -= dt; if (b.vent <= 0) { b.vent = 2 + this.tilfeldig() * 2; const v = this.tilfeldig() * 6.28, r = this.tilfeldig() * b.hjem.rom; b.mal = { x: b.hjem.x + Math.cos(v) * r, z: b.hjem.z + Math.sin(v) * r }; }
        if (b.mal) { const dx = b.mal.x - b.x, dz = b.mal.z - b.z, l = Math.hypot(dx, dz); if (l < .2) b.mal = null; else { b.a += vinkel(b.a, Math.atan2(-dx, -dz)) * (1 - Math.exp(-dt * 6)); const s = Math.min(l, 1.5 * dt), nx = dx / l * s, nz = dz / l * s; b.gaa += s; if (this.topp(b.x + nx * 20, b.z + nz * 20, b.y + 2) <= VANN || !this.flytt(b, nx, nz)) b.mal = null; } }
        this.fall(b, dt); const dx = h.x - b.x, dz = h.z - b.z, d = Math.hypot(dx, dz); if (d > (h.bil ? 1.9 : 1.05) || Math.abs(h.y - b.y) > 1.7) continue;
        if (h.bil || (h.vy < -1 && h.y > b.y + .5)) { b.borte = this.t; if (!h.bil) { h.vy = 11; h.ekstra = 1; h.paa = false; } this.si("klem", b.x, b.y + .7, b.z, b.t); }
        else if (!h.au) { h.au = 1; h.vx = dx / (d || 1) * 8; h.vz = dz / (d || 1) * 8; h.vy = 6; h.paa = false; this.si("au"); }
      }
    }
    plukk(dt) {
      const h = this.h, r = h.bil ? 1.9 : 1.15; this.hauger = this.hauger.filter(q => { if (this.t - q.t < .5 || Math.hypot(q.x - h.x, q.z - h.z) > r || Math.abs(q.y - h.y) > 1.8) return true; this.lager[q.type] += q.n; if (!this.lager[this.valgt] || this.lager[this.valgt] === q.n && this.valgt === q.type) this.valgt = q.type; this.lagre = true; this.si("samlet", q.x, q.y + .5, q.z, q.slag); return false; });
      for (const m of this.mais) if (!m.tatt && Math.hypot(m.x - h.x, m.z - h.z) < r + .2 && Math.abs(m.y + .5 - h.y - 1) < 2) { m.tatt = true; this.lagre = true; this.si("mais", m.x, m.y + .5, m.z); if (this.mais.every(m => m.tatt)) { this.krone = true; this.si("krone"); } }
      for (const p of this.planter) { if (p.gjodslet && p.g < 1) { const f = p.g; p.g = Math.min(1, p.g + dt * (p.plukket ? .06 : .5)); if (p.g === 1 && f < 1) this.si("moden", p.x, p.y + .5, p.z); } if (p.g === 1 && !h.bil && Math.hypot(p.x - h.x, p.z - h.z) < .75 && Math.abs(h.y - p.y) < 1.2) { p.g = .25; p.plukket++; this.si("nam", p.x, p.y + .6, p.z); } }
    }
    /* Det gule merket viser vei til det nærmeste som er lurt å gjøre. Det bytter ikke før noe annet er mye nærmere, så pila ikke hopper fram og tilbake */
    maal() {
      const h = this.h, l = [], til = q => Math.hypot(q.x - h.x, q.z - h.z), naermest = (alle, n, opp) => { let best = null, d = 1e9; for (const e of alle) { const u = til(e); if (u < d) { d = u; best = e; } } if (best) l.push({ n: n + this.nummer(best), x: best.x, y: best.y + opp(best), z: best.z, d }); };
      naermest(this.mais.filter(m => !m.tatt), "mais", () => .9);
      if (!this.lager.some(n => n > 0)) { if (this.hauger.length) naermest(this.hauger, "haug", () => .6); else naermest(this.dyr, "dyr", q => q.hoy); }
      else { if (this.taarn.length < TAARNTRINN) l.push({ n: "taarn", x: TAARN.x + 3, y: 7.5 + Math.floor(this.taarn.length * PER / 20), z: TAARN.z + 3 }); if (this.planter.some(p => !p.gjodslet)) l.push({ n: "aaker", x: AAKER.x + 4, y: 7.6, z: AAKER.z + 2.5 }); for (const q of l) if (q.d === undefined) q.d = til(q); }
      if (!l.length) naermest(this.planter.filter(p => p.g === 1), "baer", () => .8);      // er alt gjort, viser den vei til modne jordbær
      const best = l.reduce((b, q) => !b || q.d < b.d ? q : b, null), forrige = l.find(q => q.n === this.pil), valgt = forrige && best.d > forrige.d * .6 ? forrige : best; this.pil = valgt?.n; return valgt;
    }
    nummer(e) { if (!e.nr) e.nr = this.tall = (this.tall || 0) + 1; return e.nr; }
    tilLagring() { return { diff: this.diff, lager: this.lager, valgt: this.valgt, mais: this.mais.flatMap((m, i) => m.tatt ? [i] : []), taarn: this.taarn, aaker: this.planter.flatMap((p, i) => p.gjodslet ? [i] : []) }; }
  }
  return { Rike, K, N, H, VANN, BYGG, DYR, START, DO, TAARN, AAKER, TAARNTRINN, TAARNKLOSSER, PER, slump, vinkel, inni };
})();
if (typeof module !== "undefined") module.exports = Klosser;
