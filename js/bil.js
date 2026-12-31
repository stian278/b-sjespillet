/* ============================================================
   Bæsjebilen på skjermen: tegning, knapper og lyd. Reglene står i tur.js.
   ============================================================ */
const LANDSKAP = {
  skog: { fjern: "skog_fjern", naer: "skog_naer", kant: "skog_kant", under: "#7fa55a" }, fjell: { fjern: "fjell_fjern", naer: "fjell_naer", kant: "fjell_kant", under: "#eef2f4" },
  by: { fjern: "gaard_fjern", naer: "by_naer", kant: "by_kant", under: "#9aab52" }, gaard: { fjern: "gaard_fjern", naer: "gaard_naer", kant: "by_kant", under: "#9aab52" },
};
const BILSKALA = .95, sprett = u => u >= 1 ? 1 : Math.max(0, 1 - Math.cos(u * 11) * Math.exp(-4.5 * u));

/* v er turen, K er venstre kant av det vi ser, V er størrelsen på det vi ser, og B er det som bare hører til bildet: landskapet før, slangen og smått som flyr */
function tegnTur(c, v, K, V, B) {
  const topp = V.h - 820, t = v.t, b = v.bil, ser = (x, m = 420) => x > K - m && x < K + V.b + m; c.fillStyle = PAPIR; c.fillRect(0, 0, V.b, V.h); c.save(); c.translate(0, topp);
  const lag = (navn, x, y) => { if (B.blande < 1 && LANDSKAP[B.fra][navn] !== LANDSKAP[B.til][navn]) { rad(c, LANDSKAP[B.fra][navn], x, y, V); c.globalAlpha = B.blande; rad(c, LANDSKAP[B.til][navn], x, y, V); c.globalAlpha = 1; } else rad(c, LANDSKAP[B.til][navn], x, y, V); };
  lag("fjern", K * .15, 245); for (let i = 0; i < 3; i++) { const p = V.b + 400, x = ((i * 520 + t * (6 + i * 3) - K * .08) % p + p) % p - 200; bilde(c, "drivsky", x, [150, 215, 95][i], { sx: 1 - i * .16 }); }
  lag("naer", K, 285); c.translate(-K, 0);

  // hytter, hus og dyra som må på do
  for (const s of v.steder) { for (const p of s.pynt) if (ser(p.x)) bilde(c, p.n, p.x, HUS + 8); for (const d of s.doer) if (ser(d.x, 520)) tegnDo(c, v, d); }
  for (const s of v.steder) if (s.rader.length && ser((s.x0 + s.x1) / 2, 1200)) {
    for (const r of s.rader) { bilde(c, "jordhaug", r.x, HUS + 34); const u = r.vokst ? t - r.vokst : 0; if (u < .75) bilde(c, "spire", r.x, HUS + 18, { rot: Math.sin(t * 2 + r.x) * .08 }); if (u > .45 && u < 1) bilde(c, "klatt", r.x, HUS + 26, { sx: 1.1, sy: 1.1 * (1 - klem(0, 1, (u - .7) / .3)) }); if (u > .75) { const k = sprett((u - .75) / .9), h = v.fase === "fest" ? Math.abs(Math.sin(t * 5 + r.x)) * 12 : 0; bilde(c, "jordbaer", r.x, HUS + 26 - h, { sx: k * (1 + Math.sin(t * 5 + r.x) * .02), sy: k }); } }
    if (v.fase === "fest" && s === v.her) [...new Set(v.reddet)].forEach((n, i, l) => { const u = klem(0, 1, v.faseT * 1.6 - i * .2); if (u) bilde(c, "dyr_" + n + "_glad", s.x0 + 20 + (i + .5) * (s.x1 - s.x0 - 60) / l.length, HUS + 62 - Math.abs(Math.sin(t * 6 + i)) * 26, { sx: sprett(u) * .9, rot: Math.sin(t * 6 + i) * .1 }); });
  }

  c.translate(K, 0); rad(c, "vei", K, 572, V); c.translate(-K, 0);
  for (const k of v.klatter) if (ser(k.x)) { const u = k.tatt ? (t - k.tatt) / .4 : 0; if (u < 1) bilde(c, "klatt", k.x + (b.x - 70 - k.x) * u * u, VEI + 14 - Math.abs(Math.sin(t * 4 + k.x)) * 8 - Math.sin(u * 2.4) * 200, { rot: u * 5, sx: 1 - u * .3 }); }
  for (const h of v.hindre) if (ser(h.x)) tegnHinder(c, h, t);
  tegnBil(c, v, B); for (const k of B.korn) bilde(c, k.n, k.x, k.y, { sx: k.s, rot: k.r, a: Math.min(1, k.liv * 2.5) });
  c.translate(K, 0); lag("kant", K * 1.12, 722); c.restore();
}

function tegnDo(c, v, d) {
  const t = v.t, hus = d.n.startsWith("hus"), inne = d.fase === "inne", rist = inne && d.t > .5 && d.t < .95 ? Math.sin(t * 60) * 2.5 : 0; bilde(c, !hus && inne ? d.n + "_l" : d.n, d.x + rist, HUS + 8); if (hus && inne) bilde(c, "gardin", d.x + rist, HUS + 4, { sx: 1 + Math.sin(t * 9) * .02, sy: 1 });
  const x = d.x + d.dx, y = HUS + 26;
  if (d.fase === "full") bilde(c, "dyr_" + d.dyr, x, y - Math.abs(Math.sin(t * 7 + d.x)) * 7, { rot: Math.sin(t * 7 + d.x) * .07 });                // står og tripper
  else if (d.fase === "tom") bilde(c, "dyr_" + d.dyr, x, y - Math.abs(Math.sin(t * 15)) * 12 * (d.t > .5 ? 1 : .3), { rot: Math.sin(t * 15) * .09, sx: 1 - (118 - d.dx) / 118 * .12 });
  else if (d.fase === "glad") bilde(c, "dyr_" + d.dyr + "_glad", x, y - Math.abs(Math.sin(d.t * 6)) * 30 * Math.max(.25, 1 - d.t / 5), { rot: Math.sin(d.t * 6) * .08 });
  if (d.haug > 0) {
    const k = .32 + .68 * d.haug, s = v.suger && v.maal === d, z = s ? Math.sin(t * 34) * .035 : Math.sin(t * 2 + d.x) * .015; bilde(c, "haug", d.x, HUS + 32, { sx: k * (1 - z), sy: k * (1 + z) });
    for (let i = 0; i < 3; i++) {
      const u = (t * .45 + i / 3) % 1, a = Math.min(1, u * 4, (1 - u) * 2) * .55 * d.haug; bilde(c, "damp", d.x - 30 + i * 30 + Math.sin(u * 7 + i) * 12, HUS - 110 * k - u * 90, { sx: .6 + u * .5, a });
      const v1 = t * (3.1 + i * .6) + i * 2.1, fx = d.x + Math.cos(v1) * (62 + i * 9), fy = HUS - 105 * k + Math.sin(v1 * 1.7) * 26; c.fillStyle = "#33251f"; c.beginPath(); c.arc(fx, fy, 3.6, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.ellipse(fx - 3, fy - 4, 4, 2.2, Math.sin(t * 50 + i), 0, 7); c.ellipse(fx + 3, fy - 4, 4, 2.2, -Math.sin(t * 50 + i), 0, 7); c.fill();
    }
  }
}

function tegnHinder(c, h, t) {
  const u = h.borte ? t - h.borte : 0; if (u > 2.4) return; const a = Math.min(1, (2.4 - u) * 2), vei = h.borte ? -1 : 1, hopp = h.borte ? Math.abs(Math.sin(u * 12)) * 22 : 0;
  if (h.n === "elg") bilde(c, "elg", h.x, VEI + 6 - hopp - u * 22, { sx: vei, sy: 1 + (h.borte ? 0 : Math.sin(t * 2) * .012), a });
  else if (h.n === "gris") bilde(c, "gris", h.x, VEI - 44 - hopp - u * 24, { sx: vei * 1.05, sy: 1.05, a });
  else bilde(c, "hone" + (h.borte ? [0, 1, 2, 1][Math.floor(t * 14) % 4] : Math.sin(t * 3 + h.x) > .8 ? 1 : 2), h.x, VEI - 42 - u * 130 - Math.sin(u * 5) * 14, { sx: vei * 1.1, sy: 1.1, a });
}

function tegnBil(c, v, B) {
  const b = v.bil, t = v.t, S = BILSKALA * 64, gaar = Math.abs(b.v) > 25, x = b.x + (b.rist ? Math.sin(t * 70) * 4 : 0), hum = gaar ? Math.sin(t * 19) * 1.8 : Math.sin(t * 2.6) * .8 + (v.suger ? Math.sin(t * 40) * 1.4 : 0), y = VEI + hum;
  c.fillStyle = "rgba(58,34,24,.26)"; c.beginPath(); c.ellipse(x, VEI + 4, 184, 13, 0, 0, 7); c.fill();
  if (b.last > .02 || b.tipp) { const k = .22 + .78 * Math.sqrt(b.last); if (b.last > .01) bilde(c, "last", x - 1.12 * S, y - 1.2 * S - b.tipp * 14, { sx: .93, sy: k * (1 + (gaar ? Math.sin(t * 15) * .02 : 0)), rot: -b.tipp * .1 + (b.tipp ? Math.sin(t * 30) * .02 : 0) }); }
  // slangen går ut av baksiden på førerhuset. Den tegnes før bilen, så festet ligger bak førerhuset. Når den ikke er i bruk, står koppen på lasteplanet
  const fx = x + 48, fy = y - 1.98 * S, d = B.siste, k = d ? .32 + .68 * d.haug : 1, u = B.ut * B.ut * (3 - 2 * B.ut), hx = x - 34, hy = y - 1.3 * S - b.last * 26, mx = d ? d.x : hx, my = d ? HUS + 22 - 146 * k : hy, nx = hx + (mx - hx) * u, ny = hy + (my - hy) * u + (v.suger ? Math.sin(t * 38) * 3 : 0), ty = ny - 58;
  const ax = x - 22 - 40 * u, ay = fy - 34 - 90 * u, bx = nx, by = ty - 52 - 100 * u, P = q => { const p = 1 - q, f = (a, b, c, e) => p * p * p * a + 3 * p * p * q * b + 3 * p * q * q * c + q * q * q * e; return [f(fx, ax, bx, nx), f(fy, ay, by, ty)]; };
  const slange = () => { c.beginPath(); c.moveTo(fx, fy); c.bezierCurveTo(ax, ay, bx, by, nx, ty); }, buler = r => { if (v.suger) for (let i = 0; i < 4; i++) { const [px, py] = P(1 - (t * 1.5 + i / 4) % 1); c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); } };
  c.lineCap = "round"; c.strokeStyle = c.fillStyle = "#33251f"; c.lineWidth = 27; slange(); c.stroke(); buler(20); c.strokeStyle = c.fillStyle = "#a48bcb"; c.lineWidth = 19; slange(); c.stroke(); buler(16);
  c.lineCap = "butt"; c.setLineDash([4, 13]); c.strokeStyle = "#7d64a8"; slange(); c.stroke(); c.setLineDash([]); bilde(c, "kopp", nx, ny, { sx: .8, sy: .8 * (v.suger ? 1 + Math.sin(t * 38) * .07 : 1) });
  c.fillStyle = "#6b5a68"; c.strokeStyle = "#33251f"; c.lineWidth = 4; c.beginPath(); c.roundRect(x + 21, fy - 19, 22, 36, 6); c.fill(); c.stroke();
  bilde(c, "bil", x, y, { sx: BILSKALA }); for (const hx of [-1.65, 1.85]) bilde(c, "hjul", x + hx * S, VEI - .62 * S, { sx: BILSKALA, rot: b.hjul });
  if (v.tuter) for (let i = 0; i < 3; i++) { const u = 1 - v.tuter * 2; c.strokeStyle = `rgba(51,37,31,${.75 * (1 - u)})`; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.arc(x + 176, VEI - 92, 26 + i * 20 + u * 26, -.6, .6); c.stroke(); }
}

const Bil = {
  v: null, K: 0, V: { b: 1180, h: 820, s: 1 }, B: null, inn: { v: false, h: false, stor: false }, gaar: false, sist: 0, rest: 0, okt: 0, eksos: 0, modus: "",
  storrelse() {
    const b = innerWidth, h = Skjerm.h, s = Math.min(h / 820, b / 900), d = Math.min(2, devicePixelRatio || 1), l = $("#veien"); this.V = { b: b / s, h: h / s, s: s * d };
    if (l.width !== Math.round(b * d) || l.height !== Math.round(h * d)) { l.width = Math.round(b * d); l.height = Math.round(h * d); } document.documentElement.style.setProperty("--u", s + "px"); if (this.v && !this.gaar) this.tegn();
  },
  start() {
    this.v = new Tur(); this.B = { fra: "skog", til: "skog", blande: 1, siste: null, ut: 0, korn: [] }; this.K = 0; this.slipp(); this.modus = ""; this.tavle(); this.gaar = true; Lyd.klipp = false; this.sist = this.rest = 0; this.storrelse(); const o = ++this.okt; requestAnimationFrame(t => this.bilde(t, o));
  },
  stopp() { if (!this.gaar) return; this.gaar = false; Lyd.klipp = true; this.slipp(); },
  slipp() { Object.assign(this.inn, { v: false, h: false, stor: false }); bilfingre.clear(); biltaster.clear(); for (const k of document.querySelectorAll("#b-styring button")) k.classList.remove("nede"); },

  bilde(t, okt) {
    if (!this.gaar || okt !== this.okt) return; const dt = this.sist ? Math.min(.05, (t - this.sist) / 1000) : 0, v = this.v, B = this.B; this.sist = t; this.rest += dt;
    while (this.rest >= 1 / 120) { v.steg(1 / 120, this.inn); this.rest -= 1 / 120; } for (const e of v.hendelser.splice(0)) this.skjer(e);
    if (v.her.type !== B.til) { B.fra = B.til; B.til = v.her.type; B.blande = 0; this.tavle(); } B.blande = Math.min(1, B.blande + dt / 1.2);
    if (v.maal) B.siste = v.maal; B.ut = nar(B.ut, v.maal ? 1 : 0, dt * 2.6);
    // bilen går på promp
    this.eksos -= dt; if (Math.abs(v.bil.v) > 180 && this.eksos <= 0) { this.eksos = .28; this.strø("damp", v.bil.x - 186, VEI - 34, 1, { fart: 30, opp: 20, s: .7, ds: 1.1, liv: .8 }); }
    const b = v.bil, s = v.her, sted = v.fase !== "kjor", mal = sted ? klem(b.x + 240 - this.V.b, b.x - 240, (s.x0 + s.x1) / 2 - this.V.b / 2) : b.x - this.V.b * .32; this.K += (Math.max(0, mal) - this.K) * (1 - Math.exp(-dt * 3.2));
    for (const k of B.korn) { k.liv -= dt; k.vy += k.g * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.r += k.vr * dt; k.s *= 1 + k.ds * dt; } B.korn = B.korn.filter(k => k.liv > 0);
    if (this.modus !== v.modus) { this.modus = v.modus; const k = $("#b-stor"); k.dataset.modus = v.modus; k.innerHTML = svg(BILTEGN[v.modus]); k.setAttribute("aria-label", { tut: "Tut", sug: "Sug opp bæsjen", tom: "Tøm lasset" }[v.modus]); }
    const h = v.hint(); for (const k of ["v", "h", "stor"]) $("#b-" + k).classList.toggle("vink", h === k && !this.inn[k]);
    this.tegn(); requestAnimationFrame(t => this.bilde(t, okt));
  },
  tegn() { const c = $("#veien").getContext("2d"); c.setTransform(this.V.s, 0, 0, this.V.s, 0, 0); tegnTur(c, this.v, this.K, this.V, this.B); },
  strø(n, x, y, antall, { fart = 160, opp = 80, g = 0, liv = .7, s = 1, ds = 0 } = {}) { for (let i = 0; i < antall; i++) { const a = Math.random() * 6.28, f = fart * (.4 + Math.random() * .6); this.B.korn.push({ n, x, y, vx: Math.cos(a) * f, vy: Math.sin(a) * f - opp, g, liv: liv * (.7 + Math.random() * .5), s: s * (.7 + Math.random() * .5), ds, r: Math.random() * .8 - .4, vr: (Math.random() * 3 - 1.5) * (n === "hjerte" ? .25 : 1) }); } },

  skjer({ hva, x, y }) {
    if (hva === "tut") Lyd.tut(); else if (hva === "klatt") Lyd.plopp(300 + Math.random() * 90); else if (hva === "dult") Lyd.land();
    else if (hva === "sug") { Lyd.sug(); this.strø("klatt", x, y, 1, { fart: 120, opp: 190, g: 500, s: .45, liv: .5 }); }
    else if (hva === "tomt") { Lyd.full(); this.strø("boble_liten", x, y + 40, 8, { fart: 150, opp: 60, s: .7, liv: .8 }); } else if (hva === "lukk") Lyd.land();
    else if (hva === "promp") { Lyd.promp(.6, .9); this.strø("damp", x, y, 7, { fart: 150, opp: 60, s: 1, ds: .7, liv: .9 }); } else if (hva === "plopp") Lyd.plopp(170);
    else if (hva === "glad") { Lyd.mais(Math.floor(Math.random() * 5)); this.strø("hjerte", x + 60, y, 6, { fart: 130, opp: 130, g: 60, s: 1, liv: 1.1 }); }
    else if (hva === "ferdig_sted") { Lyd.glad(); this.strø("hjerte", this.K + this.V.b / 2, 260, 16, { fart: 420, opp: 60, g: 160, s: 1.3, liv: 1.4 }); this.tavle(1); }
    else if (hva === "gjodsel") { Lyd.promp(.25, 1.3); const b = this.v.bil; for (let i = 0; i < 5; i++) { const x0 = b.x - 70 + i * 12, y0 = VEI - 150; this.B.korn.push({ n: "klatt", x: x0, y: y0, vx: (x + (i - 2) * 16 - x0) / .55, vy: (HUS - y0) / .55 - 300, g: 1090, liv: .56 + i * .015, s: .75, ds: 0, r: i, vr: 6 }); } }
    else if (hva === "moden") { Lyd.mais(Math.floor(Math.random() * 5)); this.strø("hjerte", x, y - 60, 4, { fart: 120, opp: 120, g: 60, s: .9, liv: 1 }); }
    else if (hva === "fest") { Lyd.fest(); this.strø("hjerte", this.K + this.V.b / 2, 240, 30, { fart: 520, opp: 40, g: 150, s: 1.4, liv: 1.9 }); this.tavle(1); }
    else if (hva === "flykt_elg") Lyd.elg(); else if (hva === "flykt_gris") Lyd.gris(); else if (hva === "flykt_hone") Lyd.hone();
  },
  /* Øverst: de tre stedene og åkeren. Det som er klart, får full farge */
  tavle(klart = 0) { const n = this.v.nr; document.documentElement.style.setProperty("--under", LANDSKAP[this.v.her.type].under); $("#turen").innerHTML = ["skog", "fjell", "by", "gaard"].map((s, i) => `<span class="${i < n + klart ? "klart" : i === n ? "naa" : ""}">${svg(BILTEGN[s])}</span>`).join(""); },
};

const HYTTE = (vegg, tak) => `<path d="M22 48h56v40H22z" fill="${vegg}" stroke="#33251f" stroke-width="5" stroke-linejoin="round"/><path d="M10 52 50 14l40 38z" fill="${tak}" stroke="#33251f" stroke-width="5" stroke-linejoin="round"/><path d="M42 88V62h16v26z" fill="#fffaf2" stroke="#33251f" stroke-width="4"/>`;
const BILTEGN = {
  skog: HYTTE("#a8713f", "#93a648"), fjell: HYTTE("#6b5148", "#ffffff"), by: HYTTE("#f0b7a8", "#8d73b8"),
  gaard: '<path d="M50 32c24-8 38 6 32 27-5 18-20 33-32 33S23 77 18 59c-6-21 8-35 32-27z" fill="#dd3b35" stroke="#33251f" stroke-width="5"/><path d="M50 34 28 22l16 1 6-15 6 15 16-1z" fill="#6d9145" stroke="#33251f" stroke-width="4" stroke-linejoin="round"/><g fill="#ffe58a"><circle cx="38" cy="54" r="3.5"/><circle cx="60" cy="52" r="3.5"/><circle cx="49" cy="70" r="3.5"/></g>',
  tut: '<path d="M16 40h16l34-20v60L32 60H16z" fill="#fffaf2" stroke="#33251f" stroke-width="5" stroke-linejoin="round"/><path d="M76 34q10 16 0 32M87 24q17 26 0 52" fill="none" stroke="#33251f" stroke-width="6" stroke-linecap="round"/>',
  sug: '<path d="M45 6h10v44H45z" fill="#c98d4a" stroke="#33251f" stroke-width="5"/><path d="M22 82c0-22 10-34 28-34s28 12 28 34z" fill="#e8483f" stroke="#33251f" stroke-width="5"/><path d="M15 80h70v11H15z" fill="#c23a34" stroke="#33251f" stroke-width="5" stroke-linejoin="round"/>',
  tom: '<path d="M50 6c8 4 4 11 1 13 14 2 17 10 13 16 12 2 17 9 14 17-2 6-8 8-14 8H36c-6 0-12-2-14-8-3-8 2-15 14-17-3-9 5-17 14-18-5-3-3-9 0-11z" fill="#9c6238" stroke="#33251f" stroke-width="5" stroke-linejoin="round"/><path d="M50 66v18M38 78l12 14 12-14" fill="none" stroke="#33251f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
};
Object.assign(Lyd, {
  tut() { for (const o of [0, .24]) for (const f of [311, 392]) this.tone(f, f, o ? .34 : .17, { type: "square", styrke: .07, om: o }); },
  sug() { this.sus(500, 1300, .2, { styrke: .16, q: 1.4 }); this.plopp(150 + Math.random() * 120); },
  glad() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, f, .22, { type: "triangle", styrke: .26, om: i * .1 })); },
  fest() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, f, .26, { type: "triangle", styrke: .28, om: i * .13 })); },
  elg() { this.tone(190, 130, .5, { type: "sawtooth", styrke: .1, inn: .06 }); }, gris() { [0, .16].forEach(o => this.tone(260, 170, .11, { type: "sawtooth", styrke: .09, om: o })); },
});

/* ---------- Fingre og taster, som i banene ---------- */
const bilfingre = new Map(), biltaster = new Set(), BILTAST = { ArrowLeft: "v", KeyA: "v", ArrowRight: "h", KeyD: "h", Space: "stor", ArrowUp: "stor", KeyW: "stor", ArrowDown: "stor", KeyS: "stor" };
function lesBil() { const alle = new Set([...bilfingre.values(), ...biltaster]); for (const k of ["v", "h", "stor"]) { Bil.inn[k] = alle.has(k); $("#b-" + k).classList.toggle("nede", alle.has(k)); } }
const bilknapp = e => naerKnapp("#b-styring", e)?.dataset.k;
$("#bilen").addEventListener("pointerdown", e => { Lyd.start(); if (e.target.closest(".hjemknapp")) return; e.preventDefault(); bilfingre.set(e.pointerId, bilknapp(e)); lesBil(); });
addEventListener("pointermove", e => { if (!bilfingre.has(e.pointerId)) return; const k = bilknapp(e); if (k && k !== bilfingre.get(e.pointerId)) { bilfingre.set(e.pointerId, k); lesBil(); } });
for (const n of ["pointerup", "pointercancel"]) addEventListener(n, e => { if (bilfingre.delete(e.pointerId)) lesBil(); });
addEventListener("keydown", e => { const k = BILTAST[e.code]; if (!k || document.body.dataset.side !== "bilen") return; e.preventDefault(); Lyd.start(); biltaster.add(k); lesBil(); });
addEventListener("keyup", e => { const k = BILTAST[e.code]; if (k && biltaster.delete(k)) lesBil(); });
addEventListener("blur", () => Bil.slipp()); addEventListener("resize", () => { if (Bil.gaar) Bil.storrelse(); });
