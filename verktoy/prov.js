// Spiller gjennom alle banene uten skjerm. Roboten går mot høyre og hopper når den må.
const fs = require('fs'), vm = require('vm'), path = require('path'), js = path.join(__dirname, '../js/');
const c = { module: {}, console }; vm.createContext(c); vm.runInContext(fs.readFileSync(js + 'baner.js', 'utf8') + fs.readFileSync(js + 'verden.js', 'utf8') + ';this.ut={BANER,Verden}', c); const { BANER, Verden } = c.ut; let feil = 0;
const valgt = process.argv[2] ? process.argv[2].split(',') : null;
BANER.forEach(({ id, lag }, nr) => {
  if (valgt && !valgt.includes(id)) return;
  // 1. klarer roboten banen? 2. ingen knapper: står helten trygt i ro?
  const v = new Verden(lag()), tell = {}; let holdt = 0;
  while (!v.ferdig && v.t < 240) {
    const h = v.h, forbi = h.x > v.mal.x + 30, inn = { h: !forbi, v: forbi, hopp: false };
    if (v.verden !== 'hav') {
      const kant = h.paa && !v.flater.some(f => h.x + 70 > f.x - 24 && h.x + 70 < f.x + f.b + 24 && f.y >= h.y - 5 && f.y < h.y + 260), maake = v.fugler.some(f => f.x > h.x - 40 && f.x - h.x < 200 && Math.abs(f.y - h.y + 60) < 90), fiende = maake || v.basiller.some(b => !b.borte && b.x > h.x && b.x - h.x < 170 && Math.abs(b.y - h.y) < 60), vegg = v.flater.some(f => /^(mark|skog|orken)_/.test(f.type) && f.y < h.y - 10 && f.x > h.x && f.x - h.x < 110);
      if (h.paa && (kant || fiende || vegg)) holdt = .4; else if (!h.paa && h.vy > 250 && h.ekstra && !v.flater.some(f => h.x > f.x - 24 && h.x < f.x + f.b + 24 && f.y >= h.y) && !v.skyer.some(s => Math.abs(s.x - h.x - 40) < 110 && s.y > h.y)) holdt = .3;
    } else {
      // svømmer mot neste maiskorn, og over steinen om den sperrer
      const m = v.mais.find(m => !m.tatt && m.x > h.x + 30) || { x: v.mal.x, y: v.mal.y - 100 }, stein = v.flater.find(f => f.x + f.b > h.x && f.x - h.x < 130 && h.y > f.y - 60 && h.y < f.y + f.h + 60); let y = m.y; if (stein) y = m.y < stein.y + stein.h / 2 ? stein.y - 70 : stein.y + stein.h + 70; inn.hopp = h.y > y;
    }
    if (holdt > 0) { inn.hopp = true; holdt -= 1 / 120; } v.steg(1 / 120, inn); for (const e of v.hendelser.splice(0)) tell[e.hva] = (tell[e.hva] || 0) + 1;
    if (!isFinite(v.h.x + v.h.y)) { console.log('ugyldig posisjon'); break; }
  }
  const ro = new Verden(lag()); for (let i = 0; i < 120 * 30; i++) ro.steg(1 / 120, {}); const trygt = ro.fase === 'spill' && !ro.hendelser.some(e => e.hva === 'plask');
  // 3. mais og figurer skal ikke ligge inne i flatene
  const inni = v.mais.filter(m => v.flater.some(f => m.x > f.x - 10 && m.x < f.x + f.b + 10 && m.y > f.y - 20 && m.y < f.y + f.h + 20)).length;
  // 4. hvert maiskorn skal kunne nås: prøver hopp mot kornet fra alle flater og skyer i nærheten, eller svømmer rett dit
  let unaadd = 0; v.mais.forEach((m, i) => {
    const steder = v.verden === 'hav' ? [-150, 150, 0].flatMap(dx => [-120, 0, 120].map(dy => [m.x + dx, m.y + dy])) : [...v.flater.flatMap(f => [0, 1, 2, 3, 4, 5, 6].map(k => [f.x + f.b * k / 6, f.y])), ...v.skyer.map(s => [s.x, s.y - 40]), ...v.fugler.map(f => [f.x0, f.y0 - 100]), ...v.vinder.map(w => [w.x, 700])].filter(s => Math.abs(s[0] - m.x) < 380);
    const naar = steder.some(([x, y]) => [.02, .15, .3, .45].some(vent => { const w = new Verden(lag()); w.fase = 'spill'; w.basiller = []; w.gjedder = []; w.fugler = []; w.mal = { x: 1e6, y: 0 }; w.h.x = x; w.h.y = y; let forst = -1;
      for (let s = 0; s < 240 && w.fase === 'spill'; s++) { const k = w.mais[i], tid = s / 120; if (k.tatt) return true; const d = k.x - w.h.x; w.steg(1 / 120, { h: d > 12, v: d < -12, hopp: v.verden === 'hav' ? w.h.y > k.y : tid > .05 && !(tid > .05 + vent && tid < .07 + vent) && tid < 1.2 }); } return !!w.mais[i].tatt; }));
    if (!naar) { unaadd++; console.log(`  når ikke mais ${i} på x=${m.x.toFixed(0)} y=${m.y.toFixed(0)}`); }
  });
  const ok = v.ferdig && trygt && !inni && !unaadd; if (!ok) feil++; console.log(`bane ${nr + 1} ${id}: ${v.ferdig ? 'klart på ' + v.t.toFixed(0) + ' s' : 'IKKE klart, x=' + v.h.x.toFixed(0) + ' y=' + v.h.y.toFixed(0) + ' av ' + v.lengde}, mais ${v.maisTatt}/${v.maisAlle}, i ro ${trygt ? 'trygt' : 'FALLER'}, mais inni stein ${inni}, mais utenfor rekkevidde ${unaadd}`, JSON.stringify(tell));
}); process.exit(feil ? 1 : 0);
