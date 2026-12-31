/* ============================================================
   Tegner spillet på lerretet. Bildene ligger samlet i ark, og KART sier hvor hvert bilde er.
   ============================================================ */

const $ = s => document.querySelector(s);
const Ark = {}, PAPIR = "#fcf8ee", HIMMEL = { luft: "#8cd1ef", natt: "#354589" };      // over bildet på høye skjermer
async function hentArk() {
  await Promise.all(Object.keys(ARK).map(async n => { const b = new Image(); b.src = "bilder/" + ARK[n]; await b.decode().catch(() => new Promise((ok, nei) => { if (b.complete && b.naturalWidth) ok(); else { b.onload = ok; b.onerror = nei; } })); Ark[n] = b; }));
}
/* Tegner et bilde med ankerpunktet i (x, y) */
function bilde(c, navn, x, y, { sx = 1, sy = sx, rot = 0, a = 1 } = {}) {
  const k = KART[navn]; if (!k || a <= 0) return; const [ark, X, Y, B, H, ox, oy, s] = k, enkel = !rot && sx === 1 && sy === 1; if (a < 1) c.globalAlpha = a;
  if (enkel) c.drawImage(Ark[ark], X, Y, B, H, x + ox, y + oy, B / s, H / s);
  else { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(sx, sy); c.drawImage(Ark[ark], X, Y, B, H, ox, oy, B / s, H / s); c.restore(); }
  if (a < 1) c.globalAlpha = 1;
}
/* Et bilde som gjentas bortover. Bredden er én periode */
function rad(c, navn, forskyv, y, V) {
  const [ark, X, Y, B, H, , , s] = KART[navn], b = B / s; for (let x = -(((forskyv % b) + b) % b); x < V.b; x += b) c.drawImage(Ark[ark], X, Y, B, H, x, y, b + .6, H / s);
}

const helteBilde = (v, h) => {
  const t = v.t; if (v.fase === "boble") return "fall"; if (v.fase === "inn") return v.verden === "hav" ? "svom" + Math.floor(t * 12) % 6 : "hopp"; if (v.fase === "mal") return v.faseT < .5 ? "hopp" : "jubel0";
  if (h.au > .75) return "au"; if (v.verden === "hav") return "svom" + Math.floor(h.gaa / 26) % 6;
  if (h.prompT > 0) return "promp"; if (!h.paa) return h.vy < 60 ? "hopp" : "fall"; if (h.landT > 0) return "land";
  if (Math.abs(h.vx) > 30) return "gaa" + Math.floor(h.gaa / 24) % 8; if (h.stille > 6 && h.stille % 6 < 1.2) return "jubel" + Math.floor(t * 5) % 2;
  return t % 3.4 < .13 ? "blunk" : "staa" + Math.floor(t * 4) % 4;
};

/* Hvert sted har sine egne bilder. sprett er det bæsjen spretter på, og fugl er den som flyr */
const STED = { jord: { bak: "jord", bunn: "jord_vann", sprett: "sky", fugl: "fugl" }, skog: { bak: "skog", bunn: "skog_bunn", sprett: "sopp", fugl: "ugle" }, orken: { bak: "orken", bunn: "orken_bunn", sprett: "kamel", fugl: "gribb" }, gaard: { bak: "gaard", bunn: "gaard_bunn", sprett: "gris", fugl: "hone" } };
/* v er spillet, K er venstre kant av det vi ser, V er størrelsen på det vi ser */
function tegnVerden(c, v, K, V, korn = []) {
  const topp = V.h - 820, hav = v.verden === "hav", luft = v.verden === "luft" && (v.natt ? "natt" : "luft"), sted = STED[v.verden] || STED.jord, h = v.h, ser = (x, m = 260) => x > K - m && x < K + V.b + m, t = v.t; c.fillStyle = HIMMEL[luft] || PAPIR; c.fillRect(0, 0, V.b, V.h); c.save(); c.translate(0, topp);
  if (hav) { rad(c, "hav_fjern", K * .22, 0, V); for (let i = 0; i < 5; i++) { const p = V.b + 300, x = ((i * 397 - t * (22 + i * 5) - K * .4) % p + p) % p - 150; bilde(c, "fisk" + (i % 3 + 1), x, 210 + i * 83 + Math.sin(t * 1.4 + i * 2) * 14, { sx: .8 + i % 2 * .25 }); } rad(c, "hav_naer", K * .55, 420, V); }
  else if (luft) { rad(c, luft + "_fjern", K * .12, 0, V); rad(c, luft + "_naer", K * .4 + t * 9, 60, V); }
  else { rad(c, sted.bak + "_fjern", K * .15 + (sted.bak === "jord" ? t * 3 : 0), -40, V); rad(c, sted.bak + "_naer", K * .5, 0, V); }
  c.translate(-K, 0);
  for (const w of v.vinder) if (ser(w.x)) {          // vinden tegnes som prompeskyer, eller bobler i havet, som stiger
    const h = Math.min(w.bunn, 800) - w.topp + 70, n = Math.round(h / 46); for (let i = 0; i < n; i++) { const u = (i / n + t * 330 / h) % 1, y = w.topp - 70 + h * (1 - u), s = Math.sin(i * 2.4 + t * 2.2); bilde(c, hav ? "boble_liten" : "damp", w.x + s * w.b * .32, y, { sx: (hav ? .7 : 1.15) + (i % 3) * .3, rot: i + t, a: Math.min(1, u * 6, (1 - u) * 3) * (hav ? .5 : .8) }); }
    if (!hav) bilde(c, "sky", w.x, 742 + Math.sin(t * 9) * 3, { sx: 1.5 + Math.sin(t * 11) * .04 });
  }
  for (const f of v.flater) if (ser(f.x + f.b / 2, 520)) { if (mark(f)) for (const ned of [224, 112]) if (f.y < 712 - ned) bilde(c, f.type, f.x + f.b / 2, f.y + ned); bilde(c, f.type === "dofly" ? "dofly" + [0, 1, 2, 1][Math.floor(t * 9 + f.bev.x) % 4] : f.type, f.x + f.b / 2, f.y); }
  const m = v.mal, ror = hav ? v.start.y : v.start.y - 88; if (ser(m.x)) bilde(c, "do", m.x, m.y + 6, v.skylt ? { rot: Math.sin(t * 38) * .03 * Math.max(0, 1 - (v.faseT - .75) / 1.2) } : {});
  for (const s of v.skyer) if (ser(s.x)) { const p = s.trykk || 0; if (sted.sprett === "sky") bilde(c, "sky", s.x, s.y + p * 16 + Math.sin(t * 2 + s.x) * 3, { sx: 1.12 + p * .25, sy: 1.12 - p * .4 }); else { const g = sted.sprett === "kamel" ? 100 : 48, sy = 1 - p * .3 + Math.sin(t * 2.4 + s.x) * .012; bilde(c, sted.sprett, s.x, s.y + g * (1 - sy), { sx: 1 + p * .16, sy }); } }
  for (const b of v.bobler) if (!b.borte && ser(b.x)) { const y = b.y + Math.sin(t * 1.3 + b.x) * 12; bilde(c, "mais_stor", b.x, y, { rot: Math.sin(t + b.x) * .2 }); bilde(c, "boble", b.x, y, { sx: 1 + Math.sin(t * 2.4 + b.x) * .025, sy: 1 - Math.sin(t * 2.4 + b.x) * .025 }); }
  for (const k of v.mais) if (ser(k.x)) { if (!k.tatt) bilde(c, "mais", k.x, k.y + Math.sin(t * 3 + k.x * .02) * 5, { rot: Math.sin(t * 2 + k.x) * .12 }); else { const u = (t - k.tatt) / .3; if (u < 1) bilde(c, "mais", k.x, k.y - u * 50, { sx: 1 + u * .5, a: 1 - u }); } }
  for (const b of v.basiller) if (ser(b.x)) {
    if (b.borte) { const u = (t - b.borte) / .35; if (u < 1) bilde(c, "basill" + b.type, b.x, b.y + 4, { sx: 1 + u * .5, sy: Math.max(.05, 1 - u * 1.1) }); }
    else { const s = Math.sin(t * 7 + b.x0); bilde(c, "basill" + b.type, b.x, b.y + 4 - Math.abs(s) * 7, { sx: 1 - s * .035, sy: 1 + s * .035, rot: Math.sin(t * 3.5 + b.x0) * .09 }); }
  }
  for (const g of v.gjedder) if (ser(g.x, 400)) bilde(c, "gjedde" + [0, 1, 2, 1][Math.floor(t * 6) % 4], g.x, g.y + Math.sin(t * 2) * 8, { sx: g.retn > 0 ? -1 : 1, sy: 1 });
  for (const f of v.fugler) if (ser(f.x)) bilde(c, sted.fugl + [0, 1, 2, 1][Math.floor(t * 8 + f.x0) % 4], f.x, f.y, { sx: f.retn > 0 ? -1 : 1, sy: 1, rot: f.dukk ? Math.sin(f.dukk * 14) * .14 : 0 });
  // helten
  if (!(v.fase === "mal" && v.faseT > .75)) {
    const n = helteBilde(v, h), blink = v.fase === "spill" && h.au > 0 && h.au < 1 && Math.floor(t * 12) % 2 ? .55 : 1, liten = v.fase === "mal" ? 1 - Math.max(0, v.faseT - .4) * 1.7 : v.fase === "inn" ? .45 + .55 * Math.min(1, v.faseT / .5) : 1;
    if (hav) bilde(c, n, h.x, h.y + (n.startsWith("svom") ? 0 : 78), { sx: h.retn * liten, sy: liten, rot: n.startsWith("svom") ? Math.max(-.6, Math.min(.6, h.vy * .0011)) * h.retn : 0, a: blink });
    else {
      let g = null; if (v.fase === "spill") for (const f of v.flater) if (h.x > f.x - 20 && h.x < f.x + f.b + 20 && f.y >= h.y - 4 && (g === null || f.y < g)) g = f.y;
      if (g !== null) { const d = Math.max(.25, 1 - (g - h.y) / 320); c.fillStyle = `rgba(58,34,24,${.3 * d})`; c.beginPath(); c.ellipse(h.x, g + 5, 58 * d, 9 * d, 0, 0, 7); c.fill(); }
      bilde(c, n, h.x, h.y + 6, { sx: h.retn * liten, sy: liten, rot: h.paa ? 0 : h.retn * Math.max(-.12, Math.min(.12, h.vy * .00014)), a: blink });
    }
    if (v.fase === "boble") bilde(c, "boble", h.x, h.y - 62, { sx: 1.05 + Math.sin(t * 6) * .03, sy: 1.05 - Math.sin(t * 6) * .03 });
  }
  if (ser(110, 300)) bilde(c, "ror", 92, ror);
  for (const k of korn) bilde(c, k.n, k.x, k.y, { sx: k.s, rot: k.r, a: Math.min(1, k.liv * 2.5) });
  c.translate(K, 0); if (luft) rad(c, luft + "_bunn", K * 1.05 + t * 10, 725, V); else if (!hav) rad(c, sted.bunn, K * 1.05 + (sted.bak === "jord" || sted.bak === "skog" ? t * 14 : 0), 735, V); c.restore();
}
