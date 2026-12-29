/* ============================================================
   ARRANQUE Y BUCLE
   ============================================================ */
APP = { esc() { if (SCR && SCR.esc && !NEXT) SCR.esc(); }, blur() { SCR && SCR.blur && SCR.blur(); } };
const $ = id => document.getElementById(id);
function fit() { const vw = innerWidth, vh = innerHeight, s = Math.min(vw / W, vh / H), w = Math.floor(W * s), h = Math.floor(H * s), d = Math.min(devicePixelRatio || 1, [touchOn ? 1440 : 1920, 1280, 960][QL.v] / w); const c = $('game'); c.style.width = w + 'px'; c.style.height = h + 'px'; const cw = Math.max(W, Math.round(w * d)), ch = Math.max(H, Math.round(h * d)); if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; } }
function step() { pollInput(); FT += DT; if (WDIR) { WIPE = clamp(WIPE + WDIR * DT * 4.2, 0, 1); if (WDIR > 0 && WIPE >= 1) swap(); else if (WDIR < 0 && WIPE <= 0) WDIR = 0; } if (SCR && !(WDIR > 0)) SCR.tick && SCR.tick(); SND.stepSpeech(); if (SCR !== step.s || S_Race.pause !== step.p || !!S_Race.end !== step.e) { step.s = SCR; step.p = S_Race.pause; step.e = !!S_Race.end; uiTouch(); } }
function wipe() { if (WIPE <= 0) return; g.fillStyle = '#0b0820'; const n = 14, k = WIPE * 1.6; for (let i = 0; i < n; i++) { const a = clamp(k - i / n * .6, 0, 1), y = i * H / n, w = (W + 40) * ease.io(a); g.fillRect(WDIR > 0 ? 0 : W + 20 - w, y | 0, w, Math.ceil(H / n) + 1); } }
function draw() { g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; SCR && SCR.draw(); wipe(); let ab = .3, pu = 0; if (G && G.views && SCR === S_Race) for (const v of G.views) { ab = Math.max(ab, ((v.r.ext > 0 ? 1.5 : v.r.turbo > 0 ? 1.1 : .35) + v.trauma * 2.2) / Math.sqrt(G.views.length)); if (v.r.ext > 0) pu = .6 + Math.sin(G.t * 12) * .4; } POST.draw(CV, ab, pu); }
// calidad: 0 alta, 1 media, 2 baja. En AUTO baja sola si la máquina no llega
QL.set = function (v) { if (this.v === v) return; this.v = v; fit(); };
QL.watch = function (raw, ms) { if (OPT.q) return; this.t += raw; this.n++; if (raw > .0225 || ms > 15) this.bad++; if (this.t > 2.5) { if (this.n > 40 && this.bad / this.n > .2 && this.v < 2 && FT > 4) this.set(this.v + 1); this.t = this.n = this.bad = 0; } };
let last = 0, acc = 0, MAN = false; const PERF = { f: 0, ms: 0 };
function frame(t) {
  requestAnimationFrame(frame); if (MAN) return; const raw = (t - last) / 1000 || 0, d = Math.min(.1, raw); last = t; acc += d; let n = 0; const a = performance.now();
  while (acc >= DT && n < 5) { ipSnap(); step(); acc -= DT; n++; } if (n === 5) acc = 0;
  const race = G && (SCR === S_Race || SCR === S_Demo) && !NEXT && !S_Race.pause; if (!n && !race) return; const b = performance.now(); // los menús no necesitan cuadros extra
  if (race) ipOn(clamp(acc / DT, 0, 1)); try { draw(); } finally { ipOff(); } const c = performance.now(); PERF.ms = lerp(PERF.ms, c - b, .05); PERF.f++; if (PERF.log) PERF.log.push([raw * 1000, b - a, c - b, n]); if (race) QL.watch(raw, c - a);
}

/* ---------- táctil y mouse ----------
   Carrera: la mitad izquierda es dirección (el stick aparece donde apoyás) y los botones se pueden deslizar.
   Menús: se toca directamente lo que se quiere elegir. */
const buzz = ms => { try { OPT.vib && navigator.vibrate && navigator.vibrate(ms); } catch { } };
function toCanvas(e) { const r = $('game').getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
function tapAt(x, y) { // devuelve true si algo de la pantalla lo usó
  if (NEXT || WIPE > .3) return true; const h = SCR && SCR.hot ? SCR.hot() : null; if (h) for (const [X, Y, w, hh, fn] of h) if (x >= X && x < X + w && y >= Y && y < Y + hh) { fn(x, y); buzz(8); return true; } return !!(SCR && SCR.strict);
}
function uiTouch() { // qué controles se ven según la pantalla
  const race = SCR === S_Race && !S_Race.pause && !S_Race.end; $('touch').hidden = !touchOn; $('touch').classList.toggle('menu', !race); $('tbar').hidden = !touchOn; $('bs').hidden = SCR !== S_Race; $('bk').hidden = !(SCR && SCR.esc) || SCR === S_Race || SCR === S_Menu; $('bf').hidden = !document.documentElement.requestFullscreen || race; if (!race) { TCH.x = TCH.u = TCH.d = TCH.a = TCH.b = TCH.c = TCH.j = 0; }
}
function setupTouch() {
  const Z = $('zone'), st = $('stick'), nb = st.firstElementChild, P = $('pads'), B = [...P.children]; let id = null, x0 = 0, y0 = 0, R = 60; const held = new Map();
  const seen = e => { if (e.pointerType === 'touch' && !touchOn) { touchOn = true; uiTouch(); fit(); } };
  addEventListener('pointerdown', seen, true); for (const ev of ['pointerup', 'touchend', 'click']) addEventListener(ev, () => SND.init(), { passive: true });
  $('game').addEventListener('pointerdown', e => { e.preventDefault(); if (SCR === S_Coin) { S_Coin.clk = 1; return; } if (SCR === S_Race && !S_Race.pause && !S_Race.end) return; if (!tapAt(...toCanvas(e))) KEYQ.KeyF = 1; });
  // dirección
  const mv = e => { if (e.pointerId !== id) return; let dx = (e.clientX - x0) / R, dy = (e.clientY - y0) / R; const m = Math.hypot(dx, dy); if (m > 1.25) { x0 += dx / m * (m - 1.25) * R; y0 += dy / m * (m - 1.25) * R; place(); dx *= 1.25 / m; dy *= 1.25 / m; } const ax = Math.abs(dx); TCH.x = ax < .14 ? 0 : sgn(dx) * Math.min(1, Math.pow((ax - .14) / .62, 1.15)); const u = TCH.u, d = TCH.d; TCH.u = dy < (u ? -.34 : -.5) ? 1 : 0; TCH.d = dy > (d ? .4 : .58) ? 1 : 0; if (TCH.u > u || TCH.d > d) buzz(6); st.classList.toggle('up', !!TCH.u); st.classList.toggle('dn', !!TCH.d); nb.style.transform = `translate(${clamp(dx, -1, 1) * R * .55}px,${clamp(dy, -1, 1) * R * .55}px)`; };
  const place = () => { const s = st.offsetWidth / 2; st.style.left = clamp(x0 - s, 4, innerWidth * .5 - s) + 'px'; st.style.top = clamp(y0 - s, 4, innerHeight - s * 2 - 4) + 'px'; st.style.bottom = 'auto'; };
  Z.addEventListener('pointerdown', e => { e.preventDefault(); if (id !== null) return; id = e.pointerId; R = st.offsetWidth / 2 || 60; x0 = e.clientX; y0 = e.clientY; try { Z.setPointerCapture(id); } catch { } place(); mv(e); }); Z.addEventListener('pointermove', mv);
  const up = e => { if (e.pointerId !== id) return; id = null; TCH.x = TCH.u = TCH.d = 0; nb.style.transform = ''; st.classList.remove('up', 'dn'); st.style.left = st.style.top = st.style.bottom = ''; }; for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) Z.addEventListener(ev, up);
  // botones: gana el más cercano al dedo, y se puede arrastrar de uno a otro
  const near = e => { let b = null, bd = 1e9; for (const el of B) { const r = el.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / r.width; if (d < bd) { bd = d; b = el; } } return bd < .95 ? b : null; };
  const sync = () => { for (const el of B) { const on = [...held.values()].includes(el); if (on && !TCH[el.dataset.k]) buzz(9); TCH[el.dataset.k] = on ? 1 : 0; el.classList.toggle('on', on); } };
  P.addEventListener('pointerdown', e => { e.preventDefault(); try { P.setPointerCapture(e.pointerId); } catch { } held.set(e.pointerId, near(e)); sync(); }); P.addEventListener('pointermove', e => { if (!held.has(e.pointerId)) return; const n = near(e); if (n && n !== held.get(e.pointerId)) { held.set(e.pointerId, n); sync(); } }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) P.addEventListener(ev, e => { if (held.delete(e.pointerId)) sync(); });
  $('bs').addEventListener('click', () => { KEYQ.KeyP = 1; }); $('bk').addEventListener('click', () => { SCR && SCR.esc && !NEXT && SCR.esc(); });
  $('bf').addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } } catch { } });
  addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('visibilitychange', () => { const h = document.hidden; if (h) APP.blur(); try { SND.ac && (h ? SND.ac.suspend() : SND.ac.resume()); } catch { } }); addEventListener('gamepaddisconnected', () => APP.blur()); addEventListener('orientationchange', () => setTimeout(fit, 250));
}
(async () => {
  try {
    fit(); addEventListener('resize', fit); const ld = $('ld'); await loadImages(p => ld.style.setProperty('--p', p * 100 + '%')); buildAux(); buildSprites(); buildExhaust(); buildCrashProps(); for (const n of ['p8', 'b14', 'b28', 'k26', 'k44']) { for (const s in FSTY) if (s !== 'black' || n === 'p8') font(n, s); await new Promise(r => setTimeout(r)); } for (const t in THEMES) { roadTex(t); await new Promise(r => setTimeout(r)); } for (const k of ['start', 'finish', 'control', 'stage', 'record']) banner(k); for (const c of CK) for (const x of ['', '_b', '_c']) silSheet(IMG[c + x], '#fff'); OPT.q && (QL.v = OPT.q - 1); fit(); POST.init($('game')); setupTouch(); ld.remove(); SCR = S_Coin; requestAnimationFrame(frame);
  } catch (e) { $('ld').textContent = 'No se pudo arrancar: ' + e.message; throw e; }
})();
// ganchos para pruebas automáticas
window.CV2 = { get G() { return G; }, get SCR() { return SCR; }, go, step, draw, RUN, S: { S_Coin, S_Boot, S_Title, S_Demo, S_Menu, S_Opt, S_How, S_Rank, S_Select, S_VsOpt, S_Card, S_Race, S_Result, S_Cont, S_End, S_Init, S_Prog }, man(v) { MAN = v; }, KEY, KEYQ, PERF, OPT, CV, TRACKS, startTurbo, SND, crash, THEMES, PROF, TUT, SPRS: chS, POSTD() { POST.draw(CV, 0, 0); }, paint, setFT(v) { FT = v; }, jump(s) { NEXT = s; swap(); WIPE = 0; WDIR = 0; } };
