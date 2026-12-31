/* ============================================================
   Reglene for bæsjebilen: kjøre, tute, suge bæsj ut av doer og gjødsle jordbær.
   Ingenting her tegner eller lager lyd. Det som skjer, legges i hendelser.
   Ingen kan tape. En runde er tre steder med fulle doer, og så åkeren.
   ============================================================ */

const BILFART = 430, FRONT = 172, SLANGE = 330, SUGETID = 1.7, HUS = 545, VEI = 668;      // SLANGE er hvor langt slangen når, HUS er bakken husene står på, og VEI er der hjulene er
const DOER = ["utedo_rod", "utedo_blaa", "utedo_gul"], HUSENE = ["hus_rosa", "hus_blaa", "hus_gul"], DYRA = ["hare", "bjorn", "rev", "elg", "sau", "gris"];
const STEDER = { skog: { hytte: "hytte_skog", veien: ["elg", "hone"] }, fjell: { hytte: "hytte_fjell", veien: ["elg"] }, by: { veien: ["gris", "hone"] }, gaard: { veien: ["hone", "gris"] } };
const klem = (a, b, x) => Math.max(a, Math.min(b, x)), nar = (a, b, d) => a < b ? Math.min(b, a + d) : Math.max(b, a - d);

class Tur {
  constructor(tilfeldig = Math.random) {
    this.rn = tilfeldig; this.t = 0; this.hendelser = []; this.runde = 0; this.nr = -1; this.sekk = [];
    this.bil = { x: 330, v: 0, hjul: 0, last: 0, tipp: 0, rist: 0 }; this.steder = []; this.hindre = []; this.klatter = []; this.reddet = []; this.fase = "kjor"; this.faseT = 0; this.trykt = false; this.modus = "tut"; this.maal = null; this.suger = false; this.tuter = 0;
    this.neste();
  }
  si(hva, x = this.bil.x, y = 480) { this.hendelser.push({ hva, x, y }); }
  get her() { return this.steder[this.steder.length - 1]; }
  bytt(fase) { this.fase = fase; this.faseT = 0; }
  stokk(l) { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(this.rn() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }
  dyr() { if (!this.sekk.length) this.sekk = this.stokk(DYRA); return this.sekk.pop(); }      // alle får være med før noen kommer igjen

  neste() {
    if (++this.nr > 3) { this.nr = 0; this.runde++; this.reddet = []; }
    const fra = Math.max(this.bil.x, this.her ? this.her.x1 : 0), type = ["skog", "fjell", "by", "gaard"][this.nr], x0 = fra + (this.nr === 3 ? 1500 : 1750), s = { type, x0, doer: [], pynt: [], rader: [], laas: [] };
    if (type === "gaard") { for (let i = 0; i < 6; i++) s.rader.push({ x: x0 + 90 + i * 135, vokst: 0, moden: 0 }); s.x1 = x0 + 860; }
    else {
      const n = Math.min(3, (this.nr ? 2 : 1) + Math.min(this.runde, 1)); let x = x0;
      if (type === "by") for (const hus of this.stokk(HUSENE).slice(0, n)) { this.dor(s, hus, x + 90); x += 470; }
      else { const farger = this.stokk(DOER); s.pynt.push({ n: STEDER[type].hytte, x: x + 190 }); x += 520; for (let i = 0; i < n; i++) { this.dor(s, farger[i], x); x += 340; } }
      s.x1 = x - 60;
    }
    this.fra = fra; this.steder.push(s); if (this.steder.length > 3) this.steder.shift(); this.bytt("kjor");
    // dyr i veien, og småbæsjer langs veien
    const dyr = this.stokk(STEDER[type].veien), deler = this.nr === 0 && !this.runde ? [.55] : [.36, .72]; deler.forEach((d, i) => this.hindre.push({ n: dyr[i % dyr.length], x: fra + 420 + (x0 - fra - 600) * d, r: dyr[i % dyr.length] === "elg" ? 105 : 80, borte: 0 }));
    for (const d of [.12, .5, .85]) for (let i = 0; i < 3; i++) this.klatter.push({ x: fra + 420 + (x0 - fra - 600) * d + (i - 1) * 74 - (d === .5 ? 0 : 20), tatt: 0 }); this.klatter = this.klatter.filter(k => k.x > this.bil.x - 1500 && !this.hindre.some(h => !h.borte && Math.abs(h.x - k.x) < 70));
    this.hindre = this.hindre.filter(h => h.x > this.bil.x - 1500);
  }
  dor(s, n, x) { s.doer.push({ n, x, haug: 1, fase: "full", t: 0, dyr: this.dyr(), dx: 118 }); }

  steg(dt, inn) {
    this.t += dt; this.faseT += dt; const b = this.bil, s = this.her, jobb = this.fase === "jobb", trykk = inn.stor && !this.trykt; this.trykt = !!inn.stor;
    const dir = (inn.h ? 1 : 0) - (inn.v ? 1 : 0), topp = jobb || this.fase === "aker" ? BILFART * .6 : BILFART;
    b.v = nar(b.v, dir * (dir < 0 ? Math.min(topp, 250) : topp), dt * (dir ? (Math.abs(b.v) > topp ? 900 : 520) : 760)); b.x += b.v * dt; b.rist = Math.max(0, b.rist - dt); this.tuter = Math.max(0, this.tuter - dt);
    // hvor langt bilen får kjøre nå
    let lav = Math.max(FRONT, this.fra - 260), hoy = Infinity; this.sperret = null; const tomt = s.rader.find(r => !r.vokst);
    if (jobb) { lav = s.x0 - 330; hoy = Math.min(s.x1 + 170, ...s.doer.filter(d => d.haug > 0).map(d => d.x + 210)); }      // ingen kan kjøre forbi en full do
    if (this.fase === "aker" || this.fase === "fest") { lav = s.x0 - 260; hoy = tomt ? tomt.x - 230 : s.x1 + 60; }      // eller forbi jord som ikke har fått bæsj
    if (b.v > 0 && hoy < Infinity) b.v = Math.min(b.v, Math.sqrt(1520 * Math.max(0, hoy - b.x)) + 8);      // bremser mykt
    for (const h of this.hindre) if (!h.borte && h.x > b.x && b.x + FRONT > h.x - h.r) { hoy = Math.min(hoy, h.x - h.r - FRONT); this.sperret = h; }
    if (b.x < lav) { b.x = lav; b.v = Math.max(0, b.v); } if (b.x > hoy) { if (b.v > 130) { b.rist = .2; this.si("dult", b.x + FRONT, 600); } b.x = Math.max(hoy, b.x - 900 * dt); b.v = Math.min(0, b.v); }
    b.hjul += b.v * dt / 40;

    if (this.fase === "kjor" && b.x + FRONT > s.x0 - 40) this.bytt(s.type === "gaard" ? "aker" : "jobb");
    for (const k of this.klatter) if (!k.tatt && Math.abs(k.x - b.x) < FRONT - 20) { k.tatt = this.t; b.last = Math.min(1, b.last + .012); this.si("klatt", k.x, 620); }

    // den store knappen: suge når slangen når en full do, tømme på åkeren, ellers tute
    this.maal = null; if (this.fase === "jobb") for (const d of s.doer) if (d.haug > 0) { const a = Math.abs(d.x - b.x); if (a < SLANGE && (!this.maal || a < Math.abs(this.maal.x - b.x))) this.maal = d; }
    this.rad = this.fase === "aker" ? s.rader.find(r => !r.vokst) : null;
    this.modus = this.maal ? "sug" : this.fase === "aker" ? "tom" : "tut"; this.suger = !!(inn.stor && this.maal);
    if (this.suger) {
      const d = this.maal; d.haug = Math.max(0, d.haug - dt / SUGETID); b.last = Math.min(1, b.last + dt / SUGETID * .15); d.klikk = (d.klikk || 0) - dt; if (d.klikk <= 0) { d.klikk = .16; this.si("sug", d.x, HUS - 60); }
      if (!d.haug) { d.fase = "tom"; d.t = 0; this.si("tomt", d.x, HUS - 110); }
    }
    b.tipp = nar(b.tipp, this.fase === "aker" && inn.stor ? 1 : 0, dt * 3);
    if (this.fase === "aker" && b.tipp === 1) { this.dryss = (this.dryss || 0) - dt; if (this.dryss <= 0 && this.rad) { this.dryss = .55; this.rad.vokst = this.t; b.last = Math.max(0, b.last - 1 / 6 - .02); this.si("gjodsel", this.rad.x, HUS); } }
    if (this.modus === "tut" && inn.stor) { if (trykk) { this.si("tut"); this.tuter = .5; } for (const h of this.hindre) if (!h.borte && h.x > b.x && h.x - b.x < 680) { h.borte = this.t; this.si("flykt_" + h.n, h.x, 560); } }
    for (const h of this.hindre) if (h.borte && this.t - h.borte < 3) h.x += (h.n === "elg" ? 230 : 190) * dt;

    // dyra: løper inn på do, sitter en stund og kommer glade ut igjen
    for (const p of this.steder) for (const d of p.doer) {
      d.t += dt; if (d.fase === "tom") { d.dx = 118 * (1 - klem(0, 1, (d.t - .5) / .6)); if (d.t > 1.15) { d.fase = "inne"; d.t = 0; this.si("lukk", d.x, HUS - 80); } }
      else if (d.fase === "inne") { if (!d.pr && d.t > .5) { d.pr = 1; this.si("promp", d.x, HUS - 90); } if (d.pr === 1 && d.t > 1.2) { d.pr = 2; this.si("plopp", d.x, HUS - 40); } if (d.t > 1.8) { d.fase = "glad"; d.t = 0; this.reddet.push(d.dyr); this.si("glad", d.x, HUS - 120); } }
      else if (d.fase === "glad") d.dx = 118 * klem(0, 1, d.t / .5);
    }
    if (this.fase === "jobb" && s.doer.every(d => d.fase === "glad" && d.t > .6)) { this.bytt("hurra"); this.si("ferdig_sted", (s.x0 + s.x1) / 2, 300); }
    if (this.fase === "hurra" && this.faseT > 1.6) this.neste();
    for (const p of this.steder) for (const r of p.rader) if (r.vokst && !r.moden && this.t - r.vokst > 1.1) { r.moden = this.t; this.si("moden", r.x, HUS - 60); }
    if (this.fase === "aker" && s.rader.every(r => r.moden && this.t - r.moden > .4)) { this.bytt("fest"); this.si("fest", (s.x0 + s.x1) / 2, 300); }
    if (this.fase === "fest" && (this.faseT > 4 && b.x > s.x1 + 40 || this.faseT > 14)) this.neste();
  }

  /* Hvilken knapp som hjelper akkurat nå */
  hint() {
    const b = this.bil, s = this.her; if (this.sperret && !this.sperret.borte) return "stor"; if (this.fase === "kjor") return this.hindre.some(h => !h.borte && h.x > b.x && h.x - b.x < 560) ? "stor" : "h";
    if (this.fase === "jobb") { if (this.maal) return "stor"; const f = s.doer.filter(d => d.haug > 0).sort((a, c) => Math.abs(a.x - b.x) - Math.abs(c.x - b.x))[0]; return f ? (f.x > b.x ? "h" : "v") : null; }
    if (this.fase === "aker") return this.rad ? "stor" : null; return this.fase === "fest" && this.faseT > 5 ? "h" : null;
  }
}
if (typeof module !== "undefined") module.exports = { Tur };
