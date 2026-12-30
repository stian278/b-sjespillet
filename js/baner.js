/* ============================================================
   Banene. Hver bane bygges fra venstre mot høyre.
   Alle mål er i spillenheter: skjermen er 820 høy.
   ============================================================ */

const BREDDE = { mark_s: 256, mark_m: 448, mark_l: 704, oy: 230, rull: 186, rev_s: 192, rev_m: 320, rev_l: 448 };
const TYKKELSE = { mark_s: 400, mark_m: 400, mark_l: 400, oy: 72, rull: 62, rev_s: 72, rev_m: 80, rev_l: 165 };

function byggJord(lag) {
  const b = { verden: "jord", flater: [], mais: [], basiller: [], skyer: [], gjedder: [], bobler: [], x: 0 }; let mark, hull = 0;
  const flate = (type, x, y) => { const f = { type, x, y, b: BREDDE[type], h: TYKKELSE[type] }; b.flater.push(f); return f; };
  const bue = (n, x, y, h, steg = 62) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; b.mais.push({ x: x + (i - (n - 1) / 2) * steg, y: y - h * (1 - u * u) }); } };
  lag({
    mark(t, y = 640) { mark = flate("mark_" + t, b.x, y); b.x += mark.b; },
    hull(w) { hull = b.x + w / 2; b.x += w; },
    over: (n, h = 150) => bue(n, hull, mark.y - h, 50),                                  // maiskorn i bue over siste hull
    rad: (n, dx, h = 70) => bue(n, mark.x + dx, mark.y - h, 0),
    oy: (dx, h, n = 0, t = "oy") => { const f = flate(t, mark.x + dx, mark.y - h); bue(n, f.x + f.b / 2, f.y - 70, 22); },
    rull(dx, h, n) { this.oy(dx, h, n, "rull"); },
    basill: (type, dx, vandre = 90) => b.basiller.push({ type, x0: mark.x + dx, x: mark.x + dx, y: mark.y, vandre }),
    sky: (dx, h, n = 0) => { b.skyer.push({ x: mark.x + dx, y: mark.y - h }); bue(n, mark.x + dx, mark.y - h - 170, 0, 1); for (let i = 0; i < n; i++) b.mais[b.mais.length - 1 - i].y -= i * 58; },
    mal(dx) { b.mal = { x: mark.x + dx, y: mark.y }; },
  });
  b.start = { x: 225, y: b.flater[0].y }; b.lengde = b.x; return b;
}

function byggHav(lengde, d) {
  const b = { verden: "hav", flater: [], mais: [], basiller: [], skyer: [], gjedder: [], bobler: [], lengde, start: { x: 250, y: 360 } };
  for (const [type, x, y] of d.rev) b.flater.push({ type, x, y, b: BREDDE[type], h: TYKKELSE[type] });
  for (const [x, y, n, h = 0, steg = 66] of d.mais) for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; b.mais.push({ x: x + i * steg, y: y - h * (1 - u * u) }); }
  for (const [type, r, dx, vandre = 60] of d.basiller) { const f = b.flater[r]; b.basiller.push({ type, x0: f.x + dx, x: f.x + dx, y: f.y, vandre }); }
  for (const [x, y, vandre, fart] of d.gjedder) b.gjedder.push({ x0: x, x, y, vandre, fart });
  for (const [x, y] of d.bobler) { b.bobler.push({ x, y }); }
  b.mal = { x: d.mal[0], y: d.mal[1] }; return b;
}

const BANER = [
  () => byggJord(l => {
    l.mark("l"); l.rad(4, 490);
    l.hull(120); l.over(3); l.mark("m"); l.basill(1, 270); l.rad(2, 230);
    l.hull(130); l.over(3); l.mark("l"); l.oy(110, 165, 3); l.basill(2, 470, 110); l.rull(430, 190, 3);
    l.hull(140); l.over(3); l.mark("s"); l.sky(150, 45, 4);
    l.hull(150); l.over(3); l.mark("l", 580); l.rad(5, 340); l.basill(3, 420, 150);
    l.hull(140); l.over(3); l.mark("m", 640); l.rull(130, 180, 3);
    l.hull(130); l.over(3); l.mark("l"); l.rad(3, 180); l.mal(500);
  }),
  () => byggHav(4700, {
    rev: [["rev_m", 520, 610], ["rev_l", 1010, 640], ["rev_s", 1330, 350], ["rev_m", 1700, 520], ["rev_l", 2220, 650], ["rev_s", 2480, 300], ["rev_m", 2870, 470], ["rev_m", 3340, 630], ["rev_s", 3420, 270], ["rev_l", 4080, 640]],
    mais: [[420, 360, 3], [590, 520, 3, 20], [1100, 540, 4, 20], [1360, 270, 2], [1560, 400, 3, 30], [1980, 300, 4, 60], [2300, 560, 4, 20], [2510, 220, 2], [2920, 390, 3, 20], [3250, 480, 3, 40], [3450, 190, 2], [3760, 380, 4, 50], [4110, 560, 2]],
    basiller: [[1, 0, 200], [2, 3, 160], [3, 4, 230, 110], [1, 7, 160, 80]],
    gjedder: [[2000, 190, 260, 95]], bobler: [[900, 330], [2100, 420], [3150, 250]], mal: [4360, 640],
  }),
  () => byggJord(l => {
    l.mark("m"); l.rad(2, 390);
    l.hull(150); l.over(3); l.mark("s", 580); l.basill(2, 140, 50);
    l.hull(150); l.over(3); l.mark("s", 520); l.rad(2, 128);
    l.hull(190); l.over(4); l.mark("l", 640); l.sky(150, 45, 3); l.oy(260, 260, 4); l.basill(1, 330, 90); l.basill(3, 560, 80);
    l.hull(300); l.rull(761, 60, 3); l.mark("m", 600); l.basill(2, 260, 120); l.rad(3, 250, 150);
    l.hull(160); l.over(3); l.mark("s", 640); l.sky(128, 45, 4);
    l.hull(170); l.over(3); l.mark("s", 520); l.rad(2, 128);
    l.hull(170); l.over(3); l.mark("l", 640); l.rull(90, 175, 3); l.rull(360, 250, 3); l.basill(1, 220, 100); l.basill(2, 520, 100);
    l.hull(150); l.over(3); l.mark("l", 600); l.rad(3, 200); l.mal(500);
  }),
  () => byggHav(5500, {
    rev: [["rev_l", 480, 600], ["rev_m", 700, 260], ["rev_s", 1120, 480], ["rev_l", 1480, 640], ["rev_m", 1560, 330], ["rev_s", 2060, 560], ["rev_m", 2360, 400], ["rev_l", 2800, 640], ["rev_l", 2800, 180], ["rev_s", 3400, 420], ["rev_m", 3700, 600], ["rev_m", 3880, 280], ["rev_s", 4360, 500], ["rev_l", 4880, 640]],
    mais: [[400, 400, 3], [600, 500, 4, 30], [780, 180, 3], [1160, 390, 2], [1560, 540, 4, 20], [1620, 250, 3], [2100, 470, 2], [2420, 310, 3, 20], [2860, 480, 5, 30], [3430, 330, 2], [3760, 500, 3, 20], [3950, 200, 3], [4390, 410, 2], [4600, 350, 4, 60], [4920, 560, 2]],
    basiller: [[2, 0, 260, 110], [1, 3, 200, 100], [3, 6, 160, 70], [2, 7, 240, 120], [1, 10, 160, 80], [3, 12, 96, 30]],
    gjedder: [[1900, 200, 240, 105], [3300, 640, 260, 115], [4550, 200, 220, 95]], bobler: [[1300, 300], [2650, 300], [4150, 420], [4700, 540]], mal: [5160, 640],
  }),
];
