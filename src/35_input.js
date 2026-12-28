/* ============================================================
   CONTROLES: 2 jugadores en teclado + hasta 4 gamepads + táctil
   ============================================================ */
const KEY = {}, DEV = {};
const KB = {
  kb1: { l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], j: ['Space'], a: ['KeyF', 'KeyZ'], b: ['KeyG', 'KeyX', 'ShiftLeft'], c: ['KeyH', 'KeyC'], s: ['Enter', 'KeyP', 'Escape'] },
  kb2: { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], j: ['KeyJ', 'Numpad0'], a: ['KeyK', 'Numpad1'], b: ['KeyL', 'Numpad2', 'ShiftRight'], c: ['Semicolon', 'Numpad3', 'Period'], s: ['NumpadEnter'] }
};
const DNAME = { kb1: 'TECLADO 1', kb2: 'TECLADO 2', pad0: 'JOYSTICK 1', pad1: 'JOYSTICK 2', pad2: 'JOYSTICK 3', pad3: 'JOYSTICK 4', touch: 'TÁCTIL' };
const mkDev = () => ({ x: 0, u: 0, d: 0, a: 0, b: 0, c: 0, j: 0, s: 0, p: {}, h: {} });
for (const k of ['kb1', 'kb2', 'pad0', 'pad1', 'pad2', 'pad3', 'touch']) DEV[k] = mkDev();
const GAMEK = new Set(Object.values(KB).flatMap(o => Object.values(o).flat()));
addEventListener('keydown', e => { if (e.ctrlKey && e.code !== 'ControlRight' || e.metaKey) return; if (GAMEK.has(e.code)) e.preventDefault(); if (!e.repeat) { KEY[e.code] = 1; KEYQ[e.code] = 1; } SND.init(); lastInput = performance.now(); if (e.code === 'Escape' && !e.repeat) APP && APP.esc(); });
addEventListener('keyup', e => { KEY[e.code] = 0; });
const KEYQ = {}; let lastInput = 0, APP = null, touchOn = false;
addEventListener('blur', () => { for (const k in KEY) KEY[k] = 0; APP && APP.blur && APP.blur(); });
addEventListener('pointerdown', () => { SND.init(); lastInput = performance.now(); });
const TCH = { x: 0, u: 0, d: 0, a: 0, b: 0, c: 0, j: 0, s: 0 };
function pollInput() {
  for (const n of ['kb1', 'kb2']) { const m = KB[n], D = DEV[n], hit = c => KEY[c] || KEYQ[c], on = k => m[k].some(c => !(c === 'Escape' && SCR !== S_Race) && hit(c)) ? 1 : 0; set(D, { x: on('r') - on('l'), u: on('u'), d: on('d'), a: on('a'), b: on('b'), c: on('c'), j: on('j'), s: on('s') }); }
  for (const k in KEYQ) delete KEYQ[k];
  let gp = []; try { gp = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []; } catch { }
  for (let i = 0; i < 4; i++) { const p = gp[i], D = DEV['pad' + i]; D.on = !!p; if (!p) { set(D, mkDev()); continue; } const b = j => p.buttons[j] && p.buttons[j].pressed ? 1 : 0; let x = p.axes[0] || 0, y = p.axes[1] || 0; if (Math.abs(x) < .18) x = 0; else x = sgn(x) * Math.min(1, (Math.abs(x) - .18) / .7); if (b(14)) x = -1; if (b(15)) x = 1; set(D, { x, u: b(12) || y < -.6 ? 1 : 0, d: b(13) || y > .6 ? 1 : 0, j: b(0), a: b(2), b: b(1) || b(7) || b(5), c: b(3) || b(6) || b(4), s: b(9) }); }
  set(DEV.touch, TCH);
}
function set(D, o) { if (o.j && !(SCR === S_Race && !S_Race.pause)) o = { ...o, a: 1, j: 0 }; const q = v => v > .5 ? 1 : v < -.5 ? -1 : 0; D.p = { l: q(o.x) === -1 && q(D.x) !== -1, r: q(o.x) === 1 && q(D.x) !== 1, u: o.u && !D.u, d: o.d && !D.d, a: o.a && !D.a, b: o.b && !D.b, c: o.c && !D.c, j: o.j && !D.j, s: o.s && !D.s }; if (Object.values(D.p).some(Boolean)) lastInput = performance.now(); D.x = o.x; D.u = o.u; D.d = o.d; D.a = o.a; D.b = o.b; D.c = o.c; D.j = o.j; D.s = o.s; }
function anyP(k) { for (const d in DEV) if (DEV[d].p[k]) return d; return null; }
function clearP() { for (const d in DEV) DEV[d].p = {}; }
function feedHuman(r, devs) { let x = 0, I = r.in; I.up = I.dn = I.j = I.b = 0; for (const d of devs) { const D = DEV[d]; x = Math.abs(D.x) > Math.abs(x) ? D.x : x; I.up |= D.u; I.dn |= D.d; I.b |= D.b; I.j |= D.j; if (D.p.j) I.pj = 1; if (D.p.d) I.pd = 1; if (D.p.a) I.pa = 1; if (D.p.b) I.pb = 1; if (D.p.c) I.pc = 1; } I.x = x; }
