/* ============================================================
   Reglene i spillet: gå, hoppe, svømme, basiller, mais og mål.
   Ingenting her tegner eller lager lyd. Det som skjer, legges i hendelser.
   Ingen kan tape: faller helten i vannet, løfter en boble ham opp igjen.
   ============================================================ */

const FART = 340, TYNGDE = 2300, HOPP = 900, PROMPEHOPP = 780;
const mark = f => /^(mark|skog|orken)_/.test(f.type), bakke = f => mark(f) || f.type.startsWith("luft");
const mot = (a, b, d) => a < b ? Math.min(b, a + d) : Math.max(b, a - d);

class Verden {
  constructor(bane) {
    Object.assign(this, bane); this.t = 0; this.hendelser = []; this.maisTatt = 0; this.maisAlle = this.mais.length;
    this.h = { x: bane.start.x, y: bane.start.y, vx: 0, vy: 0, retn: 1, paa: null, ekstra: 1, coyote: 0, buffer: 0, au: 0, landT: 0, prompT: 0, gaa: 0, stille: 0, kutt: true, trygg: { x: bane.start.x, y: bane.start.y } };
    this.fase = "inn"; this.faseT = 0; this.forrige = false;
  }
  si(hva, x = this.h.x, y = this.h.y - 60) { this.hendelser.push({ hva, x, y }); }

  steg(dt, inn) {
    this.t += dt; this.faseT += dt; const h = this.h, trykk = inn.hopp && !this.forrige, dykk = inn.ned && !this.forrigeNed; this.forrige = inn.hopp; this.forrigeNed = inn.ned;
    h.landT = Math.max(0, h.landT - dt); h.prompT = Math.max(0, h.prompT - dt); h.au = Math.max(0, h.au - dt);
    for (const b of this.basiller) if (!b.borte) b.x = b.x0 + Math.sin(this.t * 55 / Math.max(30, b.vandre) + b.x0) * b.vandre;
    for (const g of this.gjedder) { const f = this.t * g.fart / g.vandre + g.x0; g.x = g.x0 + Math.sin(f) * g.vandre; g.retn = Math.cos(f) > 0 ? 1 : -1; }
    for (const f of this.fugler) { const u = this.t * f.fart / f.vandre + f.x0; f.x = f.x0 + Math.sin(u) * f.vandre; f.retn = Math.cos(u) > 0 ? 1 : -1; f.dukk = Math.max(0, (f.dukk || 0) - dt); f.y = f.y0 + Math.sin(this.t * 1.7 + f.x0) * 12 + Math.sin(f.dukk / 1.2 * Math.PI) * 90; }
    for (const f of this.flater) if (f.bev) {        // det som flyr, tar med seg den som står på
      const { x, y, dx, dy, tid } = f.bev, u = this.t * 6.283 / tid + x, nx = x + Math.sin(u) * dx, ny = y + Math.sin(u) * dy; if (h.paa === f && this.fase === "spill") { h.x += nx - f.x; h.y += ny - f.y; } f.x = nx; f.y = ny;
    }
    if (this.fase === "inn") {                       // helten spretter ut av røret
      const u = Math.min(1, this.faseT / .7), hav = this.verden === "hav";
      if (this.faseT - dt <= 0) this.si("ut", 200, this.start.y - 80);
      h.x = 120 + (this.start.x - 120) * u; h.y = this.start.y - (hav ? 0 : 50 * (1 - u) + Math.sin(u * Math.PI) * 60); h.vx = 200;
      if (u === 1) { this.fase = "spill"; h.vy = 0; } return;
    }
    if (this.fase === "boble") {                     // løftes tilbake til trygg grunn
      const u = Math.min(1, this.faseT / 1.5), e = u * u * (3 - 2 * u); h.x = this.fra.x + (h.trygg.x - this.fra.x) * e; h.y = this.fra.y + (h.trygg.y - 60 - this.fra.y) * e - Math.sin(u * Math.PI) * 190; h.vx = h.vy = 0;
      if (u === 1) { this.fase = "spill"; h.au = .8; h.ekstra = 1; this.si("sprekk"); } return;
    }
    if (this.fase === "mal") {                       // hopper i do
      const u = Math.min(1, this.faseT / .75), m = this.mal; h.x = this.fra.x + (m.x - 6 - this.fra.x) * u; h.y = this.fra.y + (m.y - 72 - this.fra.y) * u - Math.sin(u * Math.PI) * 150;
      if (u === 1 && !this.skylt) { this.skylt = true; this.si("skyll", m.x, m.y - 90); }
      if (this.faseT > 2.3 && !this.ferdig) { this.ferdig = true; this.si("ferdig"); } return;
    }
    const v = h.au > .75 ? 0 : (inn.h ? 1 : 0) - (inn.v ? 1 : 0); if (v) { h.retn = v; h.stille = 0; } else h.stille += dt;
    this.verden === "hav" ? this.svom(dt, v, (inn.ned ? 1 : 0) - (inn.hopp ? 1 : 0), trykk, dykk) : this.lop(dt, v, inn.hopp, trykk);
    this.mott();
  }

  /* Er helten i en prompevind? Da løftes den sakte oppover */
  iVind(y) { const h = this.h, w = this.vinder.find(w => Math.abs(h.x - w.x) < w.b / 2 && y > w.topp && y < w.bunn); if (w && !this.blaser) this.si("vind", w.x, y); this.blaser = !!w; return w; }

  lop(dt, v, holder, trykk) {
    const h = this.h; h.vx = mot(h.vx, v * FART, (h.paa ? 2600 : 1900) * dt * (h.au > .75 ? .3 : 1)); h.gaa += Math.abs(h.vx) * dt;
    h.coyote = h.paa ? .13 : Math.max(0, h.coyote - dt); h.buffer = trykk ? .15 : Math.max(0, h.buffer - dt);
    if (h.buffer > 0 && h.coyote > 0) { h.vy = -HOPP; h.paa = null; h.coyote = h.buffer = 0; h.kutt = true; this.si("hopp"); }
    else if (trykk && !h.paa && h.ekstra > 0) { h.vy = -PROMPEHOPP; h.ekstra--; h.buffer = 0; h.prompT = .28; h.kutt = false; this.si("promp", h.x - h.retn * 30, h.y - 10); }
    h.vy += (h.vy < 0 && !holder && h.kutt ? 4300 : TYNGDE) * dt; h.vy = Math.min(h.vy, holder ? 480 : 900);
    if (this.iVind(h.y - 30)) { if (h.vy > -520) h.vy = Math.max(-520, h.vy - 4700 * dt); h.kutt = false; h.ekstra = 1; }
    // bortover: markkanten er en vegg, men den som nesten nådde opp, får hjelp det siste stykket
    const for_x = h.x; h.x = Math.max(60, Math.min(this.lengde - 60, h.x + h.vx * dt));
    for (const f of this.flater) if (mark(f) && h.y > f.y + 4 && h.x > f.x - 34 && h.x < f.x + f.b + 34) {
      if (h.y < f.y + 74 && h.vy > -200 && v) { h.y = f.y; h.vy = 0; h.x = Math.max(f.x + 4, Math.min(f.x + f.b - 4, h.x)); break; }
      h.x = for_x <= f.x + f.b / 2 ? f.x - 34 : f.x + f.b + 34; h.vx = 0;
    }
    const for_y = h.y, sto = h.paa, fart = h.vy; h.y += h.vy * dt; h.paa = null;
    if (h.vy >= 0) for (const f of this.flater) if (for_y <= f.y + 3 && h.y >= f.y && h.x > f.x - 24 && h.x < f.x + f.b + 24) { h.y = f.y; h.vy = 0; h.paa = f; }
    if (h.paa) {
      if (!sto && fart > 260) { h.landT = .13; this.si("land", h.x, h.y); } h.ekstra = 1;
      const f = h.paa; if (bakke(f)) h.trygg = { x: Math.max(f.x + 60, Math.min(f.x + f.b - 60, h.x)), y: f.y };      // aldri helt ute på kanten
    }
    for (const s of this.skyer) { s.trykk = Math.max(0, (s.trykk || 0) - dt * 3); if (h.vy > 0 && Math.abs(h.x - s.x) < 84 && h.y > s.y - 34 && for_y < s.y + 12) { h.vy = -1270; h.paa = null; h.kutt = false; h.ekstra = 1; s.trykk = 1; h.prompT = .3; this.si("sprett", s.x, s.y); } }
    if (h.y > 800) { this.si("plask", h.x, 750); this.fra = { x: h.x, y: h.y }; this.fase = "boble"; this.faseT = 0; h.paa = null; }
  }

  svom(dt, v, loddrett, trykk, dykk) {      // loddrett: -1 er opp, 1 er ned, og 0 synker sakte
    const h = this.h, b = Math.exp(-2.4 * dt); h.vx = (h.vx + v * 900 * dt) * b; h.vy = (h.vy + (loddrett ? loddrett * 960 : 260) * dt) * b; if (this.iVind(h.y)) h.vy -= 1500 * dt; h.gaa += (60 + Math.hypot(h.vx, h.vy) * .8) * dt; h.paa = null;
    if (trykk || dykk) { h.vy += trykk ? -130 : 130; h.prompT = .2; this.si("svom", h.x - h.retn * 45, h.y); }
    const R = 44; h.x += h.vx * dt; h.y += h.vy * dt;     // y er midten av helten i havet
    if (h.x < 70) { h.x = 70; h.vx = 0; } if (h.x > this.lengde - 70) { h.x = this.lengde - 70; h.vx = 0; }
    if (h.y < 175) { h.y = 175; h.vy = 0; } if (h.y > 735) { h.y = 735; h.vy = 0; }
    for (const f of this.flater) {                          // myk kant rundt steinene, så helten glir langs dem
      const nx = Math.max(f.x + 20, Math.min(f.x + f.b - 20, h.x)), ny = Math.max(f.y + 12, Math.min(f.y + f.h - 12, h.y)); let dx = h.x - nx, dy = h.y - ny, d = Math.hypot(dx, dy);
      if (d >= R + 10) continue; if (d < .01) { dx = 0; dy = h.y < f.y + f.h / 2 ? -1 : 1; d = 1; h.y = dy < 0 ? f.y : f.y + f.h; }
      dx /= d; dy /= d; if (d > 1) { h.x = nx + dx * (R + 10); h.y = ny + dy * (R + 10); } const p = h.vx * dx + h.vy * dy; if (p < 0) { h.vx -= p * dx; h.vy -= p * dy; }
    }
  }

  mott() {
    const h = this.h, hav = this.verden === "hav", mx = h.x, my = hav ? h.y : h.y - 62;
    for (const m of this.mais) if (!m.tatt && Math.hypot(m.x - mx, m.y - my) < 78) { m.tatt = this.t; this.maisTatt++; this.si("mais", m.x, m.y); }
    for (const b of this.bobler) if (!b.borte && Math.hypot(b.x - mx, b.y - my) < 120) { b.borte = true; this.si("sprekk", b.x, b.y); this.si("latter", b.x, b.y); }
    for (const b of this.basiller) {
      if (b.borte) continue; const dx = mx - b.x, dy = my - (b.y - 46); if (Math.abs(dx) > 72 || Math.abs(dy) > 86) continue;
      if (h.vy > 20 && dy < -34) { b.borte = this.t; h.vy = hav ? -260 : -640; h.kutt = false; h.ekstra = 1; this.si("klem", b.x, b.y - 40); }
      else if (!h.au) this.dytt(dx);
    }
    for (const g of this.gjedder) if (!h.au && Math.abs(mx - g.x) < 190 && Math.abs(my - g.y) < 72) this.dytt(mx - g.x, my - g.y);
    for (const f of this.fugler) {                   // en måke er myk å lande på, men dytter den som kommer fra siden
      if (f.dukk > .3) continue; const dx = mx - f.x, dy = my - f.y; if (Math.abs(dx) > 96 || Math.abs(dy) > 92) continue;
      if (h.vy > 20 && dy < -20) { f.dukk = 1.2; h.vy = -900; h.kutt = false; h.ekstra = 1; h.paa = null; this.si("maake", f.x, f.y - 30); } else if (!h.au) this.dytt(dx);
    }
    if (Math.abs(mx - this.mal.x) < 78 && my > this.mal.y - 230 && my < this.mal.y + 10) { this.fase = "mal"; this.faseT = 0; this.fra = { x: h.x, y: h.y }; h.retn = 1; this.si("hopp"); }
  }
  dytt(dx, dy = -1) { const h = this.h; h.au = 1.3; h.vx = (dx < 0 ? -1 : 1) * 360; h.vy = this.verden === "hav" ? (dy < 0 ? -240 : 240) : -430; h.kutt = false; h.paa = null; this.si("au"); }
}
if (typeof module !== "undefined") module.exports = { Verden };
