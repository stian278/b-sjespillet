// Kjører bæsjebilen uten skjerm. a) følger hintene, b) et barn som trykker tilfeldig, c) ingen knapper, d) holder alt inne
const fs = require('fs'), vm = require('vm'), path = require('path'), c = { module: {}, console, Math }; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/tur.js'), 'utf8') + ';this.ut={Tur}', c);
const { Tur } = c.ut; let feil = 0; const frø = n => () => (n = Math.imul(n, 1664525) + 1013904223 >>> 0) / 4294967296, sjekk = (ok, hva) => { if (!ok) feil++; console.log(ok ? 'ok  ' : 'FEIL', hva); };
const median = l => [...l].sort((a, b) => a - b)[l.length >> 1];
function kjor(velg, runder, maks, n) {
  const v = new Tur(frø(n * 77 + 5)), tider = [], tell = {}; let forrige = 0, ugyldig = 0, venter = 0, lengst = 0;
  while (v.runde < runder && v.t < maks) {
    const nr = v.nr, inn = velg(v); v.steg(1 / 120, inn); for (const e of v.hendelser.splice(0)) tell[e.hva] = (tell[e.hva] || 0) + 1; if (v.nr !== nr) { tider.push(v.t - forrige); forrige = v.t; }
    if (['jobb', 'aker', 'fest'].includes(v.fase) && v.bil.x > v.her.x1 + 175) ugyldig++; if (!isFinite(v.bil.x + v.bil.v) || v.bil.last < 0 || v.bil.last > 1) ugyldig++; venter = v.hint() ? 0 : venter + 1 / 120; lengst = Math.max(lengst, venter);
    if (v.fase === 'kjor' && v.her.doer.some(d => v.hindre.some(h => !h.borte && Math.abs(h.x - d.x) < 200))) ugyldig++;
  }
  return { v, tider, tell, ugyldig, lengst };
}
{
  const r = Array.from({ length: 20 }, (_, n) => kjor(v => { const h = v.hint(); return { h: h === 'h', v: h === 'v', stor: h === 'stor' }; }, 3, 900, n));
  sjekk(r.every(q => q.v.runde === 3), `følger hintene: tre runder i alle 20 forsøkene, én runde tar ${(median(r.map(q => q.v.t)) / 3).toFixed(0)} s`); sjekk(r.every(q => !q.ugyldig), 'ingen ugyldige tall, og ingen dyr i veien foran en do'); sjekk(r.every(q => q.lengst < 7), `aldri lenge uten et hint (lengst ${Math.max(...r.map(q => q.lengst)).toFixed(1)} s)`);
  console.log('     steder tar', r[0].tider.map(t => t.toFixed(0)).join(' '), 's, hendelser', JSON.stringify(r[0].tell));
}
{
  const r = Array.from({ length: 24 }, (_, n) => { const rn = frø(n * 31 + 7); let t = 0, inn = {}; return kjor(() => { t -= 1 / 120; if (t < 0) { inn = { h: rn() < .62, v: rn() < .1, stor: rn() < .5 }; t = .2 + rn() * 1.6; } return inn; }, 1, 600, n); });
  sjekk(r.every(q => q.v.runde === 1 && !q.ugyldig), `trykker tilfeldig: ferdig med runden i ${r.filter(q => q.v.runde === 1).length} av 24, median ${median(r.map(q => q.v.t)).toFixed(0)} s, lengst ${Math.max(...r.map(q => q.v.t)).toFixed(0)} s`);
}
{ const q = kjor(() => ({}), 1, 60, 1); sjekk(q.v.bil.x === 330 && !q.ugyldig && !Object.keys(q.tell).length, 'ingen knapper: bilen står i ro, og ingenting skjer'); }
{ const q = kjor(() => ({ h: true, stor: true }), 2, 900, 2); console.log('     holder høyre og den store inne: runde', q.v.runde, 'sted', q.v.nr, q.v.fase, 'etter', q.v.t.toFixed(0), 's'); sjekk(q.v.runde === 2 && !q.ugyldig, 'holder alt inne: kommer gjennom to runder'); }
{
  // ingen kommer forbi stedene uten å gjøre jobben, og festen vises alltid
  const v = new Tur(frø(9)); let forbi = 0, fest = 0, kort = 0; while (v.runde < 2 && v.t < 600) {
    const vent = v.fase === 'jobb' || v.fase === 'aker', stopp = vent && v.faseT < 6, f = v.fase, s = v.her, T = v.faseT; v.steg(1 / 120, { h: true, stor: !stopp }); v.hendelser.length = 0;
    if (stopp && f === 'aker' && v.bil.x + 172 > s.rader[0].x) forbi++; if (stopp && f === 'jobb' && v.bil.x > s.doer[0].x + 215) forbi++; if (f === 'fest' && v.fase !== 'fest') { fest++; if (T < 3.9) kort++; }
  } sjekk(v.runde === 2 && !forbi && fest === 2 && !kort, `holder bare høyre: venter ved hver do og ved åkeren, og festen vises hver gang (${fest})`);
}
{ const q = kjor(v => ({ v: true, stor: v.t % 1 < .5 }), 1, 60, 3); sjekk(q.v.bil.x >= 172 && !q.ugyldig, 'bare bakover: stopper ved starten'); }
process.exit(feil ? 1 : 0);
