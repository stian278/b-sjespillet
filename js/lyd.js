/* ============================================================
   Bæsjens stemme og prompene er lydfiler i lyder/. Resten lages i appen.
   ============================================================ */
const LYDFILER = ["sang", "baesj", "do", "slutt", "promp_kort1", "promp_kort2", "promp_kort3", "promp_mellom1", "promp_mellom2", "promp_lang"];
const Lyd = {
  ctx: null, av: false, filer: {}, sier: null, klipp: true,      // i banene er klipp av, og da lages prompene i koden, kort og lavt
  /* Filene hentes med en gang, men kan først leses når barnet har trykket og lyden er i gang */
  hent() { this.raa = LYDFILER.map(n => fetch(`lyder/${n}.wav`).then(s => { if (!s.ok) throw 0; return s.arrayBuffer(); }).catch(() => null)); },
  les() { this.lest = Promise.all(LYDFILER.map(async (n, i) => { const b = await this.raa?.[i]; if (b) await new Promise(ok => { this.ctx.decodeAudioData(b, l => { this.filer[n] = l; ok(); }, ok); }); })); },
  fil(navn, { styrke = .9, fart = 1, om = 0 } = {}) { const c = this.ctx, l = this.filer[navn]; if (!c || !l) return null; const s = c.createBufferSource(), g = c.createGain(); s.buffer = l; s.playbackRate.value = fart; g.gain.value = styrke; s.connect(g).connect(this.ut); s.start(c.currentTime + om); return { s, g, navn }; },
  /* Bæsjen sier én ting om gangen. Et lite rop avbryter aldri en hel setning */
  si(navn, valg) {
    if (this.sier && navn === "baesj") return; this.ti(); const n = this.fil(navn, valg); if (!n) return; this.sier = n; n.s.onended = () => { if (this.sier !== n) return; this.sier = null; if (valg?.saa) this.si(valg.saa); };
  },
  ti() { const n = this.sier; this.sier = null; if (n) { n.g.gain.setTargetAtTime(0, this.ctx.currentTime, .03); try { n.s.stop(this.ctx.currentTime + .15); } catch { } } },
  start() { if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; this.ctx = new A(); this.ut = this.ctx.createGain(); this.ut.gain.value = this.av ? 0 : .8; const k = this.ctx.createDynamicsCompressor(); this.ut.connect(k).connect(this.ctx.destination); const b = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.stoy = b; this.les(); } if (this.ctx.state !== "running") this.ctx.resume(); },
  settAv(av) { this.av = av; if (this.ut) this.ut.gain.value = av ? 0 : .8; },
  tone(f0, f1, tid, { type = "sine", styrke = .3, om = 0, inn = .008 } = {}) { const c = this.ctx; if (!c) return; const t = c.currentTime + om, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + tid); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(styrke, t + inn); g.gain.exponentialRampToValueAtTime(.0001, t + tid); o.connect(g).connect(this.ut); o.start(t); o.stop(t + tid + .02); },
  sus(f0, f1, tid, { styrke = .3, q = 1, om = 0, type = "bandpass" } = {}) { const c = this.ctx; if (!c) return; const t = c.currentTime + om, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.stoy; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + tid); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(styrke, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + tid); s.connect(f).connect(g).connect(this.ut); s.start(t, Math.random() * .5); s.stop(t + tid + .02); },
  /* Velger en promp etter hvor lang den skal være. Uten klipp lages en dyp, ujevn summing gjennom et trangt filter */
  promp(tid = .35, dyp = 1, om = 0) {
    const c = this.ctx; if (!c) return; const v = tid < .5 ? ["kort1", "kort2", "kort3"] : tid < 1.5 ? ["mellom1", "mellom2"] : ["lang"]; if (this.klipp && this.fil("promp_" + v[Math.floor(Math.random() * v.length)], { styrke: .75, fart: (.93 + Math.random() * .14) * Math.sqrt(dyp), om })) return; const t = c.currentTime + om, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), n = Math.round(tid * 26); o.type = "sawtooth"; f.type = "bandpass"; f.Q.value = 1.6; f.frequency.value = 330 * dyp; const b = (95 + Math.random() * 40) * dyp;
    o.frequency.setValueAtTime(b, t); g.gain.setValueAtTime(.0001, t); for (let i = 1; i <= n; i++) { const u = i / n; o.frequency.linearRampToValueAtTime(b * (1 - u * .35 + Math.random() * .28), t + tid * u); g.gain.linearRampToValueAtTime(i === n ? .0001 : (.55 + Math.random() * .6) * (1 - u * .5), t + tid * u); }
    o.connect(f).connect(g).connect(this.ut); o.start(t); o.stop(t + tid + .02);
  },
  plopp(f = 320, om = 0) { this.tone(f, f * 2.4, .11, { styrke: .4, om }); },
  mais(i) { const s = [523, 587, 659, 784, 880][i % 5]; this.tone(s, s * 1.01, .22, { type: "triangle", styrke: .3 }); this.tone(s * 2, s * 2.02, .16, { styrke: .1, om: .03 }); },
  full() { [784, 988, 1175].forEach((f, i) => this.tone(f, f, .3, { type: "triangle", styrke: .28, om: i * .09 })); },
  hopp() { this.tone(230, 470, .16, { type: "triangle", styrke: .3 }); }, land() { this.tone(150, 80, .1, { styrke: .35 }); },
  sprett() { this.promp(.5, 1.25); this.tone(200, 760, .35, { styrke: .25 }); }, svom() { this.plopp(420 + Math.random() * 160); this.sus(500, 900, .18, { styrke: .1 }); },
  klem() { this.tone(500, 90, .16, { type: "square", styrke: .12 }); this.promp(.22, 1.7, .04); }, au() { this.tone(620, 300, .13, { type: "triangle", styrke: .3 }); this.tone(520, 240, .18, { type: "triangle", styrke: .3, om: .14 }); },
  plask() { this.sus(1600, 380, .5, { styrke: .5, q: .6 }); this.plopp(180, .12); this.plopp(260, .3); }, sprekk() { this.tone(900, 1900, .07, { styrke: .3 }); this.sus(3000, 1500, .06, { styrke: .2 }); },
  fall() { this.tone(900, 170, .55, { type: "triangle", styrke: .28 }); this.sus(700, 300, .3, { styrke: .25, om: .45 }); }, maake() { [0, .13, .26].forEach((o, i) => this.tone(1250 - i * 110, 820 - i * 60, .12, { type: "square", styrke: .07, om: o })); }, vind() { this.promp(1.1, .7); this.sus(300, 1100, 1, { styrke: .2, q: .6 }); },
  ugle() { this.tone(430, 400, .16, { styrke: .2, inn: .04 }); this.tone(400, 330, .34, { styrke: .2, om: .22, inn: .05 }); }, hone() { [0, .11, .22].forEach((o, i) => this.tone(i === 2 ? 620 : 480, i === 2 ? 820 : 430, i === 2 ? .18 : .06, { type: "triangle", styrke: .18, om: o })); }, gribb() { this.tone(700, 380, .28, { type: "sawtooth", styrke: .05 }); }, sand() { this.sus(1400, 300, .6, { styrke: .35, q: .5 }); }, gjorme() { this.sus(500, 160, .5, { styrke: .4, q: .7 }); this.plopp(120, .1); this.plopp(150, .32); },
  dunk() { [0, .16].forEach(o => { this.tone(170, 90, .1, { styrke: .4, om: o }); this.sus(900, 400, .05, { styrke: .2, om: o }); }); },
  skyll() { this.sus(420, 1500, .5, { styrke: .45, q: .7 }); this.sus(1500, 260, 1.5, { styrke: .5, q: .8, om: .45 }); [0, .16, .3, .42].forEach((o, i) => this.plopp(200 - i * 22, 1.5 + o)); },
  jubel() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, f, .24, { type: "triangle", styrke: .3, om: i * .12 })); this.si("baesj", { om: .85 }); },
};
