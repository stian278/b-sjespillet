/* ============================================================
   Figurene i den åpne verdenen, bygget av små klosser.
   Åtte små klosser er like lange som én stor. En figur ser mot -z og er delt i deler, så bein og hjul kan røre seg.
   ============================================================ */
const Modeller = (() => {
  const hx = c => typeof c === "number" ? c : parseInt(c.length === 4 ? [...c.slice(1)].map(a => a + a).join("") : c.slice(1), 16), H1 = Klosser.slump;
  const ton = (c, k) => { c = hx(c); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return f(c >> 16 & 255) << 16 | f(c >> 8 & 255) << 8 | f(c & 255); };
  /* Hjørnene på de seks sidene av en kloss, mot klokka sett utenfra: +x -x +y -y +z -z */
  const SIDER = [[[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]];
  const RETN = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], MORKT = [.42, .64, .83, 1];
  /* Hvor mørkt det er i hvert hjørne av en side, ut fra klossene som står inntil */
  const kroker = (full, x, y, z, d) => {
    const n = RETN[d], a = d >> 1, b = (a + 1) % 3, c = (a + 2) % 3, X = x + n[0], Y = y + n[1], Z = z + n[2];
    return SIDER[d].map(h => { const p = [0, 0, 0], q = [0, 0, 0]; p[b] = h[b] * 2 - 1; q[c] = h[c] * 2 - 1; const e = full(X + p[0], Y + p[1], Z + p[2]), f = full(X + q[0], Y + q[1], Z + q[2]), g = full(X + p[0] + q[0], Y + p[1] + q[1], Z + p[2] + q[2]); return MORKT[e && f ? 0 : 3 - e - f - g]; });
  };

  class Klump {
    constructor(pivot = [0, 0, 0]) { this.v = new Map(); this.pivot = pivot; }
    set(x, y, z, c, spill = .05, lys = 0) { x = Math.floor(x) + 512; y = Math.floor(y) + 512; z = Math.floor(z) + 512; const k = (y * 1024 + z) * 1024 + x; if (c === 0) return void this.v.delete(k); this.v.set(k, ton(c, 1 + (H1(x, y, z) - .5) * 2 * spill) + (lys ? 16777216 : 0)); }
    boks(x, y, z, w, h, d, c, sp, lys) { for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) this.set(x + i, y + j, z + k, c, sp, lys); return this; }
    ball(cx, cy, cz, rx, ry, rz, c, sp) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let z = Math.floor(cz - rz); z <= cz + rz; z++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2 <= 1) this.set(x, y, z, typeof c === "function" ? c(x, y, z) : c, sp); return this; }
    /* Bare sidene som synes blir med. Hvert punkt: x y z i små klosser, side, og farge med lys i kroken */
    form() {
      const full = (x, y, z) => this.v.has((y * 1024 + z) * 1024 + x) ? 1 : 0, p = [], f = [], ind = []; let n = 0;
      for (const [k, c] of this.v) { const x = k % 1024, z = Math.floor(k / 1024) % 1024, y = Math.floor(k / 1048576), lys = c >= 16777216; for (let d = 0; d < 6; d++) { const r = RETN[d]; if (full(x + r[0], y + r[1], z + r[2])) continue; const m = lys ? [1, 1, 1, 1] : kroker(full, x, y, z, d); SIDER[d].forEach((h, i) => { p.push(x - 512 + h[0], y - 512 + h[1], z - 512 + h[2], d + (lys ? 8 : 0)); f.push(c >> 16 & 255, c >> 8 & 255, c & 255, m[i] * 255); }); if (m[0] + m[2] < m[1] + m[3]) ind.push(n + 1, n + 2, n + 3, n + 1, n + 3, n); else ind.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; } }
      return { p: new Int16Array(p), f: new Uint8Array(f), ind: new Uint32Array(ind), pivot: this.pivot };
    }
  }

  const BRUN = "#8a5530", MORK = "#6b3f22", LYS = "#a56a3c", SVART = "#201a2b", RAD = ["#ff5d6c", "#ffa03c", "#ffe04a", "#5fcf6a", "#4aa8f0", "#a07be8"];
  const lag = {
    helt() {
      const k = new Klump(), bein = [-1, 1].map(s => { const l = s < 0 ? -5 : 2, b = new Klump([l + 2, 7, 1]); b.boks(l, 3, -1, 4, 5, 4, MORK); b.boks(l, 0, -1, 4, 4, 4, "#f7c52f", .03); b.boks(l, 0, -4, 4, 2, 3, "#f7c52f", .03); b.boks(l, 0, -4, 4, 1, 7, "#d99a1c", .03); return b; });
      for (const [y0, h, r, cx, cz] of [[6, 5, 9.4, 0, 0], [11, 4, 7.9, .4, .2], [15, 4, 6, -.3, .2], [19, 3, 4.1, .5, .2], [22, 2, 2.7, 1.2, 0], [24, 2, 1.6, 2.2, 0], [26, 1, .9, 3.4, 0]]) for (let j = 0; j < h; j++) { const rr = r - (j === 0 || j === h - 1 ? (h > 2 ? .95 : 0) : 0); for (let z = -11; z <= 11; z++) for (let i = -11; i <= 11; i++) if ((i + .5 - cx) ** 2 + (z + .5 - cz) ** 2 <= rr * rr) k.set(i, y0 + j, z, j === 0 ? MORK : j === h - 1 ? LYS : BRUN); }
      for (const s of [-1, 1]) { const e = s < 0 ? -6 : 1, b = s < 0 ? 2 : 1; k.boks(e, 10, -10, 5, 6, 3, "#ffffff", 0); k.boks(e + b, 11, -11, 2, 3, 2, SVART, 0); k.set(e + b, 13, -11, "#ffffff", 0); } k.boks(-3, 7, -10, 6, 2, 2, "#4a1f22", 0); k.boks(-1, 8, -11, 2, 1, 2, "#ffffff", 0);
      const v = new Klump([-9, 9, 0]).boks(-12, 8, -1, 3, 2, 2, BRUN).boks(-13, 6, -1, 2, 3, 2, BRUN), h = new Klump([9, 9, 0]).boks(9, 8, -1, 3, 2, 2, BRUN).boks(11, 6, -1, 2, 3, 2, BRUN);
      const krone = new Klump(); for (let i = -4; i < 6; i++) for (let z = -5; z < 5; z++) { const r = Math.hypot(i - .5, z + .5); if (r > 3.4 && r < 5.2) krone.boks(i, 19, z, 1, (i + z) % 3 ? 3 : 5, 1, "#ffd23f", .06, 1); }
      return [k, ...bein, v, h, krone];
    },
    ku(kropp = null, flekk = "#5a3a2c", hode = "#5a3a2c", mule = "#f2a9a4", hov = "#4b3a38") {
      const k = new Klump(), farge = kropp || ((i, j, z) => Math.sin(i * .45 + j * .3 + 1) + Math.cos(z * .5 + i * .2 + j * .4) > .75 ? flekk : "#fbf6ec"), lys = kropp ? kropp(0, 0, 0) : "#fbf6ec", bein = [[-6, 2], [3, 2], [-6, 20], [3, 20]].map(([a, b]) => new Klump([a + 2, 11, b + 2]).boks(a, 3, b, 4, 8, 4, lys, .03).boks(a, 0, b, 4, 3, 4, hov));
      for (let j = 0; j < 13; j++) for (let z = 0; z < 26; z++) for (let i = -8; i < 8; i++) if (!((i === -8 || i === 7) && (j === 0 || j === 12))) k.set(i, j + 10, z, farge(i, j, z), .03);
      const h = new Klump([0, 20, 1]); for (let j = 0; j < 10; j++) for (let z = -9; z < 1; z++) for (let i = -5; i < 5; i++) h.set(i, j + 17, z, i > -2 && i < 1 ? lys : hode, .03); h.boks(-6, 15, -13, 12, 6, 5, mule, .02); h.boks(-4, 17, -14, 2, 2, 1, "#a8544f", 0); h.boks(2, 17, -14, 2, 2, 1, "#a8544f", 0);
      for (const e of [-6, 3]) { h.boks(e, 22, -10, 3, 4, 2, "#ffffff", 0); h.boks(e + (e < 0 ? 1 : 0), 22, -11, 2, 3, 1, SVART, 0); }
      if (!kropp) { h.boks(-9, 23, -6, 4, 2, 3, hode).boks(5, 23, -6, 4, 2, 3, hode).boks(-5, 27, -5, 2, 3, 2, "#e9d9b0").boks(3, 27, -5, 2, 3, 2, "#e9d9b0"); k.boks(-1, 14, 26, 2, 8, 1, lys).boks(-1, 11, 26, 2, 4, 2, hode); }
      return [k, ...bein, h];
    },
    enhjorning() {
      const l = lag.ku(() => "#fff3fa", "#fff3fa", "#fff3fa", "#ffc4dd", "#c79be8"), [k, , , , , h] = l; h.boks(-5, 27, -4, 3, 3, 2, "#fff3fa").boks(2, 27, -4, 3, 3, 2, "#fff3fa"); for (let i = 0; i < 9; i++) h.boks(-1 + (i > 5 ? .5 : 0), 27 + i, -7 - (i >> 1), i > 5 ? 1 : 2, 1, i > 5 ? 1 : 2, i % 2 ? "#ffd23f" : "#fff0a0", 0, 1);
      RAD.forEach((c, i) => { h.boks(-2, 28 - i * 2, 0 + (i >> 1), 4, 2, 3, c); k.boks(-3 + i, 11 + (i % 2), 26, 1, 10 - (i % 2), 3, c); }); return l;
    },
    hare() {
      const c = "#c08a52", k = new Klump().ball(0, 6, 4, 5, 5.5, 6, c).ball(0, 12, -2, 4.4, 4.2, 4.2, c).ball(0, 5, 10, 2.4, 2.4, 2, "#ffffff"), o = new Klump([0, 16, -1]).boks(-3, 16, -2, 2, 9, 2, c).boks(1, 16, -2, 2, 9, 2, c).boks(-3, 17, -3, 2, 6, 1, "#f0b7a6", 0).boks(1, 17, -3, 2, 6, 1, "#f0b7a6", 0);
      for (const e of [-4, 2]) { k.boks(e, 12, -7, 2, 3, 2, "#ffffff", 0); k.boks(e + (e < 0 ? 1 : 0), 12, -8, 1, 2, 1, SVART, 0); } k.boks(-1, 10, -8, 2, 1, 2, "#d9726b", 0).boks(-1, 8, -7, 2, 2, 1, "#ffffff", 0); return [k, new Klump([-3, 2, 1]).boks(-4, 0, -3, 3, 2, 6, c), new Klump([2, 2, 1]).boks(1, 0, -3, 3, 2, 6, c), o];
    },
    hone() {
      const k = new Klump().ball(0, 8, 2, 5, 4.6, 6, "#fffaf0", .04).ball(0, 14, -3, 3.2, 3.6, 3.2, "#fffaf0", .03).boks(-1, 17, -5, 2, 2, 5, "#e8382c").boks(-1, 13, -8, 2, 2, 2, "#f7a62a", 0).boks(-1, 11, -7, 2, 2, 1, "#e8382c"); for (let i = 0; i < 4; i++) k.boks(-2, 9 + i, 7 + (i >> 1), 4, 3, 2, "#e9dcc4");
      for (const e of [-4, 3]) k.boks(e, 14, -5, 1, 2, 2, SVART, 0); const v = [-6, 5].map(x => new Klump([x < 0 ? -5 : 5, 11, 2]).boks(x, 6, -1, 1, 5, 7, "#efe3cd")); return [k, new Klump([-2, 5, 2]).boks(-3, 0, 1, 1, 5, 1, "#f7a62a", 0).boks(-4, 0, -1, 3, 1, 3, "#f7a62a", 0), new Klump([2, 5, 2]).boks(2, 0, 1, 1, 5, 1, "#f7a62a", 0).boks(1, 0, -1, 3, 1, 3, "#f7a62a", 0), ...v];
    },
    basill(c = "#7ccf3f", en = false) {
      const m = ton(c, .72), k = new Klump().ball(0, 9, 0, 7, 6.5, 6, (a, b, z) => H1(a, b, z) > .35 ? c : ton(c, .82)); for (let i = 0; i < 46; i++) { const a = H1(i, 1, 2) * 6.28, b = H1(i, 5, 2) * 3; k.set(Math.round(Math.cos(a) * Math.sin(b) * 8), 9 + Math.round(Math.cos(b) * 7.5), Math.round(Math.sin(a) * Math.sin(b) * 7), m, 0); } k.boks(-5, 14, -1, 2, 5, 2, "#fff1c9").boks(3, 14, -1, 2, 5, 2, "#fff1c9");
      if (en) k.boks(-3, 8, -8, 6, 6, 3, "#ffffff", 0).boks(-1, 9, -9, 3, 3, 2, SVART, 0); else for (const e of [-5, 1]) k.boks(e, 9, -8, 4, 4, 3, "#ffffff", 0).boks(e + 1, 9, -9, 2, 2, 2, SVART, 0); k.boks(-3, 5, -7, 6, 2, 2, "#3d1a30", 0).set(-2, 6, -8, "#ffffff", 0); k.set(1, 6, -8, "#ffffff", 0);
      return [k, new Klump([-3, 4, 0]).boks(-4, 0, -1, 2, 4, 2, m), new Klump([3, 4, 0]).boks(2, 0, -1, 2, 4, 2, m)];
    },
    basill2: () => lag.basill("#f06a9c", true), basill3: () => lag.basill("#6fa8f2"),
    dobil() {
      const c = "#f0803c", hjul = []; for (const z of [6, 38]) for (const i of [-12, 9]) { const h = new Klump([0, 5.5, z + .5]); for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) if (a * a + b * b < 27) h.boks(i, 5 + a, z + b, 3, 1, 1, a * a + b * b < 6 ? (a && b ? "#d9c9a4" : "#f4ead2") : "#332d3a", 0); hjul.push(h); }
      const p = new Klump().boks(-10, 5, -4, 20, 10, 18, c, .03).boks(-10, 15, 3, 20, 11, 12, c, .03).boks(-8, 17, 2, 16, 7, 1, "#bfe9f5", .02).boks(-11, 17, 5, 1, 6, 7, "#bfe9f5", .02).boks(10, 17, 5, 1, 6, 7, "#bfe9f5", .02).boks(-10, 8, -5, 4, 4, 1, "#fff6c8", 0, 1).boks(6, 8, -5, 4, 4, 1, "#fff6c8", 0, 1).boks(-6, 6, -5, 12, 2, 1, "#ffffff", 0).boks(-11, 6, 15, 22, 3, 32, "#8d6338");
      for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) { const cx = q * 10 - 5, cz = 20 + r * 10; for (let j = 0; j < 8; j++) for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (a * a + b * b < 18) p.set(cx + a, 9 + j, cz + b, j === 6 ? "#c7ced8" : "#e8edf2", .02); for (const [y, rr] of [[17, 4], [19, 3], [21, 2], [23, 1]]) p.ball(cx, y, cz, rr, 1.6, rr, BRUN); } return [p, ...hjul];
    },
    utedo() {
      const p = new Klump(), w = 38, h = 46, d = 30, vegg = "#e35d4f", dor = "#58b368", m = w / 2; for (let j = 0; j < h; j++) for (let z = 0; z < d; z++) for (let i = 0; i < w; i++) if (i < 2 || i >= w - 2 || z < 2 || z >= d - 2) p.set(i, j, z, (z < 2 || z >= d - 2 ? i : z) % 5 === 0 ? ton(vegg, .78) : vegg);
      for (let q = 0; q <= 22; q++) for (let z = -5; z < d + 3; z++) for (const i of [w + 3 - q, -4 + q]) p.boks(i, h - 3 + q, z, 1, 3, 1, ton("#e9e1d0", (z + 5) % 6 === 0 ? .82 : 1), .03); for (const z of [0, d - 2]) for (let j = 0; j < 21; j++) for (let i = j; i < w - j; i++) p.boks(i, h + j - 2, z, 1, 1, 2, i % 5 === 0 ? ton(vegg, .78) : vegg);
      ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"].forEach((r, j) => [...r].forEach((b, i) => { if (b === "1") { p.set(m - 4 + i, h + 9 - j, 0, 0); p.set(m - 4 + i, h + 9 - j, 1, "#fff2b0", 0, 1); } }));
      p.boks(m - 11, 0, -1, 22, 42, 2, "#fff6e4", .02); for (let j = 0; j < 39; j++) for (let i = m - 9; i < m + 9; i++) for (let z = -1; z < 2; z++) p.set(i, j, z, 0); p.boks(m - 9, 0, 17, 18, 39, 1, "#3a2430", .1).boks(m - 9, 0, 2, 18, 1, 15, "#8d6338").boks(m - 6, 1, 10, 12, 8, 7, "#f4ead2").boks(m - 3, 9, 11, 6, 1, 4, SVART, 0).boks(m - 2, 27, 16, 4, 5, 1, "#ffe58a", 0, 1);
      for (let j = 0; j < 38; j++) for (let z = 0; z < 17; z++) p.boks(m - 11, j, -2 - z, 2, 1, 1, z % 6 === 0 ? ton(dor, .8) : dor, .04); p.boks(m - 9, 19, -16, 1, 3, 2, "#f7c52f", 0); return [p];
    },
    mais() { const p = new Klump(); ["0011100", "0111110", "1111111", "1111111", "1111111", "0111110", "0011100"].forEach((r, j) => [...r].forEach((b, i) => { if (b === "1") p.boks(i - 3, 6 - j, -1, 1, 1, 3, j < 2 ? "#fff0a0" : i < 2 ? "#ffe04a" : "#ffc820", 0, 1); })); return [p]; },
    baer(moden = true) { const p = new Klump().ball(0, 3, 0, 4.5, 2.6, 4.5, (a, b, c) => H1(a, b, c) > .5 ? "#3f9a45" : "#57b552"); if (moden) for (const [a, b, c] of [[-4, 2, -4], [2, 3, -5], [3, 2, 2], [-4, 4, 1], [0, 5, -2]]) { p.boks(a, b, c, 3, 2, 3, "#e8283c", .03).boks(a + 1, b - 1, c + 1, 1, 1, 1, "#e8283c").set(a + 1, b + 2, c + 1, "#f6e58d", 0); p.set(a, b, c, "#ffd9a0", 0); } return [p]; },
    baerliten: () => lag.baer(false), spire() { return [new Klump().boks(0, 0, 0, 1, 3, 1, "#3f9a45").boks(-2, 3, 0, 2, 1, 1, "#7bbf3f", 0).boks(1, 3, 0, 2, 1, 1, "#7bbf3f", 0)]; },
    /* Hvert dyr har sin egen bæsj */
    haugku() { const p = new Klump(); for (const [r, y] of [[7, 0], [5.4, 1], [3, 2]]) for (let a = -8; a <= 8; a++) for (let b = -8; b <= 8; b++) if (a * a + b * b <= r * r) p.set(a, y, b, Math.hypot(a, b) % 3 < 1 ? "#6f4526" : "#8a5530", .08); return [p]; },
    haughare() { const p = new Klump(); for (const [x, z] of [[-4, -2], [0, -4], [3, 0], [-1, 1], [-4, 3], [2, 4]]) p.ball(x, 1, z, 1.7, 1.5, 1.7, "#5a3520"); return [p]; },
    haughone() { const p = new Klump(); for (const [r, y] of [[4.5, 0], [3.2, 1], [1.8, 2], [.8, 3]]) for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) if (a * a + b * b <= r * r) p.set(a, y, b, y > 1 || H1(a, y, b) > .6 ? "#fbf4e2" : "#b8a372", .04); return [p]; },
    haugenhjorning() { const p = new Klump();[[6, 0], [5.4, 1], [4.6, 2], [4, 3], [3.2, 4], [2.6, 5], [1.8, 6], [1.2, 7], [.6, 8]].forEach(([r, y]) => { for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) if (a * a + b * b <= r * r) p.set(a, y, b, RAD[(y + Math.floor((Math.atan2(b, a) + 3.15) * .95)) % 6], .03, 0); }); return [p]; },
    flagg() { return [new Klump().boks(0, 0, 0, 1, 24, 1, "#ffffff"), new Klump([0, 18, 0]).boks(1, 14, 0, 14, 8, 1, "#ffd23f").boks(5, 16, -1, 5, 1, 3, BRUN, 0).boks(6, 17, -1, 3, 1, 3, BRUN, 0).boks(7, 18, -1, 1, 1, 3, BRUN, 0)]; },
    /* Den grønne prompeskya i tårnet, pila som viser vei, ramma der klossen havner og skyene */
    prompesky() { const p = new Klump(); for (const [x, z, r] of [[0, 0, 5], [-6, 2, 4], [6, -1, 4], [1, 6, 4], [-2, -6, 4]]) p.ball(x, 2, z, r, 3, r, (a, b, c) => H1(a, b, c) > .5 ? "#d3e079" : "#c2d45e", .03); return [p]; },
    pil() { const p = new Klump().boks(-2, 6, -2, 4, 8, 4, "#ffd23f", .02, 1); for (let j = 0; j < 6; j++) p.boks(-1 - j, j, -2, 2 + j * 2, 1, 4, j ? "#ffd23f" : "#fff0a0", .02, 1); return [p]; },
    gulvpil() { const p = new Klump(); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) p.boks(s < 0 ? -1 - i * 1 : i, 0, i, 1, 1, 3, "#ffd23f", 0, 1); return [p]; },
    ramme() { const p = new Klump(); for (let i = 0; i < 8; i++) for (const a of [0, 7]) for (const b of [0, 7]) { p.set(i, a, b, "#ffffff", 0, 1); p.set(a, i, b, "#ffffff", 0, 1); p.set(a, b, i, "#ffffff", 0, 1); } return [p]; },
    skyer() { const p = new Klump(); for (const [x, z, w] of [[-40, -30, 9], [20, -44, 12], [44, 10, 8], [-10, 40, 10], [-50, 22, 11], [8, 4, 7]]) for (let i = 0; i < w; i++) for (let k = 0; k < 5; k++) if (H1(x + i, k, z) > .18) p.boks(x + i, 0, z + k, 1, i > 1 && i < w - 2 && k > 0 && k < 4 ? 2 : 1, 1, "#ffffff", 0); return [p]; },
  };
  return { lag, Klump, SIDER, RETN, kroker, ton, hx, RAD };
})();
if (typeof module !== "undefined") module.exports = Modeller;
