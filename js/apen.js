/* ============================================================
   Den åpne verdenen på skjermen: styring, kamera, lyd og småbiter som flyr. Reglene står i klosser.js
   ============================================================ */
const Apen = (() => {
  const { K, BYGG, DO, TAARN, TAARNTRINN, vinkel } = Klosser, NOKKEL = "baesjespillet-verden", S = 1 / 8, FARGE = ["#8a5530", "#5a3520", "#e9dfc4", "#ff5d6c"], SLAG = ["ku", "hare", "hone", "enhjorning"], hx = Modeller.hx, p = (...a) => Tegn3d.plasser(...a), drei = Tegn3d.drei;
  let r = null, gaar = false, okt = 0, sist = 0, rest = 0, lagret = 0, biter = [], yaw = Math.PI, pitch = .36, avst = 9.5, dist = 9.5, dratt = -9, kikk = null, syn = [0, 0, 0], loft = 0, tid = 0, malinger = [], tetthet = 2, klar = false, vist = "";
  const bakover = v => [Math.sin(yaw) * Math.cos(v), Math.sin(v), Math.cos(yaw) * Math.cos(v)], foranKamera = (e, r0 = 2.4) => {      // det som står rett foran kameraet eller mellom kameraet og bæsjen, vises ikke
    const o = [e.x - syn[0], e.y + .8 - syn[1], e.z - syn[2]], til = [r.h.x - syn[0], r.h.y + 1 - syn[1], r.h.z - syn[2]], l = Math.hypot(...til) || 1, u = (o[0] * til[0] + o[1] * til[1] + o[2] * til[2]) / l;
    if (r0 === "slor") return !r.h.bil && u > 0 && u < l - .8 && Math.hypot(...o) ** 2 - u * u < 4.4;      // dobilen blir gjennomsiktig når bæsjen står bak den
    return Math.hypot(...o) < r0 || (u > 0 && u < l * .78 && Math.hypot(...o) ** 2 - u * u < (.9 + (e.r || .5)) ** 2);
  };
  const inn = { x: 0, z: 0, hopp: false, handling: false, plumper: false }, spak = { id: null, x: 0, y: 0, dx: 0, dy: 0 }, dra = new Map(), taster = new Set(), knapper = new Map(), lerret = () => $("#rike");

  /* ---------- Tegningene på knappene ---------- */
  const kube = (a, b, c, mer = "") => `<path d="M50 12 86 31 50 50 14 31z" fill="${a}"/><path d="M14 31 50 50v40L14 70z" fill="${b}"/><path d="M86 31 50 50v40l36-20z" fill="${c}"/>${mer}<path d="M50 12 86 31v39L50 90 14 70V31zM14 31l36 19 36-19M50 50v40" fill="none" stroke="#33251f" stroke-width="4" stroke-linejoin="round"/>`;
  const KUBER = [kube("#a56a3c", "#8a5530", "#6b3f22"), kube("#7a4a2b", "#5a3520", "#44271a", '<g fill="#2f1a10"><circle cx="32" cy="58" r="5"/><circle cx="68" cy="58" r="5"/><circle cx="50" cy="30" r="5"/></g>'), kube("#fbf4e2", "#e0d3b0", "#b8a372"), kube("#ff8f9a", "#ffd23f", "#4aa8f0", '<path d="M14 44 50 63v14L14 57z" fill="#ff5d6c"/><path d="M86 44 50 63v14l36-20z" fill="#a07be8"/>')];
  const HANDLING = {
    bygg: () => KUBER[r.valgt], taarn: () => '<path d="M24 92V30h10V18h10v12h12V18h10v12h10v62z" fill="#8a5530" stroke="#33251f" stroke-width="4"/><g fill="#ffe58a"><path d="M34 42h11v11H34zM55 42h11v11H55zM34 62h11v11H34zM55 62h11v11H55z"/></g><path d="M50 18V4l22 6-22 6" fill="#ffd23f" stroke="#33251f" stroke-width="3"/>',
    aaker: () => '<path d="M50 32c22-8 36 6 30 26-5 18-20 34-30 34S25 76 20 58c-6-20 8-34 30-26z" fill="#e8283c" stroke="#33251f" stroke-width="4"/><path d="M50 34 30 22l14 0 6-14 6 14h14z" fill="#4fa64c" stroke="#33251f" stroke-width="3"/><g fill="#ffe58a"><circle cx="38" cy="52" r="3"/><circle cx="58" cy="50" r="3"/><circle cx="48" cy="66" r="3"/><circle cx="64" cy="66" r="3"/></g>',
    kjor: () => '<circle cx="50" cy="50" r="38" fill="none" stroke="#33251f" stroke-width="16"/><circle cx="50" cy="50" r="38" fill="none" stroke="#f0803c" stroke-width="9"/><path d="M14 46h72M50 50v36" stroke="#33251f" stroke-width="9"/><circle cx="50" cy="50" r="11" fill="#fffaf2" stroke="#33251f" stroke-width="4"/>',
    ut: () => '<path d="M22 12h36v76H22z" fill="#f0803c" stroke="#33251f" stroke-width="4"/><path d="M44 50h40M68 32l18 18-18 18" fill="none" stroke="#33251f" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="M44 50h40M68 32l18 18-18 18" fill="none" stroke="#fffaf2" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  const PLUMPER = '<path d="M46 8h9v46h-9z" fill="#c98d4a" stroke="#33251f" stroke-width="4"/><path d="M22 84c0-22 10-34 28-34s28 12 28 34z" fill="#e8483f" stroke="#33251f" stroke-width="4"/><path d="M16 82h68v9H16z" fill="#c23a34" stroke="#33251f" stroke-width="4"/>';

  function storrelse() {
    const l = lerret(), d = Math.min(tetthet, devicePixelRatio || 1), b = Math.max(1, Math.round(innerWidth * d)), h = Math.max(1, Math.round(innerHeight * d)); if (l.width !== b || l.height !== h) { l.width = b; l.height = h; }
  }
  function lagre() { if (!r) return; r.lagre = false; lagret = tid; try { localStorage.setItem(NOKKEL, JSON.stringify(r.tilLagring())); } catch { } }
  function nullstill() { r = null; klar = false; try { localStorage.removeItem(NOKKEL); } catch { } }

  /* Gir false hvis enheten ikke kan tegne i 3D */
  function start() {
    try { if (!Tegn3d.gl) { const l = lerret(); if (!Tegn3d.start(l)) return false; l.addEventListener("webglcontextlost", mistet); klar = false; } } catch (e) { console.error(e); return false; }
    if (!r) { let s = null; try { s = JSON.parse(localStorage.getItem(NOKKEL) || "null"); } catch { } r = new Klosser.Rike(s); klar = false; } if (!klar) { Tegn3d.settRike(r); klar = true; }
    const h = r.h; if (h.bil) r.utavbil(); h.x = Klosser.START.x; h.z = Klosser.START.z; h.y = r.topp(h.x, h.z); h.vx = h.vy = h.vz = 0; h.a = Math.PI; yaw = Math.PI + .12; pitch = .42; kikk = null; biter = []; slipp(); vist = ""; $("#v-plump").innerHTML = svg(PLUMPER); gaar = true; sist = rest = 0; malinger = []; storrelse(); tavle(); const o = ++okt; requestAnimationFrame(t => bilde(t, o)); return true;
  }
  function stopp() { if (gaar) lagre(); gaar = false; slipp(); }
  function slipp() { spak.id = null; spak.dx = spak.dy = 0; dra.clear(); taster.clear(); knapper.clear(); Object.assign(inn, { hopp: false, handling: false, plumper: false }); for (const k of document.querySelectorAll("#v-styring button")) k.classList.remove("nede"); visSpak(); }
  /* iPaden kan ta tilbake skjermkortet når appen ligger i bakgrunnen. Da lages alt på nytt på et nytt lerret */
  function mistet(e) { e.preventDefault(); const gammel = lerret(), ny = gammel.cloneNode(); gammel.replaceWith(ny); klar = false; const ok = Tegn3d.start(ny); ny.addEventListener("webglcontextlost", mistet); if (ok && r) { Tegn3d.settRike(r); klar = true; storrelse(); } else if (gaar) hjem(); }

  function bilde(t, o) {
    if (!gaar || o !== okt) return; const raa = sist ? (t - sist) / 1000 : 0, dt = Math.min(.05, raa); sist = t; tid += dt; rest += dt; tilpass(raa);
    let sx = spak.dx, sy = spak.dy; const har = (...k) => k.some(a => taster.has(a)); if (har("KeyA", "ArrowLeft")) sx -= 1; if (har("KeyD", "ArrowRight")) sx += 1; if (har("KeyW", "ArrowUp")) sy -= 1; if (har("KeyS", "ArrowDown")) sy += 1; const l = Math.hypot(sx, sy); if (l > 1) { sx /= l; sy /= l; }
    inn.x = Math.cos(yaw) * sx + Math.sin(yaw) * sy; inn.z = -Math.sin(yaw) * sx + Math.cos(yaw) * sy; const nede = new Set(knapper.values()); inn.hopp = nede.has("hopp") || har("Space"); inn.handling = nede.has("handling") || har("KeyE", "Enter"); inn.plumper = nede.has("plumper") || har("KeyQ", "Backspace");
    while (rest >= 1 / 60) { r.steg(1 / 60, inn); rest -= 1 / 60; } for (const e of r.hendelser.splice(0)) skjer(e); if (!gaar) return; const h = r.h;
    if (!h.bil && Math.abs(h.x - DO.x - .4) < 1.2 && h.z > DO.z + .7 && h.z < DO.z + 3 && h.y < 9) { Lyd.skyll(); return hjem(); }      // inn på den røde doen er veien hjem
    // kameraet svinger rolig etter når bæsjen går, men lar fingeren bestemme
    if (l > .2 && tid - dratt > 1.2) { const d = vinkel(yaw, h.a); if (Math.abs(d) < 2.4) yaw += d * dt * (h.bil ? 1.7 : .75) * Math.min(1, l); }
    const mal = [h.x, h.y - h.loft * -1 + 1.5, h.z]; if (!kikk) kikk = mal; kikk = kikk.map((v, i) => v + (mal[i] - v) * (1 - Math.exp(-dt * (i === 1 ? 7 : 14)))); const vil = avst + (h.bil ? 2.5 : 0), rom = v => { let fri = vil; const bak = bakover(v); for (const [sv, ho] of [[0, 0], [.35, 0], [-.35, 0], [0, .3]]) { const o = [kikk[0] + Math.cos(yaw) * sv, kikk[1] + ho, kikk[2] - Math.sin(yaw) * sv], q = r.straale(o, bak, vil + .4); if (q) fri = Math.min(fri, Math.max(1.6, q.u - .4)); } return fri; };
    // står det noe i veien, løfter kameraet seg og ser over
    let vipp = 0, fri = rom(pitch); for (let i = 1; i < 4 && fri < 5.5; i++) { const v = i * .3, f = pitch + v < 1.45 ? rom(pitch + v) : 0; if (f > fri + 1) { fri = f; vipp = v; } } loft += (vipp - loft) * (1 - Math.exp(-dt * 4)); const bak = bakover(pitch + loft); fri = rom(pitch + loft); dist += (fri - dist) * (1 - Math.exp(-dt * (fri < dist ? 18 : 3)));
    const oye = kikk.map((v, i) => v + bak[i] * dist); oye[1] = Math.max(oye[1], 5.3); syn = oye; const b = lerret().width / lerret().height, fov = b > 1 ? .88 : Math.min(1.25, 2 * Math.atan(Math.tan(.4) / b));
    for (const k of biter) { k.liv -= dt; k.vy -= k.g * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt; k.s *= 1 + k.ds * dt; } biter = biter.filter(k => k.liv > 0); if (r.lagre && tid - lagret > 2) lagre();
    Tegn3d.tegn({ oye, mot: [kikk[0], kikk[1] + .35, kikk[2]], fov, t: tid, ting: ting(), biter, midt: [h.x - Math.sin(yaw) * 14, h.y, h.z - Math.cos(yaw) * 14] }); tavle(); requestAnimationFrame(t => bilde(t, o));
  }
  /* Holder ikke enheten følge, tegnes færre punkter. Målingene fra de første bildene teller ikke */
  function tilpass(dt) { if (dt <= 0 || dt > .25) return; malinger.push(dt); if (malinger.length < 100) return; const m = malinger.slice(30).sort((a, b) => a - b)[42]; malinger = []; if (m > .0215 && Math.min(tetthet, devicePixelRatio || 1) > 1) { tetthet = Math.max(1, Math.min(tetthet, devicePixelRatio || 1) - .35); storrelse(); } }

  /* ---------- Hvor alt står akkurat nå ---------- */
  function ting() {
    const l = [], h = r.h, sin = Math.sin, leg = (n, m, d, mer) => l.push({ n, m, d, ...mer }), hs = .62 * S; {
      const fart = Math.hypot(h.vx, h.vz), g = h.gaa * 3.1, u = h.paa && !h.bil ? Math.min(1, fart / 4) : 0, luft = !h.paa && !h.vann, vink = h.stille > 2.5 && h.stille % 7 < 2.6, sv = h.bil ? 0 : sin(g) * .8 * u, pust = 1 + sin(tid * 2.6) * .018 + (luft ? Math.max(-.1, Math.min(.14, h.vy * .012)) : 0) + (h.promp ? .1 : 0), y = h.y - h.loft * -1 + (u ? Math.abs(sin(g)) * .07 : 0);
      if (dist > 2.1) leg("helt", p(h.x, y, h.z, h.a + (h.au ? sin(h.au * 24) * .3 : 0), hs / Math.sqrt(pust), h.vann ? .2 : -.05 * u, sin(g) * .07 * u, hs * pust), [null, luft ? drei([-3, 7, 1], -.5) : drei([-3, 7, 1], sv), luft ? drei([4, 7, 1], .7) : drei([4, 7, 1], -sv), drei([-9, 9, 0], -sv * .8, luft ? 1 : vink ? 2.2 + sin(tid * 11) * .45 : 0), drei([9, 9, 0], sv * .8, luft || vink && h.stille > 9 ? -1 : 0), r.krone ? undefined : null].map((d, i) => i === 0 ? undefined : d));
    }
    { const b = r.bil, hj = drei([0, 5.5, 6.5], -b.hjul / .5), hk = drei([0, 5.5, 38.5], -b.hjul / .5), m = Tegn3d.gang(p(b.x, b.y - b.loft * -1 + (b.fart ? Math.abs(sin(b.hjul * 3)) * .04 : 0), b.z, b.a, .66 * S), p(0, 0, -21)); leg("dobil", m, [undefined, hj, hj, hk, hk], { r: 4, slor: foranKamera(b, "slor") }); }
    leg("utedo", p(DO.x - 1.875, 7, DO.z, 0, S), null, { r: 12 });
    for (const d of r.dyr) {
      const g = d.gaa * 3.2, gaar = d.mal ? 1 : 0, glad = d.glad ? Math.abs(sin(d.glad * 12)) * .5 : 0, s = .56 * S, y = d.y - d.loft * -1 + glad; if (Math.hypot(d.x - h.x, d.z - h.z) > 60 || foranKamera(d)) continue;
      if (d.slag === "ku" || d.slag === "enhjorning") { const a = sin(g) * .5 * gaar, m = Tegn3d.gang(p(d.x, y, d.z, d.a, s), p(0, 0, -13)); leg(d.slag, m, [undefined, drei([-4, 11, 4], a), drei([5, 11, 4], -a), drei([-4, 11, 22], -a), drei([5, 11, 22], a), drei([0, 20, 1], gaar ? sin(g) * .05 : d.vent > 1.5 && !d.glad && d.vent % 5 < 3 ? -.5 + sin(tid * 5) * .06 : 0)]); }
      else if (d.slag === "hare") { const hop = Math.abs(sin(g * .8)) * gaar; leg("hare", p(d.x, y + hop * .4, d.z, d.a, s, hop * .15), [undefined, drei([-3, 2, 1], -hop * .7), drei([2, 2, 1], -hop * .7), drei([0, 16, -1], hop * -.5 + sin(tid * 3 + d.x) * .05)]); }
      else { const a = sin(g * 2) * .6 * gaar, v = d.glad ? sin(d.glad * 40) * .7 : 0; leg("hone", p(d.x, y, d.z, d.a, s, !gaar && d.vent % 3 < 1.2 ? -.45 * Math.abs(sin(tid * 6)) : 0), [undefined, drei([-2, 5, 2], a), drei([2, 5, 2], -a), drei([-5, 11, 2], 0, -v), drei([5, 11, 2], 0, v)]); }
    }
    for (const b of r.basiller) if (!b.borte && !foranKamera(b)) { const a = sin(b.gaa * 6) * .6; leg(["", "basill", "basill2", "basill3"][b.t], p(b.x, b.y, b.z, b.a, .6 * S, 0, sin(tid * 5 + b.x) * .08, (.6 + sin(tid * 7 + b.x) * .03) * S), [undefined, drei([-3, 4, 0], a), drei([3, 4, 0], -a)]); }
    for (const q of r.hauger) { const u = Math.min(1, (r.t - q.t) * 4); leg("haug" + q.slag, p(q.x, q.y, q.z, q.x * 7, (q.slag === "ku" ? .75 : .85) * S * u), null, { r: 1 }); }
    for (const m of r.mais) if (!m.tatt) leg("mais", p(m.x, m.y + .25 + sin(tid * 2.4 + m.x) * .1, m.z, tid * 1.6, .95 * S), null, { r: 1 });
    for (const q of r.planter) { if (!q.gjodslet) leg("spire", p(q.x, q.y, q.z, 0, .8 * S), null, { r: 1 }); else { const u = .35 + .65 * q.g, moden = q.g === 1; leg(moden ? "baer" : "baerliten", p(q.x, q.y, q.z, q.x, (.8 + (moden ? sin(tid * 3 + q.x + q.z) * .02 : 0)) * u * S), null, { r: 1 }); } }
    if (r.taarnferdig()) { leg("flagg", p(TAARN.x + 3, 15.6, TAARN.z + 5.5, 0, S), [undefined, drei([0, 18, 0], sin(tid * 3) * .2, sin(tid * 2.3) * .06)], { r: 4 }); const u = 1 + sin(tid * 4) * .06; leg("prompesky", p(TAARN.x + 3, 7, TAARN.z + 3, tid * .4, S * u, 0, 0, S * (2 - u)), null, { r: 2 }); }
    const m = r.maal(); if (m && Math.hypot(m.x - h.x, m.z - h.z) > 1.2) { if (!foranKamera({ x: m.x, y: m.y + 1, z: m.z, r: .6 }, 5.5)) leg("pil", p(m.x, m.y + 1 + Math.abs(sin(tid * 3)) * .5, m.z, tid * 1.5, .8 * S), null, { lys: true, r: 2 }); const d = Math.hypot(m.x - h.x, m.z - h.z); if (d > 9 && !h.vann) { const a = Math.atan2(-(m.x - h.x), -(m.z - h.z)), n = (h.bil ? 3 : 1.7) + (tid * 1.3 % 1) * .5, x = h.x - sin(a) * n, z = h.z - Math.cos(a) * n; leg("gulvpil", p(x, r.topp(x, z, h.y + 3) + .06, z, a, .85 * S), null, { lys: true, r: 1 }); } }
    if (r.kan() === "bygg" && r.lager.some(n => n)) { const f = r.byggested(); if (f) leg("ramme", p(f.x + .5, f.y + .5, f.z + .5, 0, (1.01 + sin(tid * 5) * .02) * S), null, { lys: true, r: 1 }); if (f) { const e = l[l.length - 1]; e.m = Tegn3d.gang(e.m, p(-4, -4, -4)); } }
    leg("skyer", p(48 + (tid * .5 % 120) - 60, 38, 48, 0, 1.6), null, { lys: true, alltid: true, tone: [.95, .98, 1, .25] }); return l;
  }

  /* ---------- Tavla øverst og knappene ---------- */
  function tavle() {
    const h = r.kan(), n = r.mais.filter(m => m.tatt).length, ny = [h, r.valgt, r.lager, n, h === "bygg" && !!r.byggested()].join(); if (ny === vist) return; vist = ny; const g = $("#v-gjor"); g.innerHTML = svg(HANDLING[h]()); g.dataset.hva = h; g.setAttribute("aria-label", { bygg: "Sett ned en kloss", taarn: "Bygg på tårnet", aaker: "Gi jordbærene bæsj", kjor: "Kjør dobilen", ut: "Gå ut av dobilen" }[h]); $("#v-plump").hidden = h === "ut";
    const l = $("#lager"); if (!l.children.length) l.innerHTML = KUBER.map((k, i) => `<button data-i="${i}">${svg(k)}<b></b></button>`).join("") + `<span id="v-mais">${svg(MAIS)}<b></b></span>`; KUBER.forEach((_, i) => { const b = l.children[i]; b.hidden = !r.lager[i] && i !== r.valgt; b.classList.toggle("valgt", i === r.valgt); b.lastChild.textContent = r.lager[i]; b.setAttribute("aria-label", `Bæsj fra ${["ku", "hare", "høne", "enhjørning"][i]}: ${r.lager[i]}`); }); $("#v-mais b").textContent = n; $("#v-mais").hidden = !n;
  }
  const sprett = e => { e.classList.remove("full"); void e.offsetWidth; e.classList.add("full"); };
  function visSpak() { const s = $("#spak"); s.classList.toggle("nede", spak.id !== null); if (spak.id !== null) { s.style.left = spak.x + "px"; s.style.top = spak.y + "px"; } else s.style.left = s.style.top = ""; s.firstElementChild.style.transform = `translate(${spak.dx * 38}%, ${spak.dy * 38}%)`; }

  /* ---------- Lyd og småbiter ---------- */
  function stro(farger, x, y, z, antall, { fart = 2.5, opp = 2, g = 9, liv = .7, s = .16, ds = 0 } = {}) { for (let i = 0; i < antall && biter.length < 380; i++) { const a = Math.random() * 6.28, f = fart * (.3 + Math.random() * .7); biter.push({ x, y, z, vx: Math.cos(a) * f, vz: Math.sin(a) * f, vy: opp * (.5 + Math.random() * .8), g, liv: liv * (.6 + Math.random() * .6), s: s * (.6 + Math.random() * .7), ds, c: hx(farger[i % farger.length]) }); } }
  const GRONN = ["#d3e079", "#c2d45e", "#e4f27a"], DYRELYD = {
    ku() { Lyd.tone(165, 118, .85, { type: "sawtooth", styrke: .1, inn: .12 }); Lyd.tone(168, 121, .85, { type: "triangle", styrke: .22, inn: .12 }); }, hare() { Lyd.tone(980, 1350, .08, { styrke: .14 }); Lyd.tone(1050, 1500, .08, { styrke: .14, om: .12 }); },
    hone() { [0, .13, .26].forEach((o, i) => Lyd.tone(i === 2 ? 620 : 480, i === 2 ? 820 : 430, i === 2 ? .2 : .07, { type: "triangle", styrke: .2, om: o })); }, enhjorning() { [1047, 1319, 1568, 2093].forEach((f, i) => Lyd.tone(f, f, .3, { styrke: .1, om: i * .07 })); },
  };
  function skjer({ hva, x, y, z, mer }) {
    const naer = Math.hypot(x - r.h.x, z - r.h.z) < 13;
    if (hva === "kloss") { Lyd.plopp(190 + (mer % 7) * 26); stro([FARGE[r.valgt]], x, y, z, 5, { fart: 2, opp: 1.5, s: .13 }); } else if (hva === "sug") { Lyd.tone(180, 620, .16, { styrke: .3 }); Lyd.sus(500, 1600, .14, { styrke: .16 }); const i = BYGG.indexOf(mer); stro([i >= 0 ? FARGE[i] : mer === K.stamme ? "#8d6338" : "#4fa64c"], x, y, z, 10, { opp: 3 }); } else if (hva === "plump") Lyd.tone(140, 260, .1, { styrke: .25 });
    else if (hva === "promp") { Lyd.promp(.32 + Math.random() * .15, 1 + Math.random() * .3); stro(GRONN, x, y, z, 10, { fart: 1.8, opp: -1, g: -1, s: .26, ds: 1.2 }); } else if (hva === "sprett") { Lyd.sprett(); stro(GRONN, x, y, z, 22, { fart: 3.4, opp: 2.5, g: 0, s: .34, ds: 1 }); }
    else if (hva === "samlet") { Lyd.plopp(300); Lyd.plopp(430, .07); stro([FARGE[SLAG.indexOf(mer)]], x, y, z, 9, { opp: 4 }); vist = ""; tavle(); sprett($("#lager").children[SLAG.indexOf(mer)]); } else if (hva === "lyd") { DYRELYD[mer](); stro(["#ff6f91", "#ff9db4"], x, y, z, 7, { fart: 1, opp: 1.8, g: -.5, s: .2, liv: 1 }); }
    else if (hva === "baesjet") { if (!naer) return; Lyd.promp(.3, 1.3); stro(GRONN, x, y, z, 6, { fart: 1, opp: 1, g: -1, s: .2, ds: 1 }); } else if (hva === "mais") { Lyd.mais(r.mais.filter(m => m.tatt).length - 1); stro(["#ffd23f", "#fff0a0"], x, y, z, 12, { fart: 3, opp: 4 }); vist = ""; tavle(); sprett($("#v-mais")); }
    else if (hva === "krone") { Lyd.jubel(); stro(Modeller.RAD, x, y + 1, z, 60, { fart: 5, opp: 8, liv: 1.4, s: .2 }); } else if (hva === "taarnferdig" || hva === "aakerferdig") { Lyd.jubel(); stro(Modeller.RAD, x, y, z, 70, { fart: 6, opp: 9, liv: 1.6, s: .24 }); }
    else if (hva === "gjodsle") { Lyd.plopp(240 + Math.random() * 80); stro(["#8a5530", "#6b3f22"], x, y, z, 7, { fart: 1.4, opp: 3 }); } else if (hva === "moden") { if (naer) Lyd.tone(700, 1100, .1, { styrke: .12 }); stro(["#e8283c", "#57b552"], x, y, z, 5, { opp: 3 }); } else if (hva === "nam") { Lyd.sus(900, 500, .09, { styrke: .3 }); Lyd.sus(800, 420, .09, { styrke: .3, om: .14 }); Lyd.tone(520, 780, .14, { type: "triangle", styrke: .2, om: .2 }); stro(["#e8283c"], x, y, z, 7, { opp: 3 }); }
    else if (hva === "klem") { Lyd.klem(); stro([["", "#7ccf3f", "#f06a9c", "#6fa8f2"][mer]], x, y, z, 16, { fart: 3.5, opp: 3 }); } else if (hva === "tut") { Lyd.tone(330, 326, .28, { type: "square", styrke: .09 }); Lyd.tone(415, 410, .28, { type: "square", styrke: .09 }); } else if (hva === "kjor") { Lyd.plopp(200); Lyd.promp(.6, .8, .1); stro(GRONN, x, y, z, 12, { s: .3, g: -.5, ds: 1 }); } else if (hva === "ut") Lyd.plopp(360);
    else if (hva === "plask") { Lyd.plask(); stro(["#7fdcea", "#ffffff", "#49bfe0"], x, 5, z, 18, { fart: 3, opp: 5 }); } else if (hva === "tom") { Lyd.dunk(); const g = $("#lager"); g.classList.remove("rister"); void g.offsetWidth; g.classList.add("rister"); } else if (hva === "au" && r.h.bil) return; else Lyd[hva]?.();
  }

  /* ---------- Fingre, mus og taster. Venstre halvdel går, resten snur på kameraet, og et kort trykk tar på det som er der ---------- */
  const flate = $("#apen");
  flate.addEventListener("pointerdown", e => {
    if (!gaar) return; Lyd.start(); const b = e.target.closest("button") || naerKnapp("#v-styring", e); if (b) { if (b.dataset.k) { e.preventDefault(); knapper.set(e.pointerId, b.dataset.k); b.classList.add("nede"); } else if (b.dataset.i) { r.valgt = +b.dataset.i; r.lagre = true; Lyd.plopp(340); } return; }
    e.preventDefault(); document.activeElement?.blur?.(); const f = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }; setTimeout(() => { if (gaar && dra.get(e.pointerId) === f && stille(f)) f.brukt = trykk(f, true); }, 320); if (e.pointerType !== "mouse" && spak.id === null && e.clientX < innerWidth * .45) { Object.assign(spak, { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); f.gaar = true; visSpak(); } dra.set(e.pointerId, f);
  });
  addEventListener("pointermove", e => {
    const f = dra.get(e.pointerId); if (!f || !gaar) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY;
    if (spak.id === e.pointerId) { const m = Math.max(40, Math.min(70, innerHeight * .085)); let x = (f.x - spak.x) / m, y = (f.y - spak.y) / m; const l = Math.hypot(x, y); if (l > 1) { spak.x += (x - x / l) * m; spak.y += (y - y / l) * m; x /= l; y /= l; } spak.dx = l < .15 ? 0 : x; spak.dy = l < .15 ? 0 : y; return visSpak(); }
    if (Math.hypot(f.x - f.x0, f.y - f.y0) < 8 && !f.drar) return; f.drar = true; dratt = tid; const k = 3.4 / Math.min(innerWidth, 900); yaw -= dx * k; pitch = Math.max(-.12, Math.min(1.15, pitch + dy * k));
  });
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, e => {
    const k = knapper.get(e.pointerId); if (k) { knapper.delete(e.pointerId); if (![...knapper.values()].includes(k)) $(`#v-styring [data-k="${k}"]`).classList.remove("nede"); } const f = dra.get(e.pointerId); dra.delete(e.pointerId); if (spak.id === e.pointerId) { spak.id = null; spak.dx = spak.dy = 0; visSpak(); }
    if (f && gaar && n === "pointerup" && !f.brukt && performance.now() - f.t < 320 && stille(f)) trykk(f, f.gaar);      // gåfingeren koser, men bygger ikke
  });
  const stille = f => Math.hypot(f.x - f.x0, f.y - f.y0) < 14, trykk = (f, bareDyr) => r.trykk(syn, Tegn3d.straale(f.x / innerWidth, f.y / innerHeight), bareDyr);
  flate.addEventListener("wheel", e => { avst = Math.max(5, Math.min(18, avst + e.deltaY * .01)); }, { passive: true });
  const TASTER = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "KeyE", "Enter", "KeyQ", "Backspace"];
  addEventListener("keydown", e => { if (!gaar) return; const n = ["Digit1", "Digit2", "Digit3", "Digit4"].indexOf(e.code); if (n >= 0 && r.lager[n]) { r.valgt = n; return; } if (!TASTER.includes(e.code) || (e.code === "Enter" && e.target.closest?.(".hjemknapp"))) return; e.preventDefault(); Lyd.start(); taster.add(e.code); }); addEventListener("keyup", e => taster.delete(e.code));
  addEventListener("blur", () => gaar && slipp()); addEventListener("resize", () => gaar && storrelse()); addEventListener("pagehide", () => gaar && lagre());
  return { start, stopp, slipp, nullstill, vekk() { sist = 0; if (gaar) lagre(); }, get r() { return r; }, get gaar() { return gaar; }, get tetthet() { return tetthet; }, kamera(y, v, a) { yaw = y; pitch = v; if (a) avst = dist = a; dratt = tid + 1e6; kikk = null; } };
})();
