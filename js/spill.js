/* ============================================================
   Selve spillingen: knapper, kamera, lyd og småbiter som flyr
   ============================================================ */
/* Åpnet fra Hjem-skjermen sier iPaden at siden er litt lavere enn skjermen, og da ble det en hvit stripe nederst.
   Er bredden lik skjermens og det bare mangler litt i høyden, fyller spillet resten. Knappene blir stående over stripen. */
const Skjerm = {
  h: innerHeight,
  mal() {
    const b = innerWidth, h = innerHeight, kort = Math.min(screen.width, screen.height), lang = Math.max(screen.width, screen.height), rest = (b > h ? kort : lang) - h;
    const mangler = navigator.standalone && Math.abs(b - (b > h ? lang : kort)) < 2 && rest > 0 && rest <= 100 ? rest : 0;
    this.h = h + mangler; const s = document.documentElement.style; if (mangler) { s.setProperty("--rest", mangler + "px"); s.setProperty("--hoyde", this.h + "px"); s.setProperty("--side", this.h + "px"); } else for (const n of ["--rest", "--hoyde", "--side"]) s.removeProperty(n);
  },
};
Skjerm.mal(); addEventListener("resize", () => Skjerm.mal());      // må stå før spillene, som bruker høyden når de selv får beskjed
addEventListener("orientationchange", () => { for (const ms of [300, 1000]) setTimeout(() => dispatchEvent(new Event("resize")), ms); });      // målene er ikke alltid klare med en gang iPaden snus

/* Fargen helt nederst i hver bane, bak bildet */
const UNDER = { jord: "#a4d4df", hav: "#e0cea5", luft: "#e7ebe8", natt: "#a5b0d2", gaard: "#9d7756", skog: "#9ac7b6", orken: "#eccd90" };

const Spill = {
  v: null, nr: 0, K: 0, V: { b: 1180, h: 820, s: 1 }, korn: [], inn: { v: false, h: false, hopp: false, ned: false }, gaar: false, rest: 0, sist: 0, fulle: 0, okt: 0,

  storrelse() {
    const b = innerWidth, h = Skjerm.h, s = Math.min(h / 820, b / 900), d = Math.min(2, devicePixelRatio || 1), l = $("#lerret"); this.V = { b: b / s, h: h / s, s: s * d };
    if (l.width !== Math.round(b * d) || l.height !== Math.round(h * d)) { l.width = Math.round(b * d); l.height = Math.round(h * d); } document.documentElement.style.setProperty("--u", s + "px"); if (this.v && !this.gaar) this.tegn();
  },
  start(nr) {
    this.nr = nr; this.v = new Verden(BANER[nr].lag()); this.K = 0; this.korn = []; this.fulle = 0; this.slipp(); this.teller(); $("#ferdig").hidden = true; $("#knapp-ned").hidden = this.v.verden !== "hav"; document.documentElement.style.setProperty("--under", UNDER[this.v.natt ? "natt" : this.v.verden]); this.gaar = true; Lyd.klipp = false; this.sist = 0; this.rest = 0; this.storrelse(); Lyd.lest?.then(() => { if (this.gaar && this.nr === nr) Lyd.si("baesj", { om: .25 }); }); const o = ++this.okt; requestAnimationFrame(t => this.bilde(t, o));
  },
  stopp() { this.gaar = false; Lyd.klipp = true; this.slipp(); },
  slipp() { Object.assign(this.inn, { v: false, h: false, hopp: false, ned: false }); fingre.clear(); taster.clear(); for (const k of document.querySelectorAll("#styring button")) k.classList.remove("nede"); },

  bilde(t, okt) {
    if (!this.gaar || okt !== this.okt) return; const dt = this.sist ? Math.min(.05, (t - this.sist) / 1000) : 0; this.sist = t; this.rest += dt;
    while (this.rest >= 1 / 120) { this.v.steg(1 / 120, this.inn); this.rest -= 1 / 120; } for (const e of this.v.hendelser.splice(0)) this.skjer(e); if (!this.gaar) return;
    const h = this.v.h, mal = Math.max(0, Math.min(this.v.lengde - this.V.b, h.x - this.V.b * (.42 - h.retn * .06))); this.K += (mal - this.K) * (1 - Math.exp(-dt * 4.5));
    for (const k of this.korn) { k.liv -= dt; k.vy += k.g * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.r += k.vr * dt; k.s *= 1 + k.ds * dt; } this.korn = this.korn.filter(k => k.liv > 0);
    this.tegn(); requestAnimationFrame(t => this.bilde(t, okt));
  },
  tegn() { const c = $("#lerret").getContext("2d"); c.setTransform(this.V.s, 0, 0, this.V.s, 0, 0); tegnVerden(c, this.v, this.K, this.V, this.korn); },
  strø(n, x, y, antall, { fart = 160, opp = 80, g = 0, liv = .7, s = 1, ds = 0 } = {}) { for (let i = 0; i < antall; i++) { const a = Math.random() * 6.28, f = fart * (.4 + Math.random() * .6); this.korn.push({ n: Array.isArray(n) ? n[i % n.length] : n, x, y, vx: Math.cos(a) * f, vy: Math.sin(a) * f - opp, g, liv: liv * (.7 + Math.random() * .5), s: s * (.7 + Math.random() * .5), ds, r: Math.random() * 6.28, vr: Math.random() * 6 - 3 }); } },

  skjer({ hva, x, y }) {
    const hav = this.v.verden === "hav", sky = hav ? "boble_liten" : "damp";
    if (hva === "mais") { Lyd.mais(this.v.maisTatt - 1); this.teller(); }
    else if (hva === "promp") { Lyd.promp(.32 + Math.random() * .15, 1 + Math.random() * .3); this.strø("damp", x, y, 6, { fart: 90, opp: -70, s: 1.1, ds: .8, liv: .6 }); }
    else if (hva === "ut") { Lyd.promp(.6, .8); this.strø(sky, x, y, 8, { fart: 170, opp: 20, s: 1.2, ds: .6, liv: .9 }); }
    else if (hva === "svom") { Lyd.svom(); this.strø("boble_liten", x, y, 3, { fart: 60, opp: 60, g: -120, s: .6, liv: .8 }); }
    else if (hva === "sprett") { Lyd.sprett(); this.strø("damp", x, y + 10, 7, { fart: 170, opp: 0, s: 1, ds: .6 }); }
    else if (hva === "klem") { Lyd.klem(); this.strø(sky, x, y, 7, { fart: 190, opp: 40, s: .9, ds: .5 }); }
    else if (hva === "plask" && this.v.verden === "luft") { Lyd.fall(); this.strø("damp", x, y, 9, { fart: 200, opp: 120, g: 200, s: 1.1, ds: .4, liv: .9 }); }
    else if (hva === "vind") { hav ? Lyd.svom() : Lyd.vind(); }
    else if (hva === "plask" && ["orken", "gaard"].includes(this.v.verden)) { this.v.verden === "orken" ? Lyd.sand() : Lyd.gjorme(); this.strø("damp", x, y, 9, { fart: 200, opp: 160, g: 500, s: .8, liv: .8 }); }
    else if (hva === "maake") Lyd[{ skog: "ugle", gaard: "hone", orken: "gribb" }[this.v.verden] || "maake"]();
    else if (hva === "plask") { Lyd.plask(); this.strø("boble_liten", x, y, 12, { fart: 230, opp: 260, g: 900, s: .9, liv: .9 }); }
    else if (hva === "sprekk") { Lyd.sprekk(); this.strø("boble_liten", x, y, 7, { fart: 200, opp: 0, s: .6, liv: .4 }); }
    else if (hva === "latter") { Lyd.full(); this.strø("mais", x, y, 6, { fart: 220, opp: 160, g: 500, s: .8, liv: .9 }); }
    else if (hva === "skyll") { Lyd.skyll(); this.strø("boble_liten", x, y, 14, { fart: 220, opp: 260, g: 700, s: .9, liv: 1.1 }); }
    else if (hva === "land") { Lyd.land(); }
    else if (hva === "ferdig") return ferdig();
    else Lyd[hva]?.();
  },
  /* Fem maiskorn øverst fylles etter hvert som banen tømmes */
  teller() {
    const n = this.v.maisAlle ? this.v.maisTatt / this.v.maisAlle * 5 : 0, l = $("#teller").children; for (let i = 0; i < 5; i++) l[i].style.setProperty("--fyll", Math.max(0, Math.min(1, n - i))); const f = Math.floor(n + 1e-6);
    if (f > this.fulle) { this.fulle = f; Lyd.full(); const e = l[f - 1]; e.classList.remove("full"); void e.offsetWidth; e.classList.add("full"); }
  },
};

/* ---------- Fingre og taster. En finger kan gli fra den ene knappen til den andre ---------- */
const fingre = new Map(), taster = new Set(), TAST = { ArrowLeft: "v", KeyA: "v", ArrowRight: "h", KeyD: "h", ArrowUp: "hopp", Space: "hopp", KeyW: "hopp", ArrowDown: "ned", KeyS: "ned" };
function lesInn() { const alle = new Set([...fingre.values(), ...taster]); for (const k of ["v", "h", "hopp", "ned"]) { Spill.inn[k] = alle.has(k); $("#knapp-" + k).classList.toggle("nede", alle.has(k)); } }
/* Knappen fingeren er på, eller like ved. Små fingre treffer sjelden midt på */
const naerKnapp = (hvor, e) => { let best = 1.4, k; for (const b of document.querySelectorAll(hvor + " button")) { if (b.hidden) continue; const r = b.getBoundingClientRect(), d = Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) / (r.width / 2); if (r.width && d < best) { best = d; k = b; } } return k; };
const knappUnder = e => naerKnapp("#styring", e)?.dataset.k;
$("#spill").addEventListener("pointerdown", e => { Lyd.start(); if (!$("#ferdig").hidden || e.target.closest(".hjemknapp")) return; e.preventDefault(); fingre.set(e.pointerId, knappUnder(e)); lesInn(); });      // en finger utenfor knappene kan gli inn på dem
addEventListener("pointermove", e => { if (!fingre.has(e.pointerId)) return; const k = knappUnder(e); if (k && k !== fingre.get(e.pointerId)) { fingre.set(e.pointerId, k); lesInn(); } });
for (const n of ["pointerup", "pointercancel"]) addEventListener(n, e => { if (fingre.delete(e.pointerId)) lesInn(); });
addEventListener("keydown", e => { const k = TAST[e.code]; if (!k || document.body.dataset.side !== "spill" || !$("#ferdig").hidden) return; e.preventDefault(); Lyd.start(); taster.add(k); lesInn(); });
addEventListener("keyup", e => { const k = TAST[e.code]; if (k) { taster.delete(k); lesInn(); } });
addEventListener("blur", () => Spill.slipp()); addEventListener("resize", () => Spill.storrelse());
