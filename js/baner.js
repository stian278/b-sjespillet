/* ============================================================
   Banene. Hver bane bygges fra venstre mot høyre.
   Alle mål er i spillenheter: skjermen er 820 høy.
   ============================================================ */

const BREDDE = { mark_s: 256, mark_m: 448, mark_l: 704, oy: 230, rull: 186, rev_s: 192, rev_m: 320, rev_l: 448, luft_s: 256, luft_m: 416, luft_l: 640, dofly: 170, skog_s: 256, skog_m: 448, skog_l: 704, orken_s: 256, orken_m: 448, orken_l: 704, stokk: 220, ball: 220, helle: 224 };
const TYKKELSE = { mark_s: 400, mark_m: 400, mark_l: 400, oy: 72, rull: 62, rev_s: 72, rev_m: 80, rev_l: 165, luft_s: 80, luft_m: 80, luft_l: 80, dofly: 70, skog_s: 400, skog_m: 400, skog_l: 400, orken_s: 400, orken_m: 400, orken_l: 400, stokk: 62, ball: 66, helle: 60 };
const BAKKE = { luft: "luft_", skog: "skog_", orken: "orken_" }, HYLLE = { skog: "stokk", gaard: "ball", orken: "helle" };

const tom = verden => ({ verden, flater: [], mais: [], basiller: [], skyer: [], gjedder: [], fugler: [], vinder: [], bobler: [] });

/* Alt unntatt havet bygges likt. I lufta er bakken skyer, og under dem er det bare flere skyer */
function byggJord(lag, verden = "jord") {
  const b = { ...tom(verden), x: 0 }, bakke = BAKKE[verden] || "mark_"; let mark, hull = 0;
  const flate = (type, x, y) => { const f = { type, x, y, b: BREDDE[type], h: TYKKELSE[type] }; b.flater.push(f); return f; };
  const bue = (n, x, y, h, steg = 62) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; b.mais.push({ x: x + (i - (n - 1) / 2) * steg, y: y - h * (1 - u * u) }); } };
  lag({
    mark(t, y = 640) { mark = flate(bakke + t, b.x, y); b.x += mark.b; },
    hull(w) { hull = b.x + w / 2; b.x += w; },
    over: (n, h = 150) => bue(n, hull, mark.y - h, 50),                                  // maiskorn i bue over siste hull
    rad: (n, dx, h = 70) => bue(n, mark.x + dx, mark.y - h, 0),
    oy: (dx, h, n = 0, t = HYLLE[verden] || "oy") => { const f = flate(t, mark.x + dx, mark.y - h); bue(n, f.x + f.b / 2, f.y - 70, 22); },
    rull(dx, h, n) { this.oy(dx, h, n, "rull"); },
    basill: (type, dx, vandre = 90) => b.basiller.push({ type, x0: mark.x + dx, x: mark.x + dx, y: mark.y, vandre }),
    sky: (dx, h, n = 0) => { b.skyer.push({ x: mark.x + dx, y: mark.y - h }); bue(n, mark.x + dx, mark.y - h - 170, 0, 1); for (let i = 0; i < n; i++) b.mais[b.mais.length - 1 - i].y -= i * 58; },
    // en flate som flyr fram og tilbake midt i et hull. dx og dy er hvor langt, tid er sekunder for en hel runde
    fly(w, h, n, { dx = 0, dy = 0, tid = 5, t = verden === "luft" ? "dofly" : "rull" } = {}) { this.hull(w); const f = flate(t, hull - BREDDE[t] / 2, mark.y - h); f.bev = { x: f.x, y: f.y, dx, dy, tid }; bue(n, hull, f.y - 95 - dy, 22); },
    // prompevind som løfter helten opp til topp. Kornene står i en søyle i vinden
    vind(w, topp, n = 0) { this.hull(w); b.vinder.push({ x: hull, topp, bunn: 900, b: 170 }); for (let i = 0; i < n; i++) b.mais.push({ x: hull, y: topp + 40 + i * 78 }); },
    fugl: (dx, h, vandre = 160, fart = 90) => b.fugler.push({ x0: mark.x + dx, x: mark.x + dx, y0: mark.y - h, y: mark.y - h, vandre, fart }),
    mal(dx) { b.mal = { x: mark.x + dx, y: mark.y }; },
  });
  b.start = { x: 225, y: b.flater[0].y }; b.lengde = b.x; return b;
}

function byggHav(lengde, d) {
  const b = { ...tom("hav"), lengde, start: { x: 250, y: 360 } };
  for (const [type, x, y] of d.rev) b.flater.push({ type, x, y, b: BREDDE[type], h: TYKKELSE[type] });
  for (const [x, y, n, h = 0, steg = 66] of d.mais) for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; b.mais.push({ x: x + i * steg, y: y - h * (1 - u * u) }); }
  for (const [type, r, dx, vandre = 60] of d.basiller) { const f = b.flater[r]; b.basiller.push({ type, x0: f.x + dx, x: f.x + dx, y: f.y, vandre }); }
  for (const [x, y, vandre, fart] of d.gjedder) b.gjedder.push({ x0: x, x, y, vandre, fart });
  for (const [x, topp, bunn, bredde = 170] of d.vinder || []) b.vinder.push({ x, topp, bunn, b: bredde });
  for (const [x, y] of d.bobler) { b.bobler.push({ x, y }); }
  b.mal = { x: d.mal[0], y: d.mal[1] }; return b;
}

/* Rekkefølgen er også rekkefølgen de låses opp i. id brukes når det lagres hva barnet har klart, så den må aldri endres.
   utsnitt er det runde vinduet i banevalget: venstre kant, og hvor helten står. */
const BANER = [
  { id: "jord1", utsnitt: [640, 215, 640], lag: () => byggJord(l => {
    l.mark("l"); l.rad(4, 490);
    l.hull(120); l.over(3); l.mark("m"); l.basill(1, 270); l.rad(2, 230);
    l.hull(130); l.over(3); l.mark("l"); l.oy(110, 165, 3); l.basill(2, 470, 110); l.rull(430, 190, 3);
    l.hull(140); l.over(3); l.mark("s"); l.sky(150, 45, 4);
    l.hull(150); l.over(3); l.mark("l", 580); l.rad(5, 340); l.basill(3, 420, 150);
    l.hull(140); l.over(3); l.mark("m", 640); l.rull(130, 180, 3);
    l.hull(130); l.over(3); l.mark("l"); l.rad(3, 180); l.mal(500);
  }) },
  { id: "hav1", utsnitt: [1000, 230, 470], lag: () => byggHav(4700, {
    rev: [["rev_m", 520, 610], ["rev_l", 1010, 640], ["rev_s", 1330, 350], ["rev_m", 1700, 520], ["rev_l", 2220, 650], ["rev_s", 2480, 300], ["rev_m", 2870, 470], ["rev_m", 3340, 630], ["rev_s", 3420, 270], ["rev_l", 4080, 640]],
    mais: [[420, 360, 3], [590, 520, 3, 20], [1100, 540, 4, 20], [1360, 270, 2], [1560, 400, 3, 30], [1980, 300, 4, 60], [2300, 560, 4, 20], [2510, 220, 2], [2920, 390, 3, 20], [3250, 480, 3, 40], [3450, 190, 2], [3760, 380, 4, 50], [4110, 560, 2]],
    basiller: [[1, 0, 200], [2, 3, 160], [3, 4, 230, 110], [1, 7, 160, 80]],
    gjedder: [[2000, 190, 260, 95]], bobler: [[900, 330], [2100, 420], [3150, 250]], mal: [4360, 640],
  }) },
  { id: "luft1", utsnitt: [1130, 270, 640], lag: () => byggJord(l => {
    l.mark("l"); l.rad(4, 430);
    l.hull(120); l.over(3); l.mark("m"); l.fugl(240, 250, 120, 70); l.rad(3, 220);
    l.fly(360, 20, 3, { dx: 50, tid: 5 }); l.mark("s"); l.rad(2, 128);
    l.hull(140); l.over(3); l.mark("l"); l.sky(170, 45, 4); l.basill(3, 460, 100);
    l.vind(300, 330, 4); l.mark("m", 560); l.rad(3, 230);
    l.hull(140); l.over(3); l.mark("m", 640); l.fugl(210, 90, 120, 80);
    l.hull(130); l.over(3); l.mark("l"); l.rad(3, 190); l.mal(470);
  }, "luft") },
  { id: "gaard", utsnitt: [60, 300, 640], lag: () => byggJord(l => {
    l.mark("l"); l.rad(3, 330); l.sky(560, 45, 3);
    l.hull(130); l.over(3); l.mark("l"); l.oy(110, 120, 3); l.oy(360, 210, 3); l.basill(3, 500, 110);
    l.hull(140); l.over(3); l.mark("m"); l.fugl(230, 210, 120, 80); l.rad(3, 220);
    l.fly(340, 30, 3, { dx: 50, tid: 5 }); l.mark("s", 600); l.sky(128, 45, 4);
    l.hull(150); l.over(3); l.mark("l", 560); l.basill(1, 200, 80); l.basill(2, 470, 90); l.oy(240, 170, 3); l.rad(2, 600);
    l.hull(150); l.over(3); l.mark("m", 640); l.sky(120, 45, 3); l.sky(330, 45, 3);
    l.hull(150); l.over(3); l.mark("l", 620); l.fugl(330, 230, 160, 90); l.rad(3, 180); l.mal(500);
  }, "gaard") },
  { id: "jord2", utsnitt: [830, 190, 640], lag: () => byggJord(l => {
    l.mark("m"); l.rad(2, 390);
    l.hull(150); l.over(3); l.mark("s", 580); l.basill(2, 140, 50);
    l.hull(150); l.over(3); l.mark("s", 520); l.rad(2, 128);
    l.hull(190); l.over(4); l.mark("l", 640); l.sky(150, 45, 3); l.oy(260, 260, 4); l.basill(1, 330, 90); l.basill(3, 560, 80);
    l.hull(300); l.rull(761, 60, 3); l.mark("m", 600); l.basill(2, 260, 120); l.rad(3, 250, 150);
    l.hull(160); l.over(3); l.mark("s", 640); l.sky(128, 45, 4);
    l.hull(170); l.over(3); l.mark("s", 520); l.rad(2, 128);
    l.hull(170); l.over(3); l.mark("l", 640); l.rull(90, 175, 3); l.rull(360, 250, 3); l.basill(1, 220, 100); l.basill(2, 520, 100);
    l.hull(150); l.over(3); l.mark("l", 600); l.rad(3, 200); l.mal(500);
  }) },
  { id: "hav2", utsnitt: [1420, 230, 480], lag: () => byggHav(5500, {
    rev: [["rev_l", 480, 600], ["rev_m", 700, 260], ["rev_s", 1120, 480], ["rev_l", 1480, 640], ["rev_m", 1560, 330], ["rev_s", 2060, 560], ["rev_m", 2360, 400], ["rev_l", 2800, 640], ["rev_l", 2800, 180], ["rev_s", 3400, 420], ["rev_m", 3700, 600], ["rev_m", 3880, 280], ["rev_s", 4360, 500], ["rev_l", 4880, 640]],
    mais: [[400, 400, 3], [600, 500, 4, 30], [780, 180, 3], [1160, 390, 2], [1560, 540, 4, 20], [1620, 250, 3], [2100, 470, 2], [2420, 310, 3, 20], [2860, 480, 5, 30], [3430, 330, 2], [3760, 500, 3, 20], [3950, 200, 3], [4390, 410, 2], [4600, 350, 4, 60], [4920, 560, 2]],
    basiller: [[2, 0, 260, 110], [1, 3, 200, 100], [3, 6, 160, 70], [2, 7, 240, 120], [1, 10, 160, 80], [3, 12, 96, 30]],
    gjedder: [[1900, 200, 240, 105], [3300, 640, 260, 115], [4550, 200, 220, 95]], bobler: [[1300, 300], [2650, 300], [4150, 420], [4700, 540]], mal: [5160, 640],
  }) },
  { id: "skog", utsnitt: [400, 170, 640], lag: () => byggJord(l => {
    l.mark("m"); l.rad(3, 330);
    l.hull(140); l.over(3); l.mark("l"); l.sky(200, 45, 4); l.basill(1, 470, 100); l.oy(430, 180, 3);
    l.hull(160); l.over(3); l.mark("s", 560); l.rad(2, 128);
    l.hull(150); l.over(3); l.mark("m", 500); l.fugl(224, 230, 140, 90); l.rad(3, 220);
    l.fly(360, 20, 3, { dy: 55, tid: 4.5, t: "stokk" }); l.mark("l", 620); l.oy(90, 150, 3); l.oy(330, 260, 4); l.basill(2, 250, 100); l.basill(3, 560, 80);
    l.vind(300, 300, 5); l.mark("s", 480); l.fugl(128, 200, 130, 90);
    l.hull(170); l.over(3); l.mark("m", 640); l.sky(110, 45, 3); l.sky(330, 45, 4);
    l.hull(170); l.over(3); l.mark("s", 540); l.rad(2, 128);
    l.hull(150); l.over(3); l.mark("l", 640); l.basill(1, 200, 70); l.rad(2, 330); l.mal(510);
  }, "skog") },
  { id: "luft2", utsnitt: [330, 235, 520], lag: () => byggJord(l => {
    l.mark("m"); l.rad(2, 330);
    l.fly(400, 0, 3, { dy: 60, tid: 4.5 }); l.mark("s", 600); l.rad(2, 128);
    l.vind(320, 260, 5); l.mark("s", 480); l.fugl(128, 190, 150, 100);
    l.fly(380, -40, 3, { dx: 70, tid: 5.5 }); l.mark("m", 640); l.basill(1, 250, 100); l.sky(110, 45, 4);
    l.hull(160); l.over(3); l.mark("s", 560); l.rad(2, 128);
    l.fly(320, 10, 2, { dy: 50, tid: 4 }); l.fly(300, 60, 2, { dy: 50, tid: 5 }); l.mark("l", 620); l.basill(2, 260, 90); l.fugl(420, 240, 200, 110); l.rad(4, 430);
    l.hull(170); l.over(3); l.mark("s", 640); l.sky(128, 45, 4);
    l.hull(170); l.over(3); l.mark("s", 500); l.rad(2, 128);
    l.vind(300, 280, 4); l.mark("l", 600); l.rad(3, 190); l.mal(470);
  }, "luft") },
  { id: "jord3", utsnitt: [2010, 240, 470], lag: () => byggJord(l => {
    l.mark("m"); l.rad(2, 380);
    l.fly(340, 20, 3, { dx: 60, tid: 5 }); l.mark("s", 600); l.basill(3, 140, 50);
    l.hull(160); l.over(3); l.mark("m", 640); l.sky(224, 45, 4);
    l.vind(300, 280, 5); l.mark("s", 470); l.rad(2, 128);
    l.hull(180); l.over(3); l.mark("l", 640); l.basill(1, 200, 90); l.basill(2, 480, 100); l.rull(120, 170, 3); l.oy(390, 230, 4);
    l.fly(340, 60, 3, { dy: 60, tid: 4.5 }); l.mark("s", 560); l.rad(2, 128);
    l.fly(380, 0, 3, { dx: 80, tid: 6 }); l.mark("m", 600); l.basill(2, 230, 130); l.rad(3, 230, 160);
    l.hull(170); l.over(3); l.mark("s", 520); l.sky(128, 45, 3);
    l.hull(170); l.over(3); l.mark("l", 620); l.rad(3, 190); l.mal(500);
  }) },
  { id: "orken", utsnitt: [520, 150, 640], lag: () => byggJord(l => {
    l.mark("m"); l.rad(2, 380);
    l.hull(160); l.over(3); l.mark("l"); l.sky(330, 100, 4); l.basill(2, 560, 80);
    l.hull(170); l.over(3); l.mark("s", 560); l.rad(2, 128);
    l.hull(170); l.over(3); l.mark("s", 480); l.fugl(128, 200, 140, 100);
    l.fly(380, -20, 3, { dx: 80, tid: 6, t: "helle" }); l.mark("m", 620); l.oy(40, 160, 3); l.oy(250, 260, 3); l.basill(1, 220, 120);
    l.vind(300, 260, 5); l.mark("m", 500); l.rad(3, 224, 100);
    l.hull(180); l.over(3); l.mark("l", 640); l.sky(180, 100, 4); l.fugl(480, 230, 170, 110); l.basill(3, 500, 100);
    l.fly(340, 40, 3, { dy: 60, tid: 4.5, t: "helle" }); l.mark("s", 580); l.rad(2, 128);
    l.hull(180); l.over(3); l.mark("s", 500); l.basill(2, 128, 50);
    l.hull(170); l.over(3); l.mark("l", 640); l.oy(120, 180, 3); l.rad(2, 330); l.mal(510);
  }, "orken") },
  { id: "hav3", utsnitt: [720, 260, 480], lag: () => byggHav(5900, {
    rev: [["rev_m", 480, 620], ["rev_s", 760, 330], ["rev_l", 1060, 640], ["rev_m", 1330, 240], ["rev_s", 1720, 500], ["rev_l", 2080, 620], ["rev_l", 2080, 170], ["rev_m", 2720, 420], ["rev_s", 3160, 600], ["rev_m", 3340, 260], ["rev_l", 3800, 640], ["rev_m", 3900, 290], ["rev_s", 4440, 460], ["rev_m", 4780, 620], ["rev_s", 4860, 260], ["rev_l", 5300, 650]],
    mais: [[420, 380, 3], [540, 530, 3, 20], [800, 250, 2], [960, 520, 2], [1130, 540, 4, 20], [1540, 460, 2, 0, 60], [1760, 410, 2], [2130, 440, 5, 40], [2600, 330, 1], [2790, 330, 3, 20], [3060, 470, 3, 40], [3400, 480, 3, 30], [3650, 400, 1], [3860, 540, 4, 20], [4180, 420, 2], [4470, 370, 2], [4640, 300, 1], [4840, 530, 3, 20], [5060, 400, 4, 50]],
    basiller: [[1, 0, 160, 70], [3, 2, 230, 110], [2, 5, 220, 120], [1, 7, 160, 70], [3, 10, 220, 110], [2, 13, 160, 80]],
    gjedder: [[1500, 380, 240, 110], [3000, 200, 240, 110], [4300, 640, 240, 120], [5080, 260, 200, 100]], vinder: [[960, 260, 760], [2620, 230, 760], [3650, 300, 760]], bobler: [[1330, 420], [2380, 500], [3640, 220], [4640, 640]], mal: [5560, 650],
  }) },
  { id: "natt", utsnitt: [330, 250, 520], lag: () => ({ ...byggJord(l => {
    l.mark("m"); l.rad(3, 300);
    l.fly(330, 30, 3, { dy: 50, tid: 4.5 }); l.fly(330, 80, 3, { dx: 50, tid: 5 }); l.mark("s", 560); l.fugl(128, 200, 160, 100);
    l.vind(300, 250, 5); l.mark("s", 440); l.rad(2, 128);
    l.hull(180); l.over(3); l.mark("l", 620); l.basill(3, 180, 80); l.basill(1, 420, 100); l.sky(560, 45, 4);
    l.hull(200); l.over(4); l.mark("s", 520); l.rad(2, 128);
    l.fly(360, 0, 3, { dx: 90, tid: 6 }); l.mark("m", 580); l.fugl(200, 90, 150, 110); l.rad(3, 210, 190);
    l.vind(280, 300, 4); l.vind(280, 230, 4); l.mark("s", 500); l.basill(2, 128, 50);
    l.hull(170); l.over(3); l.mark("s", 640); l.sky(128, 45, 5);
    l.fly(340, 60, 3, { dy: 70, tid: 5 }); l.mark("l", 620); l.fugl(300, 260, 200, 120); l.rad(3, 190); l.mal(470);
  }, "luft"), natt: true }) },
];
