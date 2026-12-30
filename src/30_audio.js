/* ============================================================
   SONIDO: música con crossfade, voces con prioridad, motor FM
   ============================================================ */
const SND = {
  ac: null, buf: {}, eng: [], cur: null, vp: -1, vEnd: 0, ready: false,
  init() {
    if (this.ac) { this.ac.resume && this.ac.resume().catch(() => { }); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const ac = this.ac = new A(); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 5; comp.release.value = .12; comp.connect(ac.destination);
    this.out = ac.createGain(); this.out.gain.value = .9; this.out.connect(comp);
    this.mf = ac.createBiquadFilter(); this.mf.type = 'lowpass'; this.mf.frequency.value = 20000; this.mg = ac.createGain(); this.md = ac.createGain(); this.mg.connect(this.md); this.md.connect(this.mf); this.mf.connect(this.out);
    this.sg = ac.createGain(); this.sg.connect(this.out); this.vg = ac.createGain(); this.vg.gain.value = 1.25; this.vg.connect(this.out);
    this.vol(); const ks = Object.keys(ASSETS.snd); const first = ks.filter(k => k[0] !== 'm'), mus = ks.filter(k => k[0] === 'm');
    const dec = k => { let u; if (Uint8Array.fromBase64) u = Uint8Array.fromBase64(ASSETS.snd[k]); else { const b = atob(ASSETS.snd[k]); u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); } return new Promise(ok => { const done = B => { if (B) this.buf[k] = B; ok(); }; const p = ac.decodeAudioData(u.buffer, done, () => done()); p && p.catch && p.catch(() => done()); }); };
    (async () => { const w = this.want; if (w && ASSETS.snd[w]) { await dec(w); this.want === w && this.music(w, 1); } for (let i = 0; i < first.length; i += 8) await Promise.all(first.slice(i, i + 8).map(dec)); this.ready = true; for (const m of mus) if (!this.buf[m]) { await dec(m); if (this.want === m && !(this.cur && this.cur.k === m)) this.music(m, 1); } })();
    const n = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
  },
  vol() { if (!this.ac) return; this.mg.gain.value = Math.pow(OPT.music / 10, 1.5) * .62; this.sg.gain.value = Math.pow(OPT.sfx / 10, 1.5) * .85; this.vg.gain.value = Math.pow(OPT.sfx / 10, 1.3) * 1.15; },
  play(k, v = 1, rate = 1, human) {
    const ac = this.ac; if (!ac) return; const t = ac.currentTime; const b = this.buf['s_' + k];
    // Dar espacio a la presentación y la respuesta del piloto.
    if (SCR === S_Race && G && G.humans.some(r => r.ext > (r.ch === 'rappi' ? 5 : 3.75)) &&
        ['explosion', 'crash', 'punch', 'slap', 'splat', 'crowd', 'nearmiss', 'whistle', 'turbo', 'siren', 'trolley', 'poodle', 'stomp', 'foto', 'bell', 'screech'].includes(k)) v *= .35;
    if (!b) { this.syn(k, v, rate); return; } const now = performance.now(); this.lastS = this.lastS || {}; if (now - (this.lastS[k] || 0) < 45) return; this.lastS[k] = now;
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g);
    if (ac.createStereoPanner && human >= 0 && G && G.humans.length > 1) { const p = ac.createStereoPanner(); p.pan.value = human & 1 ? .45 : -.45; g.connect(p); p.connect(this.sg); } else g.connect(this.sg); s.start(t);
    if (k === 'jump' && human >= 0) return g.gain;
  },
  tone(f, d, v = .2, type = 'square', f2, at = 0) { const ac = this.ac; if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(this.sg); o.start(t); o.stop(t + d + .02); },
  syn(k, v, rate) {
    const T = (...a) => this.tone(...a);
    if (k === 'nearmiss') { // fuiish: ruido filtrado que barre hacia abajo, con paneo
      const ac = this.ac, now = performance.now(); if (now - (this.lw || 0) < 40) return; this.lw = now; const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), d = .34 / rate; s.buffer = this.noise; f.type = 'bandpass'; f.Q.value = 1.6; f.frequency.setValueAtTime(900 * rate, t); f.frequency.exponentialRampToValueAtTime(3800 * rate, t + d * .3); f.frequency.exponentialRampToValueAtTime(380 * rate, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(1.5 * v, t + d * .28); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(g);
      if (ac.createStereoPanner) { const p = ac.createStereoPanner(), a = Math.random() < .5 ? -.8 : .8; p.pan.setValueAtTime(a * .2, t); p.pan.linearRampToValueAtTime(a, t + d); g.connect(p); p.connect(this.sg); } else g.connect(this.sg); s.start(t, Math.random() * .5); s.stop(t + d + .02); T(190 * rate, d * .7, .16 * v, 'triangle', 60); return;
    }
    if (k === 'foto') { const ac = this.ac, t = ac.currentTime; for (const [d, f, g0] of [[0, 5200, .9], [.055, 2600, 1.1], [.07, 7000, .5]]) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.2; g.gain.setValueAtTime(g0 * v, t + d); g.gain.exponentialRampToValueAtTime(.0001, t + d + .035); s.connect(b); b.connect(g); g.connect(this.sg); s.start(t + d, Math.random() * .5); s.stop(t + d + .05); } T(1800, .5, .05 * v, 'sine', 5200, .08); return; }
    if (k === 'move') T(620, .05, .14 * v); else if (k === 'ok') { T(660, .06, .18); T(990, .06, .18, 'square', 0, .06); T(1320, .14, .18, 'square', 0, .12); } else if (k === 'back') T(420, .1, .15, 'square', 210);
    else if (k === 'no') { T(150, .12, .2, 'sawtooth'); } else if (k === 'beep') { T(520, .22, .3, 'square'); T(260, .22, .2, 'triangle'); } else if (k === 'go') { T(1040, .6, .3); T(1560, .6, .2); T(520, .6, .3, 'sawtooth'); }
    else if (k === 'pick') [523, 659, 784, 1046].forEach((f, i) => T(f * rate, .07, .16 * v, 'square', 0, i * .035)); else if (k === 'powerup') [392, 523, 659, 784, 1046, 1318].forEach((f, i) => T(f * rate, .09, .17 * v, 'square', 0, i * .04));
    else if (k === 'insert') { T(988, .08, .25); T(1319, .4, .25, 'square', 0, .08); } else if (k === 'tick') T(1400, .02, .1); else if (k === 'count') T(880, .05, .1);
  },
  blip(n) { const sc = [0, 2, 4, 7, 9]; const i = Math.min(n, 24), m = 62 + Math.floor(i / 5) * 12 + sc[i % 5]; const f = 440 * Math.pow(2, (m - 69) / 12); this.tone(f, .07, .13); this.tone(f * 1.5, .09, .1, 'square', 0, .05); },
  coin(n) { const f = 1180 * Math.pow(2, (n % 8) / 12); this.tone(f, .04, .08); this.tone(f * 1.34, .11, .08, 'square', 0, .04); },
  superCue(ch, i) {
    // Cinco acentos de sonido sincronizados al cartel, incluso con el juego en cámara lenta.
    const gain = 1 / Math.sqrt(Math.max(1, G.views.filter(v => v.superT > 0).length));
    const tail = i === 4 ? 1.55 : 1;
    switch (ch) {
      case 'pana': // Golpe de cono y subgrave
        this.tone(225 + 25 * i, .3 * tail, .44 * gain, 'sine', 46);
        this.tone(560, .13, .22 * gain, 'triangle', 98);
        this.tone(312 + i * 31, .17 * tail, .16 * gain, 'triangle', 108, .021);
        break;
      case 'james': // Salpicadura y gotita
        this.tone(290 + i * 68, .135 * tail, .28 * gain, 'sine', 1430 + 115 * i);
        this.tone(810, .09, .14 * gain, 'sine', 1840, .053);
        break;
      case 'norma': // Taconeo doble y silbato
        this.tone(480, .062, .18 * gain, 'square', 132);
        this.tone(330, .076, .22 * gain, 'triangle', 90, .067);
        this.tone(1190 + 95 * i, .17 * tail, .115 * gain, 'sine', i === 4 ? 920 : 1600, .04);
        break;
      case 'yesi': // Motor en subida y chirrido de cubierta
        this.tone(88 + i * 27, .25 * tail, .235 * gain, 'sawtooth', 290 + 66 * i);
        this.tone(1850 - i * 87, .14, .105 * gain, 'triangle', 420, .035);
        break;
      case 'multa': // Barrido de sirena y cierre de radio
        this.tone(i % 2 ? 960 : 640, .235 * tail, .18 * gain, 'triangle', i % 2 ? 640 : 960);
        this.tone(1600, .055, .07 * gain, 'square', 1380, .071);
        break;
    }
  },
  ratingStar(i) {
    // Una campanada y su armónico. La quinta deja una cola más larga.
    const hz = [780, 960, 1200, 1470, 1870][i];
    this.tone(hz, i === 4 ? .46 : .28, .31, 'triangle', hz * 1.034);
    this.tone(hz * 2.02, .15, .095, 'sine', hz * 2.2);
  },
  // Un único canal. Un corredor nunca interrumpe un anuncio.
  voice(k, pr = 0, rider = false) {
    const ac = this.ac, b = this.buf['v_' + k]; if (!ac || !b) return false;
    const t = ac.currentTime;
    const announce = !rider && !/^v[0-9]+$/.test(k);
    // Reservar la pausa entre «Éxtasis» y la respuesta del piloto. Los anuncios
    // importantes (meta, cuenta regresiva u otro súper) mantienen prioridad.
    const q = this.pending;
    if (!rider && pr < 2 && q && q.screen === SCR && q.race === G && t < q.until &&
        q.event === 'special') return false;
    const preempt = announce && this.riderSpeaking && this.vp < 2;
    if (t < this.vEnd && (rider || (!preempt && (pr < this.vp || (pr === this.vp && pr < 2))))) return false;
    if (this.riderSpeaking && t < this.vEnd) this.stopRider();
    if (this.vs && t < this.vEnd) try { this.vs.stop(); } catch { }
    const s = ac.createBufferSource(); s.buffer = b;
    if (rider) {
      this.riderGain = ac.createGain();
      s.connect(this.riderGain); this.riderGain.connect(this.vg);
    } else s.connect(this.vg);
    s.start(t);
    this.vs = s; this.vp = pr; this.vEnd = t + b.duration; this.riderSpeaking = rider;
    this.md.gain.cancelScheduledValues(t); this.md.gain.setTargetAtTime(.5, t, .03);
    this.md.gain.setTargetAtTime(1, t + b.duration * .9, .15);
    return true;
  },
  stopRider() {
    if (!this.riderSpeaking || !this.ac) return;
    const t = this.ac.currentTime; this.riderSpeaking = false;
    if (t >= this.vEnd) return;
    this.riderGain.gain.setTargetAtTime(0, t, .005);
    this.vs.stop(t + .025); this.vEnd = t;
    this.md.gain.cancelScheduledValues(t); this.md.gain.setTargetAtTime(1, t, .09);
  },
  // Los nombres se escuchan en orden. Si se confirman varios a la vez
  // responde el último, así no se alarga la selección por cada jugador.
  picks: [],
  pickRider(p) {
    if (!this.ac || this.ac.state !== 'running') return;
    const token = p.pick = {};
    this.picks.push({ p, token, ch: CK[p.i], players: S_Select.pl });
  },
  picking() {
    return this.ac && this.ac.state === 'running' &&
      (this.picks.length || (RUN.mode === 'inf' && this.riderSpeaking && this.vEnd - this.ac.currentTime > .6));
  },
  // Las réplicas breves ceden el turno al locutor y caducan si el evento ya pasó.
  lastLine: {},
  rider(r, event) {
    if (!this.ac || r.human < 0 || G.demo || this.ac.state !== 'running') return;
    const group = RIDER_LINES[r.ch], ids = group[event]; if (!ids) return;
    const t = this.ac.currentTime, priority = LINE_PRIORITY[event] || 0;
    if (!priority && (t < this.nextTaunt || t < this.vEnd || r.ext > 0)) return;
    if (this.pending && this.pending.screen === SCR && this.pending.race === G && this.pending.until > t && this.pending.priority >= priority) return;
    const key = r.ch + event, last = this.lastLine[key];
    const id = ids[(ids.indexOf(last) + 1) % ids.length];
    const hold = event === 'crash' ? .26 : event === 'win' || event === 'lose' ? .38 : .04;
    this.pending = { r, key, id, race: G, screen: SCR, event, priority, at: t + hold, until: t + hold + (priority ? 2.1 : .22) };
  },
  stepSpeech() {
    const ac = this.ac; if (!ac || ac.state !== 'running') return;
    const t = ac.currentTime;
    if (this.reply) {
      const a = this.reply;
      if (SCR === S_Menu || NEXT === S_Menu || !a.p.ok || a.p.pick !== a.token || !a.players.includes(a.p)) {
        this.stopRider(); this.reply = null;
      } else if (SCR !== S_Select || !this.riderSpeaking || t >= this.vEnd) this.reply = null;
    }
    if ((NEXT === S_Menu || SCR === S_Menu) && this.riderSpeaking) this.stopRider();
    while (this.picks.length) {
      const a = this.picks[0];
      if (SCR !== S_Select || NEXT || S_Select.pl !== a.players || !a.p.ok || a.p.pick !== a.token || !a.players.includes(a.p)) {
        this.picks.shift(); continue;
      }
      if (t < this.vEnd + .055) return;
      if (!a.named) {
        if (!this.ready && !this.buf['v_' + a.ch + '1']) return;
        // El locutor conserva sus tomas. No anunciar el antiguo nombre de Yonaiker.
        const intro = a.ch === 'rappi' ? 'nuevo' : 'n_' + a.ch;
        if (!this.voice(intro, 2) && !this.ready) return;
        a.named = true; return;
      }
      this.picks.shift();
      if (!this.picks.length && this.voice(a.ch + '1', 0, true)) this.reply = a;
    }
    const q = this.pending; if (!q) return;
    const { r, event } = q;
    if (G !== q.race || SCR !== q.screen || NEXT || t > q.until ||
        (SCR === S_Race && (S_Race.pause || r.done || (event === 'special' && r.ext <= 0) ||
          (event === 'crash' ? r.st !== 'crash' : r.st === 'crash')))) {
      this.pending = null; return;
    }
    if (t < q.at || t < this.vEnd + .06) return;
    const linePriority = event === 'special' ? 2 : 0;
    if (this.voice(r.ch + q.id, linePriority, true)) {
      this.lastLine[q.key] = q.id; this.nextTaunt = this.vEnd + 3;
    }
    this.pending = null;
  },
  music(k, force) {
    this.want = k; const ac = this.ac; if (!ac) return; if (this.cur && this.cur.k === k && !force) return; if (this.cur) { const c = this.cur; clearTimeout(c.to); c.g.gain.setTargetAtTime(0, ac.currentTime, .12); try { c.s.stop(ac.currentTime + .7); } catch { } this.cur = null; }
    if (!k || !this.buf[k]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = this.buf[k]; s.playbackRate.value = this.rate || 1; s.connect(g); g.connect(this.mg); g.gain.setValueAtTime(1, ac.currentTime); s.start(); const c = this.cur = { k, s, g };
    // pequeño solape para que el bucle no corte
    const go = () => { if (this.cur === c && ac.state === 'running' && c.t0 + (s.buffer.duration - 1.2) / (this.rate || 1) < ac.currentTime) { this.cur = null; g.gain.setTargetAtTime(0, ac.currentTime, .4); this.music(k, 1); } else if (this.cur === c) c.to = setTimeout(go, 250); }; c.t0 = ac.currentTime; go();
  },
  ext(on) { if (!this.ac) return; const t = this.ac.currentTime; this.rate = on ? 1.12 : 1; if (this.cur) this.cur.s.playbackRate.setTargetAtTime(this.rate, t, .25); },
  duck(d) { if (!this.ac) return; const t = this.ac.currentTime, f = this.mf.frequency; f.cancelScheduledValues(t); f.setTargetAtTime(420, t, .03); f.setTargetAtTime(20000, t + d, .25); },
  // motor: dos osciladores + subgrave con cambios de marcha; la bici hace cric-cric
  engine(i, r) {
    const ac = this.ac; if (!ac) return; let e = this.eng[i];
    if (!r) { if (e) { e.g.gain.setTargetAtTime(0, ac.currentTime, .05); } return; }
    if (!e) { e = this.eng[i] = { o: ac.createOscillator(), o2: ac.createOscillator(), f: ac.createBiquadFilter(), g: ac.createGain(), n: ac.createBufferSource(), nf: ac.createBiquadFilter(), ng: ac.createGain() }; e.o.type = 'sawtooth'; e.o2.type = 'square'; e.f.type = 'lowpass'; e.f.Q.value = 3; e.g.gain.value = 0; e.o.connect(e.f); e.o2.connect(e.f); e.f.connect(e.g); e.n.buffer = this.noise; e.n.loop = true; e.nf.type = 'bandpass'; e.nf.Q.value = .8; e.ng.gain.value = 0; e.n.connect(e.nf); e.nf.connect(e.ng); e.ng.connect(e.g); e.g.connect(this.sg); e.o.start(); e.o2.start(); e.n.start(); }
    const t = ac.currentTime, v = r.v, bici = r.C.bici, gear = v < 16 ? 0 : v < 30 ? 1 : v < 45 ? 2 : v < 62 ? 3 : 4, lo = [0, 14, 27, 42, 58][gear], hi = [18, 32, 47, 64, 100][gear]; let rpm = G.state === 'cd' ? .15 + (r.rev || 0) * .9 : .35 + clamp((v - lo) / (hi - lo), 0, 1) * .65; if (r.y > .1) rpm = 1.1; if (r.turbo > 0 || r.ext > 0) rpm += .22;
    const base = { norma: 52, multa: 46, pana: 74, rappi: 84, yesi: 88, james: 30 }[r.ch]; const f = base * (1 + rpm * 2.3); e.o.frequency.setTargetAtTime(f * (1 + Math.random() * .015), t, .03); e.o2.frequency.setTargetAtTime(f * (bici ? 6 : .5), t, .03); e.f.frequency.setTargetAtTime(bici ? 900 : 300 + rpm * 1500, t, .05); e.nf.frequency.setTargetAtTime(500 + v * 26, t, .1);
    // El motor baja durante la entrada del poder y la respuesta.
    const motor = r.ext > 0 ? (r.ext > (r.ch === 'rappi' ? 5 : 3.75) ? .19 : .62) : 1;
    const k = motor / Math.max(1, G.humans.length * .7); e.ng.gain.setTargetAtTime(clamp(v / 90, 0, 1) * (bici ? 1.1 : .5), t, .1); e.g.gain.setTargetAtTime(r.st === 'crash' || r.out ? 0 : (bici ? .035 : .085) * k * (G.state === 'cd' ? .7 : 1), t, .04);
  },
  engOff() { for (let i = 0; i < 4; i++) this.engine(i, null); }
};

// Selección = 1. El resto se dispara por situación, sin aleatoriedad en la física.
const LINE_PRIORITY = { special: 3, win: 3, lose: 3, crash: 2 };
const BASE_LINES = { pass: [2], crash: [3, 10], special: [4], hit: [6, 7], win: [8], lose: [9] };
const RIDER_LINES = {
  pana: { ...BASE_LINES, special: [4, 5], pass: [2, 11] },
  james: { ...BASE_LINES, lose: [5, 9], pass: [2, 11] },
  norma: { ...BASE_LINES, pass: [2, 11], win: [5, 8] },
  yesi: { ...BASE_LINES, pass: [2, 11], willy: [5] },
  multa: { ...BASE_LINES, hit: [6, 7, 8], win: [2], willy: [5] },
  rappi: { crash: [3], special: [4], win: [2], lose: [3] }
};
